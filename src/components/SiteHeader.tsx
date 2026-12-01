'use client'
import Link from 'next/link'
import { useState } from 'react'
import { Logo } from './Logo'

const LINKS = [
  ['Features', '/features'],
  ['Pricing', '/pricing'],
  ['About', '/about'],
  ['Contact', '/contact'],
] as const

export function SiteHeader({ signedIn = false }: { signedIn?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(10px)', borderBottom: '1px solid var(--line)' }}>
      <style>{`
        .sx-nav { display: flex; gap: 28px; }
        .sx-nav a { text-decoration: none; color: var(--ink-2); font-weight: 500; font-size: 15px; }
        .sx-nav a:hover { color: var(--ink); }
        .sx-burger { display: none; }
        @media (max-width: 820px) { .sx-nav, .sx-cta-desktop { display: none !important; } .sx-burger { display: inline-flex; } }
      `}</style>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 68 }}>
        <Logo />
        <nav className="sx-nav" aria-label="Main">
          {LINKS.map(([l, h]) => <Link key={h} href={h}>{l}</Link>)}
        </nav>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {signedIn
            ? <Link href="/dashboard" className="btn btn-primary" style={{ height: 40 }}>Dashboard</Link>
            : <>
                <Link href="/login" className="btn btn-ghost sx-cta-desktop" style={{ height: 40 }}>Log in</Link>
                <Link href="/register" className="btn btn-primary" style={{ height: 40 }}>Start free</Link>
              </>}
          <button className="btn btn-ghost sx-burger" style={{ height: 40, width: 40, padding: 0 }} aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(o => !o)}>☰</button>
        </div>
      </div>
      {open && (
        <nav aria-label="Mobile" style={{ borderTop: '1px solid var(--line)', background: '#fff' }}>
          <div className="container" style={{ display: 'grid', padding: '10px 24px 16px' }}>
            {LINKS.map(([l, h]) => <Link key={h} href={h} onClick={() => setOpen(false)} style={{ padding: '10px 0', textDecoration: 'none', fontWeight: 500 }}>{l}</Link>)}
            {!signedIn && <Link href="/login" onClick={() => setOpen(false)} style={{ padding: '10px 0', textDecoration: 'none', fontWeight: 500 }}>Log in</Link>}
          </div>
        </nav>
      )}
    </header>
  )
}
