import Link from 'next/link'
import { Logo } from './Logo'
import { SITE } from '@/lib/site'

const COLS = [
  { t: 'Product', l: [['Features', '/features'], ['Pricing', '/pricing'], ['Dashboard', '/dashboard']] },
  { t: 'Company', l: [['About', '/about'], ['Contact', '/contact']] },
  { t: 'Legal', l: [['Privacy Policy', '/privacy'], ['Terms of Service', '/terms'], ['eBay data & deletion', '/ebay-data']] },
] as const

export function SiteFooter() {
  return (
    <footer style={{ background: '#0B1220', color: '#CBD5E1', padding: '64px 0 32px' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(220px, 1.4fr) repeat(3, minmax(0, 1fr))', gap: 32 }} className="sx-foot">
          <style>{`@media (max-width: 760px) { .sx-foot { grid-template-columns: 1fr 1fr !important; } }`}</style>
          <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
            <Logo light />
            <p style={{ fontSize: 14.5, color: '#94A3B8', maxWidth: 300 }}>{SITE.tagline}</p>
            <a href={`mailto:${SITE.supportEmail}`} style={{ fontSize: 14, color: '#E2E8F0' }}>{SITE.supportEmail}</a>
          </div>
          {COLS.map(c => (
            <div key={c.t} style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
              <span style={{ fontSize: 12.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#64748B' }}>{c.t}</span>
              {c.l.map(([l, h]) => <Link key={h} href={h} style={{ textDecoration: 'none', color: '#CBD5E1', fontSize: 14.5 }}>{l}</Link>)}
            </div>
          ))}
        </div>
        <div style={{ borderTop: '1px solid #1E293B', marginTop: 40, paddingTop: 22, display: 'grid', gap: 8 }}>
          <p style={{ fontSize: 12.5, color: '#64748B', lineHeight: 1.6 }}>{SITE.ebayNotice}</p>
          <p style={{ fontSize: 12.5, color: '#64748B' }}>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
