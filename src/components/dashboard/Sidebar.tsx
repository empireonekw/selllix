'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Logo } from '@/components/Logo'

const NAV = [
  ['Overview', '/dashboard'],
  ['Keyword research', '/dashboard/keywords'],
  ['Product research', '/dashboard/products'],
  ['Category finder', '/dashboard/categories'],
  ['Item specifics', '/dashboard/specifics'],
  ['Title builder', '/dashboard/title'],
  ['Settings', '/dashboard/settings'],
] as const

export function Sidebar({ name, plan }: { name: string; plan: string }) {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  return (
    <aside className="sx-side">
      <style>{`
        .sx-side { background: #fff; border-right: 1px solid var(--line); padding: 20px 16px; display: flex; flex-direction: column; gap: 22px; position: sticky; top: 0; height: 100dvh; }
        .sx-side-nav { display: grid; gap: 2px; }
        .sx-side-nav a { display: block; padding: 10px 12px; border-radius: 10px; text-decoration: none; color: var(--ink-2); font-weight: 500; font-size: 14.5px; }
        .sx-side-nav a:hover { background: var(--soft); }
        .sx-side-nav a[aria-current="page"] { background: var(--brand-soft); color: var(--brand-dark); font-weight: 600; }
        .sx-side-top { display: flex; justify-content: space-between; align-items: center; }
        .sx-side-burger { display: none; }
        .sx-side-body { display: flex; flex-direction: column; justify-content: space-between; flex: 1; }
        @media (max-width: 860px) {
          .sx-side { position: static; height: auto; border-right: 0; border-bottom: 1px solid var(--line); padding: 12px 16px; gap: 10px; }
          .sx-side-burger { display: inline-flex; }
          .sx-side-body { display: none; }
          .sx-side-body.open { display: grid; gap: 14px; }
        }
      `}</style>
      <div className="sx-side-top">
        <Logo href="/dashboard" />
        <button className="btn btn-ghost sx-side-burger" style={{ height: 38, width: 38, padding: 0 }} aria-label="Menu" aria-expanded={open} onClick={() => setOpen(o => !o)}>☰</button>
      </div>
      <div className={`sx-side-body${open ? ' open' : ''}`}>
        <nav className="sx-side-nav" aria-label="Dashboard">
          {NAV.map(([l, h]) => <Link key={h} href={h} aria-current={path === h ? 'page' : undefined} onClick={() => setOpen(false)}>{l}</Link>)}
        </nav>
        <div style={{ borderTop: '1px solid var(--line)', paddingTop: 14, marginTop: 14, display: 'grid', gap: 4 }}>
          <span style={{ fontWeight: 600, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</span>
          <span className="chip" style={{ justifySelf: 'start', textTransform: 'capitalize' }}>{plan} plan</span>
        </div>
      </div>
    </aside>
  )
}
