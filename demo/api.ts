// «Сервер» демо: запросы админки и витрины попадают в настоящие обработчики из src/app/api.
import axios, { AxiosError } from 'axios'
import * as billboard from '@/app/api/[storeId]/billboards/[billboardId]/route'
import * as billboards from '@/app/api/[storeId]/billboards/route'
import * as categories from '@/app/api/[storeId]/categories/route'
import * as category from '@/app/api/[storeId]/categories/[categoryId]/route'
import * as checkout from '@/app/api/[storeId]/checkout/route'
import * as color from '@/app/api/[storeId]/colors/[colorId]/route'
import * as colors from '@/app/api/[storeId]/colors/route'
import * as order from '@/app/api/[storeId]/orders/[orderId]/route'
import * as product from '@/app/api/[storeId]/products/[productId]/route'
import * as products from '@/app/api/[storeId]/products/route'
import * as size from '@/app/api/[storeId]/sizes/[sizeId]/route'
import * as sizes from '@/app/api/[storeId]/sizes/route'
import * as oneStore from '@/app/api/stores/[storeId]/route'
import * as stores from '@/app/api/stores/route'
import * as webhook from '@/app/api/webhook/route'
import { resolveArt } from './art'
import { matchRoute } from './match'
import { state } from './shims/prisma'

const routes: [string, any][] = [
  ['/api/webhook', webhook], ['/api/stores', stores], ['/api/stores/[storeId]', oneStore],
  ['/api/[storeId]/billboards', billboards], ['/api/[storeId]/billboards/[billboardId]', billboard],
  ['/api/[storeId]/categories', categories], ['/api/[storeId]/categories/[categoryId]', category],
  ['/api/[storeId]/sizes', sizes], ['/api/[storeId]/sizes/[sizeId]', size],
  ['/api/[storeId]/colors', colors], ['/api/[storeId]/colors/[colorId]', color],
  ['/api/[storeId]/products', products], ['/api/[storeId]/products/[productId]', product],
  ['/api/[storeId]/orders/[orderId]', order], ['/api/[storeId]/checkout', checkout],
]

export async function request(method: string, url: string, body?: any): Promise<{ status: number; data: any }> {
  const [path, query = ''] = url.split('?')
  const match = matchRoute(routes, path)
  const handler = match?.value[method.toUpperCase()]
  if (!match || !handler) return { status: 404, data: 'Not found' }
  if (match.params.storeId === 'current') match.params.storeId = state.currentStore
  const text = body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body)
  const response = await handler({ url: `http://demo.invalid${path}?${query}`, text: async () => text, json: async () => JSON.parse(text) }, { params: match.params })
  return { status: response.status, data: response.data }
}

// Админка и оформление заказа ходят через axios.
axios.defaults.adapter = async (config) => {
  const { status, data } = await request(config.method ?? 'get', config.url!, config.data)
  const response = { data, status, statusText: '', headers: {}, config } as any
  if (status >= 400) throw new AxiosError(`Request failed with status code ${status}`, 'ERR_BAD_REQUEST', config, null, response)
  return response
}

/** Витрине картинки отдаём уже в цвете товара. */
function paint(value: any): any {
  if (Array.isArray(value)) return value.map(paint)
  if (!value || typeof value !== 'object') return value
  const out = Object.fromEntries(Object.entries(value).map(([k, v]) => [k, paint(v)])) as any
  if (out.image?.url) out.image.url = resolveArt(out.image.url + (out.color?.value ?? ''))
  if (out.imageUrl) out.imageUrl = resolveArt(out.imageUrl)
  return out
}

// Витрина читает каталог через fetch; сборка подставляет вместо него эту функцию.
export async function demoFetch(url: string) {
  const { status, data } = await request('GET', String(url))
  return { ok: status < 400, status, json: async () => paint(data) }
}
