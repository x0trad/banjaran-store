export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Public order lookup: needs both the order number and the email used at checkout.
export async function POST(req: NextRequest) {
  try {
    const { orderNumber, email } = await req.json()
    const num = String(orderNumber || '').trim().replace(/^#/, '')
    const mail = String(email || '').trim()
    if (!num || !mail) {
      return NextResponse.json({ error: 'Enter your order number and email.' }, { status: 400 })
    }

    const order = await prisma.order.findFirst({
      where: {
        orderNumber: { equals: num, mode: 'insensitive' },
        email: { equals: mail, mode: 'insensitive' },
      },
      include: { items: { include: { product: { select: { name: true, slug: true, images: true } } } } },
    })
    if (!order) {
      return NextResponse.json({ error: "We couldn't find an order with that number and email." }, { status: 404 })
    }

    const addr: any = typeof order.shippingAddress === 'string'
      ? JSON.parse(order.shippingAddress as string)
      : order.shippingAddress

    return NextResponse.json({
      orderNumber: order.orderNumber,
      name: order.name,
      status: order.status,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt,
      subtotal: order.subtotal,
      shippingCost: order.shippingCost,
      total: order.total,
      method: addr?.method === 'pickup' ? 'pickup' : 'delivery',
      pickupLocation: addr?.pickupLocation || null,
      city: addr?.city || null,
      state: addr?.state || null,
      items: order.items.map((i: any) => ({
        name: i.product?.name || 'Item',
        slug: i.product?.slug || null,
        image: i.product?.images?.[0] || null,
        color: i.color,
        size: i.size,
        quantity: i.quantity,
        price: i.price,
      })),
    })
  } catch (e) {
    console.error('POST /api/track error:', e)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
