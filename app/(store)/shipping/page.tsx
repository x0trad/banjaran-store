import Link from 'next/link'
import { getSiteInfo } from '@/lib/siteInfo'
import { InfoPage, Section, Table } from '@/components/store/InfoPage'
import { PICKUP_LOCATIONS } from '@/lib/utils'

export const revalidate = 300
export const metadata = { title: 'Shipping Info — Banjaran' }

export default async function ShippingPage() {
  const s = await getSiteInfo()
  return (
    <InfoPage eyebrow="Help" title="Shipping info"
      intro={`We ship across Malaysia from our base in Perak. Orders of RM${s.freeAbove} and above ship free.`}>
      <Section title="Rates">
        <Table head={['Destination', 'Delivery time', 'Shipping fee']} rows={[
          ['Peninsular Malaysia', '2–4 working days', `RM${s.westMY}`],
          ['Sabah, Sarawak & Labuan', '4–7 working days', `RM${s.eastMY}`],
          [`Orders RM${s.freeAbove}+`, 'As above', 'Free'],
          ['Self pickup', 'We’ll WhatsApp you when it’s ready', 'Free'],
        ]} />
        <p>Delivery times start from the day your order is sent out, not the day it’s placed.</p>
      </Section>
      <Section title="Processing">
        <p>Orders are packed and sent within 1–3 working days after payment. Orders placed on weekends or public holidays are sent the next working day.</p>
      </Section>
      <Section title="Free self pickup">
        <p>Choose self pickup at checkout to collect your order for free in {Object.values(PICKUP_LOCATIONS).join(' or ')}. We’ll contact you by WhatsApp to arrange a time and place.</p>
      </Section>
      <Section title="Tracking your parcel">
        <p>When your order ships, we’ll email you the courier and tracking number. You can also check your order status anytime on the <Link href="/account" className="text-primary underline">Track order</Link> page.</p>
      </Section>
      <Section title="International orders">
        <p>We currently ship within Malaysia only. For orders from outside Malaysia, <Link href="/contact" className="text-primary underline">get in touch</Link> and we’ll see what we can do.</p>
      </Section>
    </InfoPage>
  )
}
