import Stripe from "stripe";
import { NextResponse } from "next/server";

import { stripe } from "@/lib/stripe";
import db from "@/lib/prisma.db";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(
  req: Request,
  { params }: { params: { storeId: string } }
) {
  const { productIds, phone = '', address = '' } = await req.json();

  if (!productIds || productIds.length === 0) {
    return new NextResponse("Корзина пуста", { status: 400, headers: corsHeaders });
  }

  const products = await db.product.findMany({
    where: {
      id: {
        in: productIds
      },
      storeId: params.storeId,
      isArchived: false,
    }
  });

  if (products.length !== productIds.length) {
    return new NextResponse("Часть товаров уже продана. Обновите корзину", { status: 409, headers: corsHeaders });
  }

  const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = [];

  products.forEach((product) => {
    line_items.push({
      quantity: 1,
      price_data: {
        currency: 'KZT',
        product_data: {
          name: product.name,
        },
        unit_amount: Math.round(product.price.toNumber() * 100)
      }
    });
  });

  const order = await db.order.create({
    data: {
      storeId: params.storeId,
      isPaid: false,
      phone,
      address,
      orderItems: {
        create: products.map((product) => ({
          price: product.price,
          product: {
            connect: {
              id: product.id
            }
          }
        }))
      }
    }
  });

  const session = await stripe.checkout.sessions.create({
    line_items,
    mode: 'payment',
    billing_address_collection: 'required',
    phone_number_collection: {
      enabled: true,
    },
    success_url: `${process.env.FRONTEND_STORE_URL}/cart?success=1`,
    cancel_url: `${process.env.FRONTEND_STORE_URL}/cart?canceled=1`,
    metadata: {
      orderId: order.id
    },
  });

  return NextResponse.json({ url: session.url }, {
    headers: corsHeaders
  });
};
