import db from '@/lib/prisma.db';
import { auth } from '@clerk/nextjs';
import { NextResponse } from "next/server";


// Публично: витрина показывает название магазина в шапке.
export async function GET(req: Request, { params }: { params: { storeId: string } }) {
  try {
    const store = await db.store.findUnique({
      where: {
        id: params.storeId,
      },
      select: {
        id: true,
        name: true,
      }
    })

    return NextResponse.json(store)

  } catch (error) {
    console.log('[STORE_GET]', error);

    return new NextResponse("Internal error", { status: 500 })

  }
}

export async function PATCH(req: Request, { params }: { params: { storeId: string } }) {
  try {

    const { userId } = auth()
    const { name } = await req.json()

    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    if (!name) {
      return new NextResponse('Name is required', { status: 400 })

    }

    if (!params.storeId) {
      return new NextResponse('storeId is required', { status: 400 })
    }

    const store = await db.store.updateMany({
      where: {
        id: params.storeId,
        userId,
      },
      data: {
        name
      }
    })


    return NextResponse.json({ name })

  } catch (error) {
    console.log('[STORE_PATCH]', error);

    return new NextResponse("Internal error", { status: 500 })

  }
}




export async function DELETE(req: Request, { params }: { params: { storeId: string } }) {
  try {

    const { userId } = auth()

    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 })
    }


    if (!params.storeId) {
      return new NextResponse('storeId is required', { status: 400 })
    }

    const used = await db.product.count({ where: { storeId: params.storeId } })
      + await db.category.count({ where: { storeId: params.storeId } })
      + await db.billboard.count({ where: { storeId: params.storeId } })
      + await db.order.count({ where: { storeId: params.storeId } })

    if (used > 0) {
      return new NextResponse('В магазине есть товары, разделы или заказы. Сначала удалите их', { status: 409 })
    }

    const store = await db.store.deleteMany({
      where: {
        id: params.storeId,
        userId,
      }
    })

    return NextResponse.json(store)

  } catch (error) {
    console.log('[STORE_DELETE]', error);

    return new NextResponse("Internal error", { status: 500 })

  }
}
