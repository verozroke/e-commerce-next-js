import { setOrderPaid } from "@/lib/orders";
import db from "@/lib/prisma.db";
import { auth } from "@clerk/nextjs";
import { NextResponse } from "next/server";

// Ручная отметка об оплате: например, если покупатель перевёл деньги напрямую.
export async function PATCH(req: Request, { params }: { params: { storeId: string, orderId: string } }) {
  try {

    const { userId } = auth()
    const { isPaid } = await req.json()

    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const order = await db.order.findFirst({
      where: {
        id: params.orderId,
        storeId: params.storeId,
        store: { userId },
      }
    })

    if (!order) {
      return new NextResponse('Order not found', { status: 404 })
    }

    await setOrderPaid(order.id, Boolean(isPaid))

    return NextResponse.json({ isPaid: Boolean(isPaid) })

  } catch (error) {
    console.log('[ORDER_PATCH]', error);

    return new NextResponse("Internal error", { status: 500 })

  }
}
