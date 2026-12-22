import { FC } from 'react'
import OrderClient from './components/client'
import db from '@/lib/prisma.db'
import { orderTotal } from '@/lib/orders'
import { OrderColumn } from './components/columns'
import { formatDate, formatter } from '@/lib/utils'

interface pageProps {
  params: {
    storeId: string
  }
}

const page: FC<pageProps> = async ({ params }) => {

  const orders = await db.order.findMany({
    where: {
      storeId: params.storeId
    },
    include: {
      orderItems: {
        include: {
          product: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  })

  const formattedOrders: OrderColumn[] = orders.map(order => ({
    id: order.id,
    phone: order.phone,
    address: order.address,
    products: order.orderItems.map((orderItem) => orderItem.product.name).join(', '),
    totalPrice: formatter.format(orderTotal(order)),
    isPaid: order.isPaid,
    createdAt: formatDate(order.createdAt),
  }))

  return <div className="flex flex-col">
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8 md:pt-6">
      <OrderClient data={formattedOrders} />
    </div>
  </div>
}
export default page
