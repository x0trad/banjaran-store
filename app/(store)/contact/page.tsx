import { MessageCircle, Mail, Instagram } from 'lucide-react'
import { getSiteInfo } from '@/lib/siteInfo'
import { InfoPage } from '@/components/store/InfoPage'

export const revalidate = 300
export const metadata = { title: 'Contact Us — Banjaran' }

export default async function ContactPage() {
  const s = await getSiteInfo()
  const handle = (url: string) => '@' + url.replace(/\/+$/, '').split('/').pop()!.replace(/^@/, '')
  const channels = [
    { icon: MessageCircle, label: 'WhatsApp', value: s.whatsapp, href: s.whatsappLink, note: 'Fastest reply' },
    { icon: Mail, label: 'Email', value: s.email, href: `mailto:${s.email}`, note: 'For orders, returns and collabs' },
    { icon: Instagram, label: 'Instagram', value: handle(s.instagram), href: s.instagram, note: 'New drops and event updates' },
  ]
  return (
    <InfoPage eyebrow="Help" title="Contact us"
      intro="Questions about sizing, an order or our next event? Reach us here. We usually reply within one working day.">
      <ul className="space-y-3 list-none">
        {channels.map((c) => (
          <li key={c.label}>
            <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer"
              className="flex items-center gap-4 p-4 bg-surface-container-low rounded-sm active:bg-surface-container transition-colors touch-manipulation">
              <span className="w-11 h-11 flex-none flex items-center justify-center moss-gradient text-on-primary rounded-sm">
                <c.icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="label-caps text-on-surface-variant block" style={{ fontSize: '10px' }}>{c.label}</span>
                <span className="font-body text-sm font-medium text-on-surface block truncate">{c.value}</span>
                <span className="font-body text-xs text-on-surface-variant">{c.note}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="font-body text-sm text-on-surface-variant">For an existing order, include your order number so we can help faster.</p>
    </InfoPage>
  )
}
