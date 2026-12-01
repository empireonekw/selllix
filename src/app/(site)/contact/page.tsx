import type { Metadata } from 'next'
import { SITE } from '@/lib/site'
import { ContactForm } from './ContactForm'

export const metadata: Metadata = { title: 'Contact', description: `Contact the ${SITE.name} team.` }

export default function ContactPage() {
  return (
    <section className="section">
      <div className="container grid-2" style={{ gap: 48, alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: 14 }}>
          <span className="eyebrow">Contact</span>
          <h1 style={{ fontSize: 42 }}>Get in touch</h1>
          <p className="muted">We reply within one business day.</p>
          <div className="card" style={{ display: 'grid', gap: 6, marginTop: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>Email</span>
            <a href={`mailto:${SITE.supportEmail}`} style={{ fontWeight: 600, color: 'var(--brand)' }}>{SITE.supportEmail}</a>
          </div>
        </div>
        <ContactForm />
      </div>
    </section>
  )
}
