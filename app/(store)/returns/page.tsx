import Link from 'next/link'
import { getSiteInfo } from '@/lib/siteInfo'
import { InfoPage, Section } from '@/components/store/InfoPage'

export const revalidate = 300
export const metadata = { title: 'Returns & Exchanges — Banjaran' }

export default async function ReturnsPage() {
  const s = await getSiteInfo()
  return (
    <InfoPage eyebrow="Help" title="Returns & exchanges"
      intro="Wrong size? Something not right? We’ll sort it out. Here’s how it works.">
      <Section title="Size exchanges">
        <p>You can exchange an item for a different size within <strong className="text-on-surface">7 days</strong> of receiving it, as long as it’s unworn, unwashed and in its original condition.</p>
        <p>You cover the postage to send the item back; we’ll ship the new size to you for free. Exchanges depend on stock. If your size is sold out, we’ll offer another item or store credit.</p>
      </Section>
      <Section title="Damaged, defective or wrong item">
        <p>If your order arrives damaged, has a printing defect or isn’t what you ordered, tell us within <strong className="text-on-surface">7 days</strong> of receiving it with a photo. We’ll replace it or refund you in full, and cover all shipping costs.</p>
      </Section>
      <Section title="Sale items">
        <p>Discounted and sale items can be exchanged for a different size, but aren’t eligible for refunds unless they’re damaged or defective.</p>
      </Section>
      <Section title="Refunds">
        <p>Approved refunds go back to your original payment method within 5–10 working days after we receive the returned item. Original shipping fees aren’t refundable unless the mistake was ours.</p>
      </Section>
      <Section title="How to start a return or exchange">
        <ol className="list-decimal pl-5 space-y-2">
          <li>WhatsApp us at <a href={s.whatsappLink} className="text-primary underline">{s.whatsapp}</a> or email <a href={`mailto:${s.email}`} className="text-primary underline">{s.email}</a> with your order number and what you’d like to do.</li>
          <li>We’ll reply with the return address and next steps.</li>
          <li>Send the item back with your order number inside the parcel.</li>
        </ol>
        <p>Your order number is in your confirmation email, or find your order on the <Link href="/account" className="text-primary underline">Track order</Link> page.</p>
      </Section>
    </InfoPage>
  )
}
