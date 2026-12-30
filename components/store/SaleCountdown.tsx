'use client'
import { useEffect, useState } from 'react'
import { SALE_ENDS_AT, SALE_NAME } from '@/lib/sale'

const END = Date.parse(SALE_ENDS_AT)
const pad = (n: number) => String(n).padStart(2, '0')

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000))
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 }
}

/** Live countdown to the end of the sale. Renders nothing once the sale is over. */
export default function SaleCountdown({ variant = 'bar' }: { variant?: 'bar' | 'inline' }) {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    setNow(Date.now())
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  if (now === null || now >= END) return null
  const { d, h, m, s } = parts(END - now)
  const clock = `${d > 0 ? `${d}d ` : ''}${pad(h)}:${pad(m)}:${pad(s)}`

  if (variant === 'inline') {
    return (
      <p className="label-caps text-secondary mt-2" style={{ fontSize: '11px' }}>
        Sale price ends in <span className="font-bold tabular-nums">{clock}</span>
      </p>
    )
  }
  return (
    <div className="w-full bg-secondary text-on-secondary py-2 px-4 text-center" role="timer" aria-live="off">
      <p className="label-caps" style={{ fontSize: '11px' }}>
        {SALE_NAME} · up to 60% off · ends in{' '}
        <span className="font-bold tabular-nums" style={{ fontSize: '12px' }}>{clock}</span>
      </p>
    </div>
  )
}
