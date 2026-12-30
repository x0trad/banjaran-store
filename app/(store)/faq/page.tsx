import Link from 'next/link'
import { getSiteInfo } from '@/lib/siteInfo'
import { InfoPage } from '@/components/store/InfoPage'

export const revalidate = 300
export const metadata = { title: 'FAQ — Banjaran' }

export default async function FaqPage() {
  const s = await getSiteInfo()
  const faqs: { q: string; a: React.ReactNode }[] = [
    { q: 'How do Banjaran tees fit?', a: <>Our tees have an oversized, relaxed fit. If you prefer a closer fit, go one size down. Sizes run from S to 3XL. Not sure? <a href={s.whatsappLink} className="text-primary underline">WhatsApp us</a> your usual size and we’ll help.</> },
    { q: 'What are the tees made of?', a: 'Heavyweight 250 GSM, 100% cotton: thick, soft and made to last on the trail and in the city.' },
    { q: 'How should I wash my tee?', a: 'Wash inside out in cold water and hang to dry. Avoid tumble drying, bleach and ironing directly on the print. This keeps the print and fabric looking good for longer.' },
    { q: 'What payment methods do you accept?', a: 'Credit and debit cards and FPX online banking, processed securely through Stripe. At our event booths we also take cash and DuitNow QR.' },
    { q: 'How much is shipping?', a: <>RM{s.westMY} to Peninsular Malaysia, RM{s.eastMY} to Sabah, Sarawak and Labuan, and free for orders of RM{s.freeAbove} and above. See <Link href="/shipping" className="text-primary underline">Shipping info</Link>.</> },
    { q: 'Can I pick up my order?', a: 'Yes. Choose free self pickup in Ipoh or Putrajaya at checkout and we’ll WhatsApp you to arrange it.' },
    { q: 'How do I track my order?', a: <>We email you a tracking number once your order ships. You can also check your order status on the <Link href="/account" className="text-primary underline">Track order</Link> page with your order number and email.</> },
    { q: 'Can I exchange for a different size?', a: <>Yes, within 7 days of receiving your order, if the item is unworn and unwashed. See <Link href="/returns" className="text-primary underline">Returns & exchanges</Link>.</> },
    { q: 'Where can I see Banjaran in person?', a: <>We set up booths at outdoor and community events. Follow us on <a href={s.instagram} target="_blank" rel="noreferrer" className="text-primary underline">Instagram</a> for our next event.</> },
  ]
  return (
    <InfoPage eyebrow="Help" title="Frequently asked questions">
      <div className="divide-y divide-outline/10 border-y border-outline/10">
        {faqs.map((f) => (
          <details key={f.q} className="group py-4">
            <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-body font-medium text-sm sm:text-base text-on-surface touch-manipulation">
              {f.q}
              <span className="text-primary text-lg leading-none transition-transform group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <div className="pt-3 font-body text-sm text-on-surface-variant leading-relaxed">{f.a}</div>
          </details>
        ))}
      </div>
      <p className="font-body text-sm text-on-surface-variant">Still have a question? <Link href="/contact" className="text-primary underline">Contact us</Link>.</p>
    </InfoPage>
  )
}
