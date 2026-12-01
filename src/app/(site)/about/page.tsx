import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE } from '@/lib/site'

export const metadata: Metadata = { title: 'About', description: `About ${SITE.name}, research tools for eBay sellers.` }

export default function AboutPage() {
  return (
    <section className="section">
      <div className="container legal" style={{ maxWidth: 760 }}>
        <span className="eyebrow">About</span>
        <h1 style={{ marginTop: 10 }}>Research tools for people who sell on eBay</h1>
        <p style={{ marginTop: 18 }}>{SITE.name} is built by a small team that has spent years building research tools for online marketplace sellers. We started {SITE.name} because eBay sellers deserve the same clear, data led research that sellers on other marketplaces rely on.</p>
        <h2>What we do</h2>
        <p>We read public marketplace data through the official eBay APIs and turn it into answers: how crowded a search is, what buyers pay, which category fits and which item specifics matter. Sellers who connect their eBay account do so through eBay sign in, and can disconnect whenever they like.</p>
        <h2>What we do not do</h2>
        <ul>
          <li>We never ask for your eBay password.</li>
          <li>We never sell your data.</li>
          <li>We never scrape eBay pages. All marketplace data comes from the official eBay APIs.</li>
        </ul>
        <h2>Contact</h2>
        <p>Questions, ideas or partnership requests: <a href={`mailto:${SITE.supportEmail}`} style={{ color: 'var(--brand)' }}>{SITE.supportEmail}</a> or the <Link href="/contact" style={{ color: 'var(--brand)' }}>contact form</Link>.</p>
      </div>
    </section>
  )
}
