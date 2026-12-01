import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE } from '@/lib/site'

export const metadata: Metadata = { title: 'Privacy Policy', description: `How ${SITE.name} collects, uses and protects your information.` }

export default function PrivacyPage() {
  const mail = <a href={`mailto:${SITE.supportEmail}`} style={{ color: 'var(--brand)' }}>{SITE.supportEmail}</a>
  return (
    <section className="section">
      <article className="container legal" style={{ maxWidth: 820 }}>
        <h1>Privacy Policy</h1>
        <p className="muted">Last updated: {SITE.legalUpdated}</p>

        <p style={{ marginTop: 20 }}>This policy explains what information {SITE.name} ({SITE.domain}) collects, why, how long we keep it and the choices you have. It applies to our website, dashboard and any connected eBay account.</p>

        <h2>1. Information we collect</h2>
        <ul>
          <li><strong>Account details:</strong> your name, email address and a hashed password. We never store your password in readable form.</li>
          <li><strong>Connected eBay account:</strong> if you choose to connect, eBay gives us your eBay user id, eBay username and OAuth access and refresh tokens for the permissions you approve. We never see or store your eBay password.</li>
          <li><strong>Research activity:</strong> the keywords and products you search so we can show results and saved searches.</li>
          <li><strong>Contact messages:</strong> what you send through our contact form.</li>
          <li><strong>Technical data:</strong> IP address and browser details, used for security, rate limiting and abuse prevention.</li>
        </ul>

        <h2>2. Information from eBay</h2>
        <p>We access eBay data only through the official eBay APIs. Public marketplace data (such as active listings, prices and categories) is used to produce research results. When you connect your eBay account, we use your tokens only to perform the actions you request in {SITE.name} and only within the permissions you approve on eBay. We do not sell, rent or share eBay data with third parties, and we do not use it for advertising.</p>

        <h2>3. How we use information</h2>
        <ul>
          <li>To provide, maintain and improve the service.</li>
          <li>To sign you in and keep your account secure.</li>
          <li>To answer your support requests.</li>
          <li>To meet legal obligations.</li>
        </ul>

        <h2>4. Sharing</h2>
        <p>We do not sell personal information. We share it only with service providers who host or operate {SITE.name} for us (such as our hosting and database providers) under confidentiality obligations, or when the law requires it.</p>

        <h2>5. Security</h2>
        <p>Connections use HTTPS. Passwords are hashed with bcrypt. eBay access and refresh tokens are encrypted at rest with AES-256-GCM. Access to production systems is limited to the people who run the service.</p>

        <h2>6. Retention</h2>
        <ul>
          <li>Account data is kept while your account is open and deleted when you delete your account.</li>
          <li>eBay tokens are deleted as soon as you disconnect eBay, delete your account, or eBay notifies us that the eBay account was closed or asked to be deleted.</li>
          <li>Cached marketplace research results are refreshed regularly and kept no longer than needed to show them.</li>
          <li>Contact messages are kept for up to 12 months.</li>
        </ul>

        <h2>7. eBay account deletion</h2>
        <p>We are subscribed to eBay Marketplace Account Deletion notifications. When eBay tells us a user has closed or asked to delete their eBay account, we delete every stored record linked to that eBay user, including tokens, within the time eBay requires. Details are on our <Link href="/ebay-data" style={{ color: 'var(--brand)' }}>eBay data and deletion</Link> page.</p>

        <h2>8. Your rights</h2>
        <p>You can access, correct, export or delete your information at any time. Delete your account from Settings in the dashboard, or email {mail} and we will act within 30 days. Depending on where you live (for example under the GDPR or the CCPA) you may have further rights, including the right to object and to complain to a data protection authority.</p>

        <h2>9. Cookies</h2>
        <p>We use one essential cookie to keep you signed in. We do not use advertising or tracking cookies.</p>

        <h2>10. Children</h2>
        <p>{SITE.name} is not meant for people under 18 and we do not knowingly collect their information.</p>

        <h2>11. Changes</h2>
        <p>If we change this policy we will update the date above and, for important changes, notify signed in users.</p>

        <h2>12. Contact</h2>
        <p>Privacy questions: {mail}.</p>
      </article>
    </section>
  )
}
