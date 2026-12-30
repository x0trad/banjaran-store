import Link from 'next/link'

export function InfoPage({ eyebrow, title, intro, children }: {
  eyebrow: string; title: string; intro?: React.ReactNode; children: React.ReactNode
}) {
  return (
    <div className="bg-background px-6 pt-10 pb-32 max-w-2xl mx-auto">
      <span className="label-caps text-on-surface-variant block mb-2" style={{ fontSize: '11px' }}>{eyebrow}</span>
      <h1 className="font-headline font-bold text-3xl sm:text-4xl tracking-tight text-on-surface leading-none mb-4">{title}</h1>
      {intro && <p className="font-body text-sm sm:text-base text-on-surface-variant leading-relaxed mb-10">{intro}</p>}
      <div className="space-y-10">{children}</div>
      <nav aria-label="Help pages" className="mt-14 pt-6 border-t border-outline/10 flex flex-wrap gap-x-6 gap-y-3">
        {[['/shipping', 'Shipping'], ['/returns', 'Returns'], ['/faq', 'FAQ'], ['/contact', 'Contact'], ['/account', 'Track order']].map(([href, label]) => (
          <Link key={href} href={href} className="label-caps text-on-surface-variant/60 active:text-primary touch-manipulation">{label}</Link>
        ))}
      </nav>
    </div>
  )
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-headline font-bold text-lg text-on-surface mb-3">{title}</h2>
      <div className="font-body text-sm text-on-surface-variant leading-relaxed space-y-3">{children}</div>
    </section>
  )
}

export function Table({ rows, head }: { head: string[]; rows: (string | React.ReactNode)[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm font-body">
        <thead>
          <tr className="border-b border-outline/20">
            {head.map((h) => <th key={h} className="label-caps text-on-surface-variant/70 text-left py-2 pr-4 font-normal" style={{ fontSize: '10px' }}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-outline/10">
              {r.map((c, j) => <td key={j} className={j === 0 ? 'py-3 pr-4 text-on-surface' : 'py-3 pr-4 text-on-surface-variant'}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
