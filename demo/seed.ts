// Примерные данные магазина Tigis. Бренд, адреса и телефоны вымышлены.
type Row = Record<string, any>

const STORE = 'store-tigis'
const DAY = 86400_000

const colors: [string, string, string][] = [
  ['milk', 'Молочный', '#f1ebdd'], ['graphite', 'Графит', '#31363d'], ['sand', 'Песочный', '#b98a5e'], ['terracotta', 'Терракота', '#a4573d'],
  ['khaki', 'Хаки', '#59654a'], ['blue', 'Синий', '#3a5878'], ['sky', 'Голубой', '#7fa0bd'], ['mustard', 'Горчичный', '#c98f3f'],
]
const sizes: [string, string, string][] = [['s', 'S', '42–44'], ['m', 'M', '46–48'], ['l', 'L', '50–52'], ['xl', 'XL', '54–56'], ['one', 'Единый', '0']]
const billboards: [string, string, string][] = [
  ['basics', 'База на каждый день', 'art:billboard-basics'], ['knit', 'Мягкий трикотаж', 'art:billboard-knit'],
  ['outer', 'Куртки, пальто и жилеты', 'art:billboard-outer'], ['bottoms', 'Брюки, джинсы и юбки', 'art:billboard-autumn'],
  ['small', 'Мелочи, которые греют', 'art:billboard-outer'], ['home', 'Тёплые вещи на каждый день', 'art:billboard-autumn'],
]
const categories: [string, string, string][] = [
  ['tops', 'Футболки и рубашки', 'basics'], ['knit', 'Трикотаж', 'knit'], ['outer', 'Верхняя одежда', 'outer'], ['bottoms', 'Низ', 'bottoms'], ['accessories', 'Аксессуары', 'small'],
]

type P = [name: string, art: string, category: string, color: string, size: string, price: number, featured?: boolean]
const live: P[] = [
  ['Футболка плотная', 'tee', 'tops', 'milk', 'm', 8900],
  ['Футболка свободная', 'tee', 'tops', 'graphite', 'l', 9900],
  ['Рубашка оксфорд', 'shirt', 'tops', 'milk', 'l', 22900],
  ['Брюки прямые', 'trousers', 'bottoms', 'graphite', 'm', 27900],
  ['Юбка миди', 'skirt', 'bottoms', 'terracotta', 's', 25900],
  ['Сумка-шопер', 'tote', 'accessories', 'milk', 'one', 6900],
  ['Рубашка льняная', 'shirt', 'tops', 'sky', 'm', 24900, true],
  ['Шапка бини', 'beanie', 'accessories', 'khaki', 'one', 7900, true],
  ['Джинсы с отворотом', 'jeans', 'bottoms', 'blue', 'l', 32900, true],
  ['Жилет стёганый', 'vest', 'outer', 'terracotta', 'm', 39900, true],
  ['Свитер крупной вязки', 'sweater', 'knit', 'mustard', 's', 34900, true],
  ['Худи на флисе', 'hoodie', 'knit', 'khaki', 'l', 29900, true],
  ['Бомбер', 'bomber', 'outer', 'blue', 'm', 54900, true],
  ['Пальто с поясом', 'coat', 'outer', 'sand', 's', 89900, true],
]
// Проданные вещи: [сколько месяцев назад, [товары одного заказа], …]
const sold: [number, P[]][] = [
  [11, [['Пальто прямое', 'coat', 'outer', 'graphite', 'm', 84900]]],
  [11, [['Шапка бини', 'beanie', 'accessories', 'terracotta', 'one', 7900]]],
  [10, [['Свитер крупной вязки', 'sweater', 'knit', 'milk', 'm', 34900], ['Брюки прямые', 'trousers', 'bottoms', 'sand', 'm', 27900]]],
  [9, [['Бомбер', 'bomber', 'outer', 'khaki', 'l', 54900]]],
  [9, [['Футболка плотная', 'tee', 'tops', 'terracotta', 's', 8900], ['Сумка-шопер', 'tote', 'accessories', 'mustard', 'one', 6900]]],
  [8, [['Рубашка льняная', 'shirt', 'tops', 'milk', 's', 24900]]],
  [7, [['Юбка миди', 'skirt', 'bottoms', 'khaki', 'm', 25900], ['Футболка свободная', 'tee', 'tops', 'sky', 'm', 9900]]],
  [6, [['Рубашка льняная', 'shirt', 'tops', 'sand', 'l', 24900], ['Джинсы с отворотом', 'jeans', 'bottoms', 'sky', 'm', 32900]]],
  [5, [['Футболка плотная', 'tee', 'tops', 'mustard', 'l', 8900], ['Рубашка оксфорд', 'shirt', 'tops', 'sky', 'xl', 22900]]],
  [4, [['Худи на флисе', 'hoodie', 'knit', 'graphite', 'm', 29900]]],
  [4, [['Джинсы с отворотом', 'jeans', 'bottoms', 'graphite', 's', 32900]]],
  [3, [['Жилет стёганый', 'vest', 'outer', 'khaki', 'l', 39900], ['Худи на флисе', 'hoodie', 'knit', 'blue', 'xl', 29900]]],
  [2, [['Пальто с поясом', 'coat', 'outer', 'terracotta', 'm', 89900]]],
  [2, [['Свитер крупной вязки', 'sweater', 'knit', 'blue', 'l', 34900]]],
  [1, [['Пальто прямое', 'coat', 'outer', 'blue', 's', 84900], ['Шапка бини', 'beanie', 'accessories', 'mustard', 'one', 7900]]],
  [1, [['Бомбер', 'bomber', 'outer', 'graphite', 'm', 54900]]],
  [0, [['Жилет стёганый', 'vest', 'outer', 'blue', 's', 39900], ['Свитер крупной вязки', 'sweater', 'knit', 'khaki', 'm', 34900]]],
]
const addresses = ['Астана, ул. Образцовая, 5', 'Алматы, ул. Примерная, 18, кв. 40', 'Караганда, ул. Учебная, 7', 'Шымкент, ул. Тестовая, 31', 'Астана, пр. Показательный, 12']

export function seed(now: Date): Record<string, Row[]> {
  const ago = (days: number, minutes = 0) => new Date(now.getTime() - days * DAY + minutes * 60_000).toISOString()
  const stamp = (at: string) => ({ createdAt: at, updatedAt: at })
  const t: Record<string, Row[]> = { store: [{ id: STORE, name: 'Tigis', userId: 'demo-user', ...stamp(ago(400)) }], billboard: [], category: [], size: [], color: [], product: [], image: [], order: [], orderItem: [] }
  const own = { storeId: STORE }

  billboards.forEach(([id, label, imageUrl], i) => t.billboard.push({ id: `billboard-${id}`, ...own, label, imageUrl, ...stamp(ago(380, i)) }))
  categories.forEach(([id, name, b], i) => t.category.push({ id: `category-${id}`, ...own, name, billboardId: `billboard-${b}`, ...stamp(ago(379, i)) }))
  sizes.forEach(([id, name, value], i) => t.size.push({ id: `size-${id}`, ...own, name, value, ...stamp(ago(378, i)) }))
  colors.forEach(([id, name, value], i) => t.color.push({ id: `color-${id}`, ...own, name, value, ...stamp(ago(377, i)) }))

  const addProduct = (id: string, [name, art, category, color, size, price, featured]: P, at: string, isArchived: boolean) => {
    t.product.push({ id, ...own, categoryId: `category-${category}`, colorId: `color-${color}`, sizeId: `size-${size}`, name, price, isFeatured: !!featured, isArchived, ...stamp(at) })
    t.image.push({ id: `image-${id}`, productId: id, url: `art:${art}`, ...stamp(at) })
  }
  const addOrder = (n: number, at: string, isPaid: boolean, items: { id: string; price: number }[]) => {
    t.order.push({ id: `order-${n}`, ...own, isPaid, phone: `+7 700 000 00 ${String(n).padStart(2, '0')}`, address: addresses[n % addresses.length], ...stamp(at) })
    items.forEach((item, i) => t.orderItem.push({ id: `order-${n}-${i}`, orderId: `order-${n}`, productId: item.id, price: item.price }))
  }

  sold.forEach(([months, items], n) => {
    // середина нужного месяца, для текущего — вчера, но не раньше первого числа
    const date = months ? new Date(now.getFullYear(), now.getMonth() - months, 6 + (n * 5) % 20, 11 + (n % 8)) : new Date(Math.max(+now - DAY, +new Date(now.getFullYear(), now.getMonth(), 1)))
    const products = items.map((p, i) => {
      const id = `sold-${n}-${i}`
      addProduct(id, p, new Date(+date - 20 * DAY).toISOString(), true)
      return { id, price: p[5] }
    })
    addOrder(n + 1, date.toISOString(), true, products)
  })
  live.forEach((p, i) => addProduct(`product-${i + 1}`, p, ago(14 - i, i * 7), false))

  // два свежих заказа ждут оплаты, их можно отметить в админке
  addOrder(sold.length + 1, ago(0, -190), false, [{ id: 'product-9', price: 32900 }])
  addOrder(sold.length + 2, ago(0, -45), false, [{ id: 'product-1', price: 8900 }, { id: 'product-6', price: 6900 }])
  return t
}
