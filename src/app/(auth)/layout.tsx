import Link from 'next/link'
import { Logo } from '@/components/Logo'
import { SITE } from '@/lib/site'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100dvh', display: 'grid', gridTemplateRows: 'auto 1fr auto', background: 'var(--soft)' }}>
      <header className="container" style={{ height: 72, display: 'flex', alignItems: 'center' }}><Logo /></header>
      <main style={{ display: 'grid', placeItems: 'center', padding: '24px 16px 48px' }}>{children}</main>
      <footer className="container" style={{ padding: '20px 24px', display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 13.5 }}>
        <Link href="/privacy" className="muted">Privacy</Link>
        <Link href="/terms" className="muted">Terms</Link>
        <Link href="/ebay-data" className="muted">eBay data</Link>
        <span className="muted">© {new Date().getFullYear()} {SITE.name}</span>
      </footer>
    </div>
  )
}
