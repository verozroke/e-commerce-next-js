// Страница оплаты вместо Stripe. Дальше всё по-настоящему: событие уходит в src/app/api/webhook.
import { useState } from 'react'
import Button from '@store/components/ui/button'
import Container from '@store/components/ui/container'
import Currency from '@store/components/ui/currency'
import { request } from './api'
import { useParams } from './shims/next-navigation'
import { state } from './shims/prisma'

export default function PayPage() {
  const { orderId } = useParams()
  const session = state.sessions[orderId]
  const [busy, setBusy] = useState(false)
  if (!session) return <Container><p className="px-4 py-24 text-center text-black">Заказ не найден</p></Container>

  const pay = async () => {
    setBusy(true)
    await request('POST', '/api/webhook', { type: 'checkout.session.completed', data: { object: { metadata: { orderId } } } })
    window.location.replace(session.success)
  }

  return (
    <Container>
      <div className="mx-auto max-w-md px-4 py-10 text-black sm:py-16">
        <h1 className="text-2xl font-bold">Оплата заказа</h1>
        <p className="mt-2 text-gray-600">Это имитация: карта не нужна, деньги не списываются. В полной версии здесь открывается Stripe.</p>
        <ul className="mt-6 divide-y border-y">
          {session.items.map((item, i) => (
            <li key={i} className="flex justify-between gap-4 py-3"><span>{item.name}</span><Currency value={item.amount} /></li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between text-lg font-semibold"><span>Итого</span><Currency value={session.items.reduce((s, i) => s + i.amount, 0)} /></div>
        <Button className="mt-6 w-full" disabled={busy} onClick={pay}>Оплатить</Button>
        <Button className="mt-3 w-full border-gray-300 bg-white text-black" disabled={busy} onClick={() => window.location.replace(session.cancel)}>Уйти без оплаты</Button>
      </div>
    </Container>
  )
}
