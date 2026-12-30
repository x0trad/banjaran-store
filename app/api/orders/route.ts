export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { generateOrderNumber, calculateShipping, PICKUP_LOCATIONS, isPickup } from '@/lib/utils'
import { getSiteInfo } from '@/lib/siteInfo'
import { withSalePricing } from '@/lib/sale'

export async function GET(req: NextRequest) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search')

    const where: Record<string, unknown> = {}
    if (status) where.status = status
    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
      ]
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          items: { include: { product: { select: { name: true, images: true } } } },
          customer: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.order.count({ where }),
    ])

    return NextResponse.json({ orders, total, page, pages: Math.ceil(total / limit) })
  } catch (error) {
    console.error('GET /api/orders error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}


// Manual order (e.g. from an Instagram DM or WhatsApp). Admin only.
// Body: { name, email, phone, fulfilment: 'delivery'|'pickup-ipoh'|'pickup-putrajaya',
//         address?: { line1, line2?, city, postcode, state }, items: [{ variantId, quantity }],
//         shippingCost?: number, paid: boolean, notes?: string }
export async function POST(req: NextRequest) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const name = String(body.name || '').trim()
    const email = String(body.email || '').trim().toLowerCase()
    const phone = String(body.phone || '').trim()
    const fulfilment = String(body.fulfilment || 'delivery')
    const pickup = isPickup(fulfilment)
    if (!name) return NextResponse.json({ error: 'Customer name is required' }, { status: 400 })
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: 'A valid email is required' }, { status: 400 })

    const a = body.address || {}
    if (!pickup && !(a.line1 && a.city && a.postcode && a.state)) {
      return NextResponse.json({ error: 'Address, city, postcode and state are required for delivery' }, { status: 400 })
    }

    const items = (Array.isArray(body.items) ? body.items : [])
      .map((i: any) => ({ variantId: String(i.variantId || ''), quantity: Math.floor(Number(i.quantity)) }))
      .filter((i: any) => i.variantId && i.quantity > 0)
    if (!items.length) return NextResponse.json({ error: 'Add at least one item' }, { status: 400 })

    const lines: { variant: any; quantity: number }[] = []
    for (const it of items) {
      const variant = await prisma.productVariant.findUnique({ where: { id: it.variantId }, include: { product: true } })
      if (!variant) return NextResponse.json({ error: 'An item no longer exists' }, { status: 400 })
      if (variant.stock < it.quantity) {
        return NextResponse.json({ error: `Only ${variant.stock} left of ${variant.product.name} ${variant.color} ${variant.size}` }, { status: 409 })
      }
      lines.push({ variant, quantity: it.quantity })
    }

    const subtotal = lines.reduce((s, l) => s + withSalePricing(l.variant.product).price * l.quantity, 0)
    const site = await getSiteInfo()
    const autoShipping = pickup ? 0 : calculateShipping(subtotal, a.state, site)
    const shippingCost = body.shippingCost === '' || body.shippingCost == null || !Number.isFinite(Number(body.shippingCost))
      ? autoShipping : Math.max(0, Number(body.shippingCost))
    const paid = !!body.paid

    const shippingAddress = pickup
      ? { method: 'pickup' as const, pickupLocation: PICKUP_LOCATIONS[fulfilment] }
      : { method: 'delivery' as const, line1: String(a.line1), line2: String(a.line2 || ''), city: String(a.city), state: String(a.state), postcode: String(a.postcode) }

    const customer = await prisma.customer.upsert({
      where: { email },
      update: { name, ...(phone && { phone }) },
      create: { email, name, phone: phone || null },
    })

    const notes = [String(body.notes || '').trim() || 'Manual order', pickup ? `Self pickup — ${PICKUP_LOCATIONS[fulfilment]}` : '']
      .filter(Boolean).join(' · ')

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        customerId: customer.id,
        email, name, phone: phone || null,
        status: paid ? 'PROCESSING' : 'PENDING',
        paymentStatus: paid ? 'PAID' : 'UNPAID',
        subtotal, shippingCost, total: subtotal + shippingCost,
        shippingAddress,
        notes,
        items: {
          create: lines.map((l) => ({
            productId: l.variant.productId, variantId: l.variant.id, quantity: l.quantity,
            price: withSalePricing(l.variant.product).price, color: l.variant.color, size: l.variant.size,
          })),
        },
      },
    })

    // Reserve the stock straight away so the website can't sell the same pieces.
    for (const l of lines) {
      await prisma.productVariant.update({ where: { id: l.variant.id }, data: { stock: { decrement: l.quantity } } })
    }

    return NextResponse.json(order, { status: 201 })
  } catch (e) {
    console.error('POST /api/orders error:', e)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
