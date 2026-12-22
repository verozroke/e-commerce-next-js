import { orderTotal } from "@/lib/orders"
import db from "@/lib/prisma.db"

interface GraphData {
  name: string;
  total: number;
}

const MONTHS = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']

/** Выручка за последние 12 месяцев, текущий месяц последний. */
export const getGraphRevenue = async (storeId: string) => {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth() - 11, 1)

  const paidOrders = await db.order.findMany({
    where: {
      storeId,
      isPaid: true,
      createdAt: {
        gte: start
      }
    },
    include: {
      orderItems: {
        include: {
          product: true
        }
      }
    }
  })

  const graphData: GraphData[] = MONTHS.map((_, i) => ({
    name: MONTHS[(start.getMonth() + i) % 12],
    total: 0
  }))

  for (const order of paidOrders) {
    const index = (order.createdAt.getFullYear() - start.getFullYear()) * 12 + order.createdAt.getMonth() - start.getMonth()
    if (graphData[index]) graphData[index].total += orderTotal(order)
  }

  return graphData
}
