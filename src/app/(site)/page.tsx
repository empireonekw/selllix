import Link from 'next/link'
import { SITE } from '@/lib/site'

const TOOLS = [
  { t: 'Keyword research', d: 'See how many live listings compete for a search, the price range buyers see, and the words top listings use.', icon: 'M11 4a7 7 0 1 0 4.4 12.4l4.1 4.1 1.4-1.4-4.1-4.1A7 7 0 0 0 11 4Zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z' },
  { t: 'Product research', d: 'Compare prices, conditions, shipping and sellers across active listings for any product before you source it.', icon: 'M4 7l8-4 8 4v10l-8 4-8-4V7Zm8-1.8L6.5 8 12 10.8 17.5 8 12 5.2ZM6 9.6v6.2l5 2.5v-6.2L6 9.6Zm12 0-5 2.5v6.2l5-2.5V9.6Z' },
  { t: 'Category finder', d: 'Get the category eBay suggests for your product, with the full category path, so your listing lands in the right place.', icon: 'M4 5h7v6H4V5Zm9 0h7v6h-7V5ZM4 13h7v6H4v-6Zm9 0h7v6h-7v-6Z' },
  { t: 'Item specifics', d: 'See every item specific a category asks for, which ones are required, and the values buyers filter by.', icon: 'M5 6h14v2H5V6Zm0 5h14v2H5v-2Zm0 5h9v2H5v-2Z' },
  { t: 'Title builder', d: 'Build an 80 character title from the words that appear most in competing listings, with a live character count.', icon: 'M5 5h14v3h-2V7h-4v10h2v2H9v-2h2V7H7v1H5V5Z' },
  { t: 'Your eBay account', d: 'Connect your seller account with eBay sign in. Selllix never sees your eBay password and you can disconnect at any time.', icon: 'M12 3a5 5 0 0 1 5 5v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1V8a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v2h6V8a3 3 0 0 0-3-3Z' },
]

const STEPS = [
  { n: '1', t: 'Search a product or keyword', d: 'Type what you sell or plan to sell.' },
  { n: '2', t: 'Read the live market', d: 'Competition, price range, top words and the right category.' },
  { n: '3', t: 'List with confidence', d: 'Use the title, category and item specifics on your eBay listing.' },
]

export default function Home() {
  return (
    <>
      <section style={{ background: 'linear-gradient(180deg, var(--brand-soft) 0%, #fff 100%)', padding: '84px 0 72px' }}>
        <style>{`
          .sx-hero { display: grid; grid-template-columns: 1.05fr 1fr; gap: 48px; align-items: center; }
          @media (max-width: 900px) { .sx-hero { grid-template-columns: 1fr; } .sx-hero h1 { font-size: 40px !important; } }
        `}</style>
        <div className="container sx-hero">
          <div style={{ display: 'grid', gap: 22 }}>
            <span className="eyebrow">For eBay sellers</span>
            <h1 style={{ fontSize: 54, fontWeight: 800 }}>Know what sells on eBay before you list it.</h1>
            <p className="lead">{SITE.name} turns live eBay marketplace data into keyword, product and listing research you can act on in minutes.</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link href="/register" className="btn btn-primary">Start free</Link>
              <Link href="/features" className="btn btn-ghost">See features</Link>
            </div>
            <p className="muted" style={{ fontSize: 14 }}>Free plan, no card needed.</p>
          </div>
          <HeroPreview />
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'grid', gap: 40 }}>
          <div style={{ display: 'grid', gap: 12, maxWidth: 640 }}>
            <span className="eyebrow">Tools</span>
            <h2 style={{ fontSize: 36 }}>Everything you need to list smarter</h2>
          </div>
          <div className="grid-3">
            {TOOLS.map(x => (
              <div key={x.t} className="card" style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
                <span style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--brand-soft)', display: 'grid', placeItems: 'center' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="var(--brand)" aria-hidden><path d={x.icon} /></svg>
                </span>
                <h3 style={{ fontSize: 18 }}>{x.t}</h3>
                <p className="muted" style={{ fontSize: 15 }}>{x.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container" style={{ display: 'grid', gap: 36 }}>
          <h2 style={{ fontSize: 36 }}>Three steps</h2>
          <div className="grid-3">
            {STEPS.map(s => (
              <div key={s.n} style={{ display: 'grid', gap: 10 }}>
                <span style={{ width: 40, height: 40, borderRadius: 999, background: 'var(--brand)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700 }}>{s.n}</span>
                <h3 style={{ fontSize: 19 }}>{s.t}</h3>
                <p className="muted">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid-2" style={{ alignItems: 'center', gap: 40 }}>
          <div style={{ display: 'grid', gap: 14 }}>
            <span className="eyebrow">Your data</span>
            <h2 style={{ fontSize: 34 }}>Official eBay data, handled with care</h2>
            <p className="muted">{SITE.name} reads marketplace data through the official eBay APIs. When you connect your seller account, eBay asks for your permission first, and your tokens are stored encrypted.</p>
            <Link href="/ebay-data" style={{ color: 'var(--brand)', fontWeight: 600 }}>How we handle eBay data</Link>
          </div>
          <ul className="card" style={{ listStyle: 'none', margin: 0, display: 'grid', gap: 14 }}>
            {['eBay sign in, never your password', 'Encrypted access tokens', 'Disconnect at any time', 'Account deletion requests honoured automatically'].map(t => (
              <li key={t} style={{ display: 'flex', gap: 12, alignItems: 'center', fontWeight: 500 }}>
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="11" fill="var(--brand-soft)" /><path d="m7 12.5 3 3 7-7" stroke="var(--brand)" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section style={{ background: 'var(--ink)', color: '#fff', padding: '72px 0' }}>
        <div className="container" style={{ display: 'grid', gap: 18, justifyItems: 'center', textAlign: 'center' }}>
          <h2 style={{ fontSize: 36 }}>Start your research today</h2>
          <p style={{ color: '#CBD5E1', maxWidth: 520 }}>Create a free account and run your first search in under a minute.</p>
          <Link href="/register" className="btn btn-primary">Create free account</Link>
        </div>
      </section>
    </>
  )
}

/** Product sketch for the hero: shapes only, no numbers. */
function HeroPreview() {
  const bars = [38, 62, 48, 80, 56, 92, 70]
  return (
    <div aria-hidden className="card" style={{ padding: 20, boxShadow: '0 24px 60px -24px rgba(16,24,40,.25)', display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <div style={{ flex: 1, height: 40, borderRadius: 10, border: '1px solid var(--line)', display: 'flex', alignItems: 'center', padding: '0 12px', gap: 8, color: 'var(--muted)', fontSize: 14 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M11 4a7 7 0 1 0 4.4 12.4l4.1 4.1 1.4-1.4-4.1-4.1A7 7 0 0 0 11 4Zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z" /></svg>
          vintage denim jacket
        </div>
        <span className="btn btn-primary" style={{ height: 40 }}>Search</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
        {['Competition', 'Price range', 'Top category'].map(l => (
          <div key={l} style={{ background: 'var(--soft)', borderRadius: 10, padding: 12, display: 'grid', gap: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>{l}</span>
            <span style={{ height: 10, width: '70%', borderRadius: 6, background: 'var(--line)' }} />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 130, padding: '0 4px', borderBottom: '1px solid var(--line)' }}>
        {bars.map((h, i) => <span key={i} style={{ flex: 1, height: `${h}%`, borderRadius: '6px 6px 0 0', background: i === 5 ? 'var(--brand)' : 'var(--brand-soft)' }} />)}
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        {[90, 75, 60].map(w => (
          <div key={w} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--soft)' }} />
            <span style={{ height: 10, width: `${w}%`, borderRadius: 6, background: 'var(--soft)' }} />
          </div>
        ))}
      </div>
    </div>
  )
}
