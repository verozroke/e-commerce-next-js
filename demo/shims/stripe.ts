// Вместо Stripe: сессия запоминается, а «страница оплаты» открывается внутри демо (demo/pay.tsx).
import { state, store } from './prisma'

export default class Stripe {
  constructor(_key: string, _options: any) {}
  checkout = {
    sessions: {
      create: async ({ line_items, success_url, cancel_url, metadata }: any) => {
        const id = metadata.orderId
        state.sessions[id] = {
          orderId: id, success: success_url, cancel: cancel_url,
          items: line_items.map((i: any) => ({ name: i.price_data.product_data.name, amount: i.price_data.unit_amount / 100 })),
        }
        store.changed()
        return { url: `#/store/pay/${id}` }
      },
    },
  }
  webhooks = { constructEvent: (body: string) => JSON.parse(body) }
}
