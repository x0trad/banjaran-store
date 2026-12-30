'use client'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Package, Search, Mail, CheckCircle2, Circle, XCircle, Loader2 } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { cn } from '@/lib/cn'

type Order = {
  orderNumber: string; name: string; status: string; paymentStatus: string; createdAt: string
  subtotal: number; shippingCost: number; total: number
  method: 'pickup' | 'delivery'; pickupLocation: string | null; city: string | null; state: string | null
  items: { name: string; slug: string | null; image: string | null; color: string | null; size: string | null; quantity: number; price: number }[]
}

const STEPS = [
  { key: 'PENDING',    label: 'Order placed' },
  { key: 'PROCESSING', label: 'Preparing' },
  { key: 'SHIPPED',    label: 'Shipped' },
  { key: 'DELIVERED',  label: 'Delivered' },
]
const LAST_ORDER_KEY = 'banjaran_last_order'

export default function AccountPage() {
  const [orderNumber, setOrderNumber] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [order, setOrder] = useState<Order | null>(null)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LAST_ORDER_KEY) || 'null')
      if (saved?.orderNumber) setOrderNumber(saved.orderNumber)
      if (saved?.email) setEmail(saved.email)
    } catch {}
  }, [])

  const lookup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setOrder(null); setLoading(true)
    try {
      const res = await fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber, email }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Order not found')
      setOrder(data)
      try { localStorage.setItem(LAST_ORDER_KEY, JSON.stringify({ orderNumber: data.orderNumber, email })) } catch {}
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const cancelled = order && ['CANCELLED', 'REFUNDED'].includes(order.status)
  const stepIndex = order ? STEPS.findIndex((s) => s.key === order.status) : -1
  const steps = order?.method === 'pickup'
    ? STEPS.map((s) => (s.key === 'SHIPPED' ? { ...s, label: 'Ready for pickup' } : s.key === 'DELIVERED' ? { ...s, label: 'Collected' } : s))
    : STEPS

  return (
    <div className="bg-background pb-32 px-6 pt-10 max-w-md mx-auto">
      <span className="label-caps text-on-surface-variant block mb-2" style={{ fontSize: '11px' }}>Account</span>
      <h1 className="font-headline font-bold text-3xl tracking-tight text-on-surface leading-none mb-3">Track your order</h1>
      <p className="font-body text-sm text-on-surface-variant mb-8">
        Enter the order number from your confirmation email and the email you used at checkout.
      </p>

      <form onSubmit={lookup} className="space-y-4 mb-8">
        <div>
          <label htmlFor="order" className="label-caps text-on-surface-variant block mb-2" style={{ fontSize: '10px' }}>Order number</label>
          <input id="order" required value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="e.g. BNJ-…" autoComplete="off"
            className="w-full h-12 px-4 bg-surface-container-low border border-outline/20 rounded-sm font-body text-sm text-on-surface focus:outline-none focus:border-primary" />
        </div>
        <div>
          <label htmlFor="email" className="label-caps text-on-surface-variant block mb-2" style={{ fontSize: '10px' }}>Email</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className="w-full h-12 px-4 bg-surface-container-low border border-outline/20 rounded-sm font-body text-sm text-on-surface focus:outline-none focus:border-primary" />
        </div>
        {error && <p className="font-body text-sm text-red-700" role="alert">{error}</p>}
        <button type="submit" disabled={loading}
          className="w-full h-14 moss-gradient text-on-primary font-label font-bold text-sm uppercase tracking-widest rounded-sm flex items-center justify-center gap-3 disabled:opacity-60">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Search className="w-4 h-4" aria-hidden="true" />}
          {loading ? 'Looking up…' : 'Find my order'}
        </button>
      </form>

      {order && (
        <section className="animate-fade-in-up" aria-live="polite">
          <div className="flex items-baseline justify-between mb-1">
            <h2 className="font-headline font-bold text-lg text-on-surface">#{order.orderNumber}</h2>
            <span className="font-body text-xs text-on-surface-variant">
              {new Date(order.createdAt).toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>
          <p className="font-body text-sm text-on-surface-variant mb-6">
            {order.method === 'pickup' ? `Self pickup — ${order.pickupLocation || ''}` : `Delivery to ${[order.city, order.state].filter(Boolean).join(', ')}`}
          </p>

          {cancelled ? (
            <div className="flex items-center gap-3 p-4 bg-surface-container-low rounded-sm mb-6">
              <XCircle className="w-5 h-5 text-red-700" aria-hidden="true" />
              <span className="font-body text-sm text-on-surface">This order was {order.status.toLowerCase()}.</span>
            </div>
          ) : (
            <ol className="mb-8 space-y-3 list-none">
              {steps.map((s, i) => {
                const done = i <= stepIndex
                return (
                  <li key={s.key} className="flex items-center gap-3">
                    {done
                      ? <CheckCircle2 className="w-5 h-5 text-primary" aria-hidden="true" />
                      : <Circle className="w-5 h-5 text-outline/30" aria-hidden="true" />}
                    <span className={cn('font-body text-sm', done ? 'text-on-surface font-medium' : 'text-on-surface-variant/60')}>
                      {s.label}{i === stepIndex && ' · now'}
                    </span>
                  </li>
                )
              })}
            </ol>
          )}

          <ul className="border-t border-outline/10 list-none">
            {order.items.map((it, i) => (
              <li key={i} className="flex items-center gap-4 py-4 border-b border-outline/10">
                <div className="relative w-14 h-16 bg-surface-container-low rounded-sm overflow-hidden flex-none">
                  {it.image
                    ? <Image src={it.image} alt="" fill className="object-cover" sizes="56px" />
                    : <Package className="w-5 h-5 text-primary/30 absolute inset-0 m-auto" aria-hidden="true" />}
                </div>
                <div className="flex-1 min-w-0">
                  {it.slug
                    ? <Link href={`/shop/${it.slug}`} className="font-body text-sm font-medium text-on-surface">{it.name}</Link>
                    : <span className="font-body text-sm font-medium text-on-surface">{it.name}</span>}
                  <p className="font-body text-xs text-on-surface-variant capitalize">
                    {[it.color, it.size].filter(Boolean).join(' · ')} × {it.quantity}
                  </p>
                </div>
                <span className="font-label text-sm text-on-surface">{formatPrice(it.price * it.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="pt-4 space-y-2 font-body text-sm">
            <div className="flex justify-between text-on-surface-variant"><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            <div className="flex justify-between text-on-surface-variant"><dt>{order.method === 'pickup' ? 'Pickup' : 'Shipping'}</dt><dd>{order.shippingCost ? formatPrice(order.shippingCost) : 'Free'}</dd></div>
            <div className="flex justify-between font-bold text-on-surface pt-2 border-t border-outline/10"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
          </dl>
        </section>
      )}

      <div className="mt-12 pt-6 border-t border-outline/10">
        <p className="flex items-center gap-2 font-body text-xs text-on-surface-variant">
          <Mail className="w-3.5 h-3.5" aria-hidden="true" />
          Need help? Email{' '}
          <a href="mailto:hibanjaran@gmail.com" className="text-primary underline">hibanjaran@gmail.com</a>
        </p>
      </div>
    </div>
  )
}
