import Link from 'next/link'
import { requireUser } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { SearchLog } from '@/lib/models'
import { usageToday } from '@/lib/research'
import { getConnection } from '@/lib/ebay-user'

const TOOL_LINK: Record<string, [string, string]> = {
  keyword: ['Keyword research', '/dashboard/keywords'],
  products: ['Product research', '/dashboard/products'],
  category: ['Category finder', '/dashboard/categories'],
  aspects: ['Item specifics', '/dashboard/specifics'],
}

const TOOLS = [
  ['Keyword research', '/dashboard/keywords', 'Competition, prices and title words for any search'],
  ['Product research', '/dashboard/products', 'Active listings with price, shipping and seller'],
  ['Category finder', '/dashboard/categories', 'The right eBay category and its path'],
  ['Item specifics', '/dashboard/specifics', 'Required and recommended aspects for a category'],
  ['Title builder', '/dashboard/title', 'An 80 character title from top listing words'],
] as const

export default async function DashboardHome() {
  const user = await requireUser('/dashboard')
  await connectDB()
  const [usage, ebay, recent] = await Promise.all([
    usageToday(user),
    getConnection(user.id),
    SearchLog.find({ userId: user.id }).sort({ createdAt: -1 }).limit(8).lean(),
  ])

  return (
    <>
      <h1 style={{ fontSize: 26 }}>Welcome{user.name ? `, ${user.name.split(' ')[0]}` : ''}</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
        <div className="card" style={{ display: 'grid', gap: 8 }}>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--muted)' }}>Searches today</span>
          <span style={{ fontSize: 26, fontWeight: 700 }}>{usage.used} <span className="muted" style={{ fontSize: 16, fontWeight: 500 }}>/ {usage.limit}</span></span>
          <div style={{ height: 8, borderRadius: 6, background: 'var(--soft)' }}><div style={{ height: '100%', borderRadius: 6, width: `${Math.min(100, (usage.used / usage.limit) * 100)}%`, background: 'var(--brand)' }} /></div>
        </div>
        <div className="card" style={{ display: 'grid', gap: 8 }}>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--muted)' }}>eBay account</span>
          {ebay ? <span style={{ fontSize: 18, fontWeight: 700 }}>{ebay.ebayUsername || 'Connected'}</span> : <span style={{ fontSize: 18, fontWeight: 700 }} className="muted">Not connected</span>}
          <Link href="/dashboard/settings" style={{ color: 'var(--brand)', fontWeight: 600, fontSize: 14 }}>{ebay ? 'Manage' : 'Connect eBay'}</Link>
        </div>
        <div className="card" style={{ display: 'grid', gap: 8 }}>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--muted)' }}>Plan</span>
          <span style={{ fontSize: 18, fontWeight: 700, textTransform: 'capitalize' }}>{user.plan}</span>
          <Link href="/pricing" style={{ color: 'var(--brand)', fontWeight: 600, fontSize: 14 }}>See plans</Link>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
        {TOOLS.map(([t, h, d]) => (
          <Link key={h} href={h} className="card" style={{ textDecoration: 'none', display: 'grid', gap: 6, padding: 18 }}>
            <strong>{t}</strong>
            <span className="muted" style={{ fontSize: 14 }}>{d}</span>
          </Link>
        ))}
      </div>

      <div className="card" style={{ display: 'grid', gap: 12 }}>
        <h2 style={{ fontSize: 17 }}>Recent searches</h2>
        {recent.length ? (
          <table className="table">
            <tbody>
              {recent.map(r => {
                const [label, href] = TOOL_LINK[r.tool] ?? [r.tool, '/dashboard']
                return (
                  <tr key={String(r._id)}>
                    <td style={{ fontWeight: 500 }}>{r.query}</td>
                    <td><Link href={href} className="chip" style={{ textDecoration: 'none' }}>{label}</Link></td>
                    <td className="muted" style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{new Date(r.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })} UTC</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : <p className="muted">—</p>}
      </div>
    </>
  )
}
