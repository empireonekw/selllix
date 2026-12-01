import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Features', description: 'eBay keyword research, product research, category finder, item specifics and title builder.' }

const FEATURES = [
  {
    t: 'Keyword research',
    points: ['Number of live listings for the search', 'Lowest, median and highest price', 'Most used words in competing titles', 'Split by condition and buying format'],
    source: 'eBay Browse API',
  },
  {
    t: 'Product research',
    points: ['Active listings with price, condition and shipping', 'Seller feedback score and percentage', 'Filter by condition, price and format', 'Open any listing on eBay in one click'],
    source: 'eBay Browse API',
  },
  {
    t: 'Category finder',
    points: ['Categories eBay suggests for your product', 'Full category path', 'Category id ready to use in your listing'],
    source: 'eBay Taxonomy API',
  },
  {
    t: 'Item specifics finder',
    points: ['Every aspect a category supports', 'Required and recommended aspects marked', 'Allowed values for each aspect'],
    source: 'eBay Taxonomy API',
  },
  {
    t: 'Title builder',
    points: ['Words ranked by how often top listings use them', 'Click to add words to your title', 'Live 80 character counter'],
    source: 'eBay Browse API',
  },
  {
    t: 'Connected eBay account',
    points: ['Sign in with eBay, never share your password', 'See which eBay account is connected', 'Disconnect at any time from Settings'],
    source: 'eBay OAuth and Identity API',
  },
]

export default function FeaturesPage() {
  return (
    <section className="section">
      <div className="container" style={{ display: 'grid', gap: 40 }}>
        <div style={{ display: 'grid', gap: 12, maxWidth: 680 }}>
          <span className="eyebrow">Features</span>
          <h1 style={{ fontSize: 44 }}>Research tools built on live eBay data</h1>
        </div>
        <div className="grid-2">
          {FEATURES.map(f => (
            <div key={f.t} className="card" style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: 21 }}>{f.t}</h2>
                <span className="chip">{f.source}</span>
              </div>
              <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 6, color: 'var(--ink-2)' }}>
                {f.points.map(p => <li key={p}>{p}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <div><Link href="/register" className="btn btn-primary">Start free</Link></div>
      </div>
    </section>
  )
}
