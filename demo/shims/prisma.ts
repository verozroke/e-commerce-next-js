// Маленькая замена Prisma: таблицы в памяти, копия в localStorage.
// Понимает ровно те запросы, которые есть в админке: where, include, select, orderBy, вложенные create/connect/upsert.
import { seed } from '../seed'

type Row = Record<string, any>
type Tables = Record<string, Row[]>
export type State = {
  v: 1
  tables: Tables
  currentStore: string
  newOrders: number
  sessions: Record<string, { items: { name: string; amount: number }[]; success: string; cancel: string; orderId: string }>
}

const KEY = 'tigis-shop-demo'
const fresh = (): State => ({ v: 1, tables: seed(new Date()), currentStore: 'store-tigis', newOrders: 0, sessions: {} })

function load(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (saved?.v === 1) return saved
  } catch { /* хранилище недоступно: живём в памяти */ }
  return fresh()
}

export let state = load()
let revision = 0
const listeners = new Set<() => void>()

export const store = {
  revision: () => revision,
  subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn) } },
  changed() {
    revision++
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* то же самое */ }
    listeners.forEach((fn) => fn())
  },
  reset() { state = fresh(); store.changed() },
}

class Decimal {
  constructor(private value: number) {}
  toNumber() { return this.value }
  toString() { return String(this.value) }
  valueOf() { return this.value }
  toJSON() { return String(this.value) }
}

/** Связи: one — внешний ключ у нас, many/single — внешний ключ у соседа. */
const relations: Record<string, Record<string, ['one' | 'many' | 'single', string, string]>> = {
  store: {},
  billboard: { store: ['one', 'store', 'storeId'], categories: ['many', 'category', 'billboardId'] },
  category: { store: ['one', 'store', 'storeId'], billboard: ['one', 'billboard', 'billboardId'], products: ['many', 'product', 'categoryId'] },
  size: { products: ['many', 'product', 'sizeId'] },
  color: { products: ['many', 'product', 'colorId'] },
  product: { category: ['one', 'category', 'categoryId'], size: ['one', 'size', 'sizeId'], color: ['one', 'color', 'colorId'], image: ['single', 'image', 'productId'], orderItems: ['many', 'orderItem', 'productId'] },
  image: {},
  order: { store: ['one', 'store', 'storeId'], orderItems: ['many', 'orderItem', 'orderId'] },
  orderItem: { product: ['one', 'product', 'productId'], order: ['one', 'order', 'orderId'] },
}

const related = (table: string, row: Row, name: string) => {
  const [kind, target, key] = relations[table][name]
  const rows = state.tables[target]
  if (kind === 'one') return rows.find((r) => r.id === row[key]) ?? null
  return kind === 'single' ? rows.find((r) => r[key] === row.id) ?? null : rows.filter((r) => r[key] === row.id)
}

function matches(table: string, row: Row, where: Row = {}): boolean {
  return Object.entries(where).every(([k, want]) => {
    if (want === undefined) return true
    if (relations[table][k]) { const r = related(table, row, k); return !!r && matches(relations[table][k][1], r, want) }
    if (want && typeof want === 'object' && 'in' in want) return want.in.includes(row[k])
    if (want && typeof want === 'object' && 'gte' in want) return new Date(row[k]) >= want.gte
    return row[k] === want
  })
}

function hydrate(table: string, row: Row | undefined | null, args: Row = {}): any {
  if (!row) return null
  const out: Row = {}
  for (const [k, v] of Object.entries(row)) out[k] = k === 'price' ? new Decimal(Number(v)) : /At$/.test(k) ? new Date(v) : v
  for (const [name, sub] of Object.entries(args.include ?? {})) {
    if (!sub) continue
    const [kind, target] = relations[table][name]
    const found = related(table, row, name)
    const nested = sub === true ? {} : (sub as Row)
    out[name] = kind === 'many' ? (found as Row[]).map((r) => hydrate(target, r, nested)) : hydrate(target, found as Row, nested)
  }
  if (args.select) return Object.fromEntries(Object.keys(args.select).map((k) => [k, out[k]]))
  return out
}

const newId = () => (globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(16).slice(2)}`)

/** Делит data на простые поля и вложенные записи, вложенные применяет к строке. */
function write(table: string, row: Row, data: Row) {
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined) continue
    const relation = relations[table][k]
    if (!relation) { row[k] = v && typeof v === 'object' && 'toNumber' in v ? v.toNumber() : k === 'price' ? Number(v) : v; continue }
    const [, target, key] = relation
    if (v.connect) row[key] = v.connect.id
    if (v.create) for (const item of [v.create].flat()) insert(target, { ...item, [key]: row.id })
    if (v.upsert) {
      const existing = related(table, row, k) as Row | null
      if (existing) write(target, existing, v.upsert.update)
      else insert(target, { ...v.upsert.create, [key]: row.id })
    }
  }
  if ('updatedAt' in row) row.updatedAt = new Date().toISOString()
}

const defaults: Record<string, Row> = { product: { isFeatured: false, isArchived: false }, order: { isPaid: false, phone: '', address: '' }, orderItem: { price: 0 } }

function insert(table: string, data: Row) {
  const now = new Date().toISOString()
  const row: Row = { id: newId(), ...defaults[table], ...(table === 'orderItem' ? {} : { createdAt: now, updatedAt: now }) }
  write(table, row, data)
  state.tables[table].push(row)
  return row
}

const model = (table: string) => {
  const select = (args: Row = {}) => state.tables[table].filter((r) => matches(table, r, args.where))
  return {
    async findMany(args: Row = {}) {
      const rows = [...select(args)]
      const [field, direction] = Object.entries(args.orderBy ?? {})[0] ?? []
      if (field) rows.sort((a, b) => String(a[field]).localeCompare(String(b[field])) * (direction === 'desc' ? -1 : 1))
      return rows.map((r) => hydrate(table, r, args))
    },
    async findFirst(args: Row = {}) { return hydrate(table, select(args)[0], args) },
    async findUnique(args: Row = {}) { return hydrate(table, select(args)[0], args) },
    async count(args: Row = {}) { return select(args).length },
    async create(args: Row) {
      const row = insert(table, args.data)
      if (table === 'order') state.newOrders++
      store.changed()
      return hydrate(table, row, args)
    },
    async update(args: Row) {
      const row = select(args)[0]
      if (!row) throw new Error(`${table}: record to update not found`)
      write(table, row, args.data)
      store.changed()
      return hydrate(table, row, args)
    },
    async updateMany(args: Row) {
      const rows = select(args)
      rows.forEach((r) => write(table, r, args.data))
      store.changed()
      return { count: rows.length }
    },
    async deleteMany(args: Row) {
      const gone = new Set(select(args))
      state.tables[table] = state.tables[table].filter((r) => !gone.has(r))
      if (table === 'product') state.tables.image = state.tables.image.filter((i) => ![...gone].some((g) => g.id === i.productId))
      store.changed()
      return { count: gone.size }
    },
  }
}

const db: Record<string, ReturnType<typeof model>> = Object.fromEntries(Object.keys(relations).map((t) => [t, model(t)]))
export default db
