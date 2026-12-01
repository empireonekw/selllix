import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'eBay connection cancelled', robots: { index: false } }

/** RuName "auth declined" URL. */
export default function EbayDeclinedPage() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 560, display: 'grid', gap: 16, textAlign: 'center', justifyItems: 'center' }}>
        <h1 style={{ fontSize: 34 }}>eBay connection cancelled</h1>
        <p className="muted">Your eBay account was not connected and nothing was shared. You can still use every research tool.</p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link href="/dashboard/settings" className="btn btn-primary">Back to settings</Link>
          <Link href="/dashboard" className="btn btn-ghost">Go to dashboard</Link>
        </div>
      </div>
    </section>
  )
}
