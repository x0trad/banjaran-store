import { prisma } from '@/lib/prisma'

export type SiteInfo = {
  storeName: string
  email: string
  whatsapp: string        // e.g. +60146466980
  whatsappLink: string    // https://wa.me/60146466980
  instagram: string
  tiktok: string
  westMY: number
  eastMY: number
  freeAbove: number
}

const FALLBACK: SiteInfo = {
  storeName: 'Banjaran',
  email: 'hibanjaran@gmail.com',
  whatsapp: '+60146466980',
  whatsappLink: 'https://wa.me/60146466980',
  instagram: 'https://instagram.com/banjaranmy',
  tiktok: 'https://tiktok.com/@banjaranmy',
  westMY: 10,
  eastMY: 15,
  freeAbove: 150,
}

/** Store contact + shipping details from Admin → Settings, with safe fallbacks. */
export async function getSiteInfo(): Promise<SiteInfo> {
  try {
    const s = await prisma.siteSettings.findUnique({ where: { id: 'settings' } })
    if (!s) return FALLBACK
    const r = (s.shippingRates || {}) as Record<string, any>
    const wa = String(r.whatsapp || FALLBACK.whatsapp)
    const num = (v: unknown, d: number) => (Number.isFinite(Number(v)) && v !== '' && v !== null ? Number(v) : d)
    return {
      storeName: s.storeName || FALLBACK.storeName,
      email: s.storeEmail && s.storeEmail !== 'hello@banjaran.my' ? s.storeEmail : FALLBACK.email,
      whatsapp: wa,
      whatsappLink: `https://wa.me/${wa.replace(/\D/g, '').replace(/^0/, '60')}`,
      instagram: r.instagram || FALLBACK.instagram,
      tiktok: r.tiktok ? String(r.tiktok).replace(/tiktok\.com\/(?!@)/, 'tiktok.com/@') : FALLBACK.tiktok,
      westMY: num(r.westMY, FALLBACK.westMY),
      eastMY: num(r.eastMY, FALLBACK.eastMY),
      freeAbove: num(r.freeAbove, FALLBACK.freeAbove),
    }
  } catch {
    return FALLBACK
  }
}
