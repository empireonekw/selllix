import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE } from '@/lib/site'

export const metadata: Metadata = { title: 'eBay data and account deletion', description: `How ${SITE.name} uses eBay data and handles eBay account deletion requests.` }

export default function EbayDataPage() {
  return (
    <section className="section">
      <article className="container legal" style={{ maxWidth: 820 }}>
        <h1>eBay data and account deletion</h1>
        <p className="muted">Last updated: {SITE.legalUpdated}</p>

        <h2>Where our data comes from</h2>
        <p>{SITE.name} uses only the official eBay APIs. We do not scrape eBay pages.</p>
        <div style={{ overflowX: 'auto' }}>
          <table className="table" style={{ marginTop: 10 }}>
            <thead><tr><th>eBay API</th><th>Used for</th></tr></thead>
            <tbody>
              <tr><td>Browse API</td><td>Keyword research, product research and title builder (active listings, prices, conditions)</td></tr>
              <tr><td>Taxonomy API</td><td>Category finder and item specifics finder</td></tr>
              <tr><td>OAuth (authorization code grant)</td><td>Connecting your eBay seller account with your permission</td></tr>
              <tr><td>Commerce Identity API</td><td>Showing which eBay account is connected</td></tr>
              <tr><td>Notification API</td><td>Verifying Marketplace Account Deletion notifications</td></tr>
            </tbody>
          </table>
        </div>

        <h2>What we store</h2>
        <ul>
          <li>For a connected account: your eBay user id, eBay username and encrypted OAuth tokens.</li>
          <li>Search results are cached for a short time and refreshed from eBay.</li>
          <li>We do not store eBay buyer details.</li>
        </ul>

        <h2>Disconnecting</h2>
        <p>Go to Settings in the dashboard and choose Disconnect eBay. Your tokens are deleted at once. You can also revoke access from your eBay account under Account settings, Permissions.</p>

        <h2>Marketplace Account Deletion</h2>
        <p>{SITE.name} is subscribed to eBay Marketplace Account Deletion notifications. When eBay tells us a user has closed or asked to delete their eBay account:</p>
        <ul>
          <li>We confirm the notification really came from eBay by checking its signature.</li>
          <li>We delete every record linked to that eBay user id or username, including tokens.</li>
          <li>We keep only a minimal log that the request was received and completed.</li>
        </ul>

        <h2>Deleting your {SITE.name} account</h2>
        <p>Delete your account from Settings in the dashboard. All your data, including any eBay connection, is removed. You can also email <a href={`mailto:${SITE.supportEmail}`} style={{ color: 'var(--brand)' }}>{SITE.supportEmail}</a>.</p>

        <p style={{ marginTop: 28 }}>See also our <Link href="/privacy" style={{ color: 'var(--brand)' }}>Privacy Policy</Link> and <Link href="/terms" style={{ color: 'var(--brand)' }}>Terms of Service</Link>.</p>
        <p className="muted" style={{ marginTop: 20, fontSize: 14 }}>{SITE.ebayNotice}</p>
      </article>
    </section>
  )
}
