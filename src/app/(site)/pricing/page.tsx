import type { Metadata } from 'next'
import Link from 'next/link'
import { PLANS } from '@/lib/plans'

export const metadata: Metadata = { title: 'Pricing', description: 'Selllix plans for eBay sellers. Start free.' }

export default function PricingPage() {
  return (
    <section className="section">
      <div className="container" style={{ display: 'grid', gap: 40 }}>
        <div style={{ display: 'grid', gap: 12, textAlign: 'center', justifyItems: 'center' }}>
          <span className="eyebrow">Pricing</span>
          <h1 style={{ fontSize: 44 }}>Simple plans that grow with you</h1>
        </div>
        <div className="grid-3" style={{ alignItems: 'stretch' }}>
          {PLANS.map(p => (
            <div key={p.id} className="card" style={{ display: 'grid', gap: 18, alignContent: 'start', borderColor: p.highlight ? 'var(--brand)' : undefined, borderWidth: p.highlight ? 2 : 1, position: 'relative' }}>
              {p.highlight && <span className="chip" style={{ position: 'absolute', top: -13, left: 24, background: 'var(--brand)', color: '#fff' }}>Most popular</span>}
              <h2 style={{ fontSize: 22 }}>{p.name}</h2>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span style={{ fontSize: 42, fontWeight: 800 }}>${p.price}</span>
                <span className="muted">/ {p.period}</span>
              </div>
              <Link href={`/register?plan=${p.id}`} className={`btn ${p.highlight ? 'btn-primary' : 'btn-ghost'}`}>{p.cta}</Link>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
                {p.features.map(f => (
                  <li key={f} style={{ display: 'flex', gap: 10, fontSize: 15 }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" style={{ flexShrink: 0, marginTop: 3 }} aria-hidden><path d="m5 12.5 4 4 10-10" stroke="var(--brand)" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="muted" style={{ textAlign: 'center', fontSize: 14 }}>Prices in US dollars. Cancel at any time.</p>
      </div>
    </section>
  )
}
