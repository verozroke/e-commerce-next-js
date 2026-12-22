import { orderTotal } from "@/lib/orders"
import db from "@/lib/prisma.db"

export const getTotalRevenue = async (storeId: string) => {
  const paidOrders = await db.order.findMany({
    where: {
      storeId,
      isPaid: true
    },
    include: {
      orderItems: {
        include: {
          product: true
        }
      }
    }
  })

  return paidOrders.reduce((acc, order) => acc + orderTotal(order), 0)
}
