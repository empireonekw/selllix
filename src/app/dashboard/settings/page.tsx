import { requireUser } from '@/lib/auth'
import { getConnection } from '@/lib/ebay-user'
import { ebayConfig, ebayConfigured } from '@/lib/ebay'
import { SettingsActions } from './SettingsActions'

const NOTICE: Record<string, [string, boolean]> = {
  connected: ['Your eBay account is connected.', true],
  expired: ['The eBay sign in expired. Please try again.', false],
  failed: ['eBay did not accept the connection. Please try again.', false],
  unavailable: ['eBay connection is not available yet.', false],
}

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ ebay?: string }> }) {
  const user = await requireUser('/dashboard/settings')
  const { ebay: status } = await searchParams
  const conn = await getConnection(user.id)
  const notice = status ? NOTICE[status] : undefined
  const canConnect = ebayConfigured() && !!ebayConfig().ruName

  return (
    <>
      <h1 style={{ fontSize: 26 }}>Settings</h1>
      {notice && (
        <div className="card" role="status" style={{ padding: 14, borderColor: notice[1] ? 'var(--brand)' : '#FDA29B', background: notice[1] ? 'var(--brand-soft)' : '#FEF3F2', color: notice[1] ? 'var(--brand-dark)' : 'var(--danger)', fontWeight: 500 }}>{notice[0]}</div>
      )}

      <section className="card" style={{ display: 'grid', gap: 14 }}>
        <h2 style={{ fontSize: 18 }}>Account</h2>
        <dl style={{ display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: '8px 20px', margin: 0, fontSize: 15 }}>
          <dt className="muted">Name</dt><dd style={{ margin: 0 }}>{user.name || '—'}</dd>
          <dt className="muted">Email</dt><dd style={{ margin: 0 }}>{user.email}</dd>
          <dt className="muted">Plan</dt><dd style={{ margin: 0, textTransform: 'capitalize' }}>{user.plan}</dd>
        </dl>
      </section>

      <section className="card" style={{ display: 'grid', gap: 14 }}>
        <h2 style={{ fontSize: 18 }}>eBay account</h2>
        {conn ? (
          <p>Connected as <strong>{conn.ebayUsername || conn.ebayUserId || 'eBay user'}</strong></p>
        ) : (
          <p className="muted">Not connected. You sign in on eBay, so we never see your eBay password.</p>
        )}
        <SettingsActions connected={!!conn} canConnect={canConnect} />
      </section>
    </>
  )
}
