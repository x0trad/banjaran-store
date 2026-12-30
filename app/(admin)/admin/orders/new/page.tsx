'use client'
import AdminLayout from '@/components/admin/AdminLayout'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { formatPrice, calculateShipping, DEFAULT_SHIPPING_RATES, PICKUP_LOCATIONS, type ShippingRates } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const STATES = [
  'Johor', 'Kedah', 'Kelantan', 'Melaka', 'Negeri Sembilan', 'Pahang',
  'Perak', 'Perlis', 'Pulau Pinang', 'Sabah', 'Sarawak', 'Selangor',
  'Terengganu', 'WP Kuala Lumpur', 'WP Labuan', 'WP Putrajaya',
]
const selectCls = 'h-11 w-full border border-stone-200 bg-white px-3 text-sm rounded-md focus:outline-none focus:ring-2 focus:ring-banjaran-700 touch-manipulation'
const labelCls = 'block text-xs font-medium text-stone-600 mb-1'

type Line = { productId: string; variantId: string; quantity: number }

export default function NewOrderPage() {
  const router = useRouter()
  const [products, setProducts] = useState<any[]>([])
  const [rates, setRates] = useState<ShippingRates>(DEFAULT_SHIPPING_RATES)
  const [form, setForm] = useState({ name: '', email: '', phone: '', line1: '', line2: '', postcode: '', city: '', state: '', notes: 'Instagram DM' })
  const [fulfilment, setFulfilment] = useState('delivery')
  const [lines, setLines] = useState<Line[]>([{ productId: '', variantId: '', quantity: 1 }])
  const [shippingOverride, setShippingOverride] = useState('')
  const [paid, setPaid] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/products?limit=200').then((r) => r.json()).then((d) => {
      const list = Array.isArray(d) ? d : d.products || d.data || []
      setProducts(list.filter((p: any) => p.active !== false && p.price > 1))
    })
    fetch('/api/settings').then((r) => r.json()).then((d) => {
      const r = d?.shippingRates || {}
      const n = (v: unknown, f: number) => (v !== '' && v != null && Number.isFinite(Number(v)) ? Number(v) : f)
      setRates({ westMY: n(r.westMY, 10), eastMY: n(r.eastMY, 15), freeAbove: n(r.freeAbove, 150) })
    }).catch(() => {})
  }, [])

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value })
  const setLine = (i: number, patch: Partial<Line>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)))

  const pickup = fulfilment !== 'delivery'
  const subtotal = useMemo(() => lines.reduce((s, l) => {
    const p = products.find((x) => x.id === l.productId)
    return s + (p && l.variantId ? p.price * l.quantity : 0)
  }, 0), [lines, products])
  const autoShipping = pickup ? 0 : calculateShipping(subtotal, form.state, rates)
  const shipping = shippingOverride !== '' && Number.isFinite(Number(shippingOverride)) ? Number(shippingOverride) : autoShipping
  const total = subtotal + shipping

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const items = lines.filter((l) => l.variantId && l.quantity > 0).map((l) => ({ variantId: l.variantId, quantity: l.quantity }))
    if (!items.length) return toast.error('Add at least one item')
    setSaving(true)
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.name, email: form.email, phone: form.phone, fulfilment,
        address: { line1: form.line1, line2: form.line2, city: form.city, postcode: form.postcode, state: form.state },
        items, shippingCost: shippingOverride === '' ? null : Number(shippingOverride), paid, notes: form.notes,
      }),
    })
    const data = await res.json().catch(() => ({}))
    setSaving(false)
    if (!res.ok) return toast.error(data.error || 'Could not create order')
    toast.success(`Order ${data.orderNumber} created`)
    router.push(`/admin/orders/${data.id}`)
  }

  return (
    <AdminLayout>
      <Link href="/admin/orders" className="inline-flex items-center gap-1 text-sm text-stone-500 mb-3"><ArrowLeft className="w-4 h-4" /> Orders</Link>
      <h1 className="text-xl font-bold mb-1">New order</h1>
      <p className="text-stone-500 text-xs mb-4">For orders from Instagram, WhatsApp or events. Stock is taken off as soon as you create it.</p>

      <form onSubmit={submit} className="space-y-4 max-w-2xl">
        <Card>
          <CardHeader className="px-4 py-3 border-b border-stone-100"><CardTitle className="text-sm">Customer</CardTitle></CardHeader>
          <CardContent className="px-4 py-4 space-y-3">
            <div><label htmlFor="name" className={labelCls}>Name</label><Input id="name" required value={form.name} onChange={set('name')} /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label htmlFor="email" className={labelCls}>Email</label><Input id="email" type="email" required value={form.email} onChange={set('email')} /></div>
              <div><label htmlFor="phone" className={labelCls}>Phone</label><Input id="phone" type="tel" value={form.phone} onChange={set('phone')} /></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-4 py-3 border-b border-stone-100"><CardTitle className="text-sm">Delivery</CardTitle></CardHeader>
          <CardContent className="px-4 py-4 space-y-3">
            <div>
              <label htmlFor="fulfilment" className={labelCls}>Method</label>
              <select id="fulfilment" value={fulfilment} onChange={(e) => setFulfilment(e.target.value)} className={selectCls}>
                <option value="delivery">Delivery</option>
                {Object.entries(PICKUP_LOCATIONS).map(([k, v]) => <option key={k} value={k}>Self pickup — {v}</option>)}
              </select>
            </div>
            {!pickup && (
              <>
                <div><label htmlFor="line1" className={labelCls}>Address</label><Input id="line1" required value={form.line1} onChange={set('line1')} /></div>
                <div><label htmlFor="line2" className={labelCls}>Address line 2 (optional)</label><Input id="line2" value={form.line2} onChange={set('line2')} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label htmlFor="postcode" className={labelCls}>Postcode</label><Input id="postcode" required inputMode="numeric" value={form.postcode} onChange={set('postcode')} /></div>
                  <div><label htmlFor="city" className={labelCls}>City</label><Input id="city" required value={form.city} onChange={set('city')} /></div>
                </div>
                <div>
                  <label htmlFor="state" className={labelCls}>State</label>
                  <select id="state" required value={form.state} onChange={set('state')} className={selectCls}>
                    <option value="">Select state</option>
                    {STATES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-4 py-3 border-b border-stone-100"><CardTitle className="text-sm">Items</CardTitle></CardHeader>
          <CardContent className="px-4 py-4 space-y-3">
            {lines.map((l, i) => {
              const p = products.find((x) => x.id === l.productId)
              const v = p?.variants?.find((x: any) => x.id === l.variantId)
              return (
                <div key={i} className="grid grid-cols-[1fr_1fr_70px_40px] gap-2 items-end">
                  <div>
                    <label htmlFor={`p${i}`} className={labelCls}>Product</label>
                    <select id={`p${i}`} value={l.productId} onChange={(e) => setLine(i, { productId: e.target.value, variantId: '' })} className={selectCls}>
                      <option value="">Choose</option>
                      {products.map((x) => <option key={x.id} value={x.id}>{x.name} · {formatPrice(x.price)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`v${i}`} className={labelCls}>Colour / size</label>
                    <select id={`v${i}`} value={l.variantId} disabled={!p} onChange={(e) => setLine(i, { variantId: e.target.value, quantity: 1 })} className={selectCls}>
                      <option value="">Choose</option>
                      {(p?.variants || []).map((x: any) => (
                        <option key={x.id} value={x.id} disabled={x.stock <= 0}>{x.color} {x.size} ({x.stock} left)</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`q${i}`} className={labelCls}>Qty</label>
                    <Input id={`q${i}`} type="number" min={1} max={v?.stock || 1} value={l.quantity}
                      onChange={(e) => setLine(i, { quantity: Math.max(1, Math.min(Number(e.target.value) || 1, v?.stock || 1)) })} />
                  </div>
                  <button type="button" aria-label="Remove item" onClick={() => setLines((ls) => ls.length > 1 ? ls.filter((_, j) => j !== i) : ls)}
                    className="h-11 flex items-center justify-center text-stone-400 active:text-red-600 touch-manipulation">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )
            })}
            <Button type="button" variant="outline" size="sm" onClick={() => setLines((ls) => [...ls, { productId: '', variantId: '', quantity: 1 }])} className="gap-1">
              <Plus className="w-4 h-4" /> Add item
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-4 py-3 border-b border-stone-100"><CardTitle className="text-sm">Payment</CardTitle></CardHeader>
          <CardContent className="px-4 py-4 space-y-3">
            <div className="flex justify-between text-sm"><span className="text-stone-500">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between items-center gap-3 text-sm">
              <label htmlFor="ship" className="text-stone-500">Shipping {shippingOverride === '' && <span className="text-xs">(auto)</span>}</label>
              <Input id="ship" inputMode="decimal" className="w-28 text-right" placeholder={String(autoShipping)} value={shippingOverride} onChange={(e) => setShippingOverride(e.target.value)} />
            </div>
            <div className="flex justify-between text-base font-bold border-t border-stone-100 pt-3"><span>Total</span><span>{formatPrice(total)}</span></div>
            <label className="flex items-center gap-2 text-sm pt-1">
              <input type="checkbox" checked={paid} onChange={(e) => setPaid(e.target.checked)} className="w-4 h-4" />
              Customer has paid (bank transfer / DuitNow / cash)
            </label>
            <div><label htmlFor="notes" className={labelCls}>Note</label><Input id="notes" value={form.notes} onChange={set('notes')} /></div>
            <Button type="submit" disabled={saving} className="w-full h-12">{saving ? 'Creating…' : `Create order · ${formatPrice(total)}`}</Button>
          </CardContent>
        </Card>
      </form>
    </AdminLayout>
  )
}
