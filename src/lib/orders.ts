import db from "@/lib/prisma.db"

/**
 * Меняет статус оплаты. Каждый товар в магазине — отдельная вещь, поэтому после оплаты
 * он уходит в архив, а при отмене оплаты возвращается на витрину.
 */
export async function setOrderPaid(
  orderId: string,
  isPaid: boolean,
  contacts: { phone?: string | null, address?: string | null } = {}
) {
  const order = await db.order.update({
    where: {
      id: orderId,
    },
    data: {
      isPaid,
      phone: contacts.phone || undefined,
      address: contacts.address || undefined,
    },
    include: {
      orderItems: true,
    }
  });

  await db.product.updateMany({
    where: {
      id: {
        in: order.orderItems.map((orderItem) => orderItem.productId),
      },
    },
    data: {
      isArchived: isPaid
    }
  });

  return order
}

type PricedItem = { price: unknown, product: { price: unknown } }

/** Сумма заказа по ценам на момент покупки. */
export const orderTotal = (order: { orderItems: PricedItem[] }) =>
  order.orderItems.reduce((sum, item) => sum + (Number(item.price) || Number(item.product.price)), 0)
