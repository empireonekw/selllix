import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE } from '@/lib/site'

export const metadata: Metadata = { title: 'Terms of Service', description: `The terms for using ${SITE.name}.` }

export default function TermsPage() {
  return (
    <section className="section">
      <article className="container legal" style={{ maxWidth: 820 }}>
        <h1>Terms of Service</h1>
        <p className="muted">Last updated: {SITE.legalUpdated}</p>

        <p style={{ marginTop: 20 }}>These terms govern your use of {SITE.name} ({SITE.domain}). By creating an account or using the service you agree to them.</p>

        <h2>1. The service</h2>
        <p>{SITE.name} provides research and listing tools for eBay sellers using data from the official eBay APIs. {SITE.ebayNotice}</p>

        <h2>2. Your account</h2>
        <ul>
          <li>You must be at least 18 and give accurate details.</li>
          <li>You are responsible for keeping your password safe and for activity on your account.</li>
          <li>One person per account. Do not share access.</li>
        </ul>

        <h2>3. Connecting eBay</h2>
        <p>Connecting your eBay account is optional. You authorise {SITE.name} through eBay sign in and can revoke access at any time from Settings or from your eBay account. You remain responsible for your eBay listings and for following eBay policies, including the eBay User Agreement.</p>

        <h2>4. Acceptable use</h2>
        <ul>
          <li>No scraping, reselling or bulk export of data from {SITE.name}.</li>
          <li>No attempts to break, overload or bypass limits or security.</li>
          <li>No use that breaks the law or eBay policies.</li>
        </ul>

        <h2>5. Plans and payments</h2>
        <p>Paid plans renew each billing period until cancelled. You can cancel at any time and keep access until the end of the paid period. Prices are shown on the <Link href="/pricing" style={{ color: 'var(--brand)' }}>pricing page</Link> and may change with notice.</p>

        <h2>6. Data accuracy</h2>
        <p>Marketplace data comes from eBay and changes constantly. Research results are provided to help your decisions and are not a guarantee of sales or prices.</p>

        <h2>7. Intellectual property</h2>
        <p>{SITE.name} and its software are ours. eBay data remains subject to eBay terms. You keep ownership of the content you create.</p>

        <h2>8. Termination</h2>
        <p>You can delete your account at any time. We may suspend accounts that break these terms. When an account is deleted we remove its data as described in our <Link href="/privacy" style={{ color: 'var(--brand)' }}>Privacy Policy</Link>.</p>

        <h2>9. Disclaimers and liability</h2>
        <p>The service is provided as is. To the extent the law allows, {SITE.name} is not liable for indirect or consequential losses, and our total liability is limited to the amount you paid us in the 12 months before the claim.</p>

        <h2>10. Changes</h2>
        <p>We may update these terms. We will change the date above and notify signed in users of important changes.</p>

        <h2>11. Contact</h2>
        <p><a href={`mailto:${SITE.supportEmail}`} style={{ color: 'var(--brand)' }}>{SITE.supportEmail}</a></p>
      </article>
    </section>
  )
}
