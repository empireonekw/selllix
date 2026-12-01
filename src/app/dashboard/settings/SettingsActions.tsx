'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function SettingsActions({ connected, canConnect }: { connected: boolean; canConnect: boolean }) {
  const router = useRouter()
  const [busy, setBusy] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  async function post(url: string, method = 'POST') {
    setBusy(url)
    await fetch(url, { method }).catch(() => null)
    setBusy('')
  }

  return (
    <>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {connected
          ? <button className="btn btn-ghost" disabled={!!busy} onClick={async () => { await post('/api/ebay/disconnect'); router.refresh() }}>{busy ? 'Disconnecting' : 'Disconnect eBay'}</button>
          : <a className="btn btn-primary" href="/api/ebay/connect" aria-disabled={!canConnect} style={canConnect ? undefined : { pointerEvents: 'none', opacity: 0.55 }}>Connect eBay</a>}
      </div>

      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 18, marginTop: 6, display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-ghost" disabled={!!busy} onClick={async () => { await post('/api/auth/logout'); router.replace('/'); router.refresh() }}>Log out</button>
          {!confirmDelete && <button className="btn btn-ghost" style={{ color: 'var(--danger)' }} onClick={() => setConfirmDelete(true)}>Delete account</button>}
        </div>
        {confirmDelete && (
          <div className="card" style={{ borderColor: '#FDA29B', background: '#FEF3F2', display: 'grid', gap: 12 }}>
            <p style={{ color: 'var(--danger)', fontWeight: 600 }}>Delete your account and all its data, including the eBay connection? This cannot be undone.</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn" style={{ background: 'var(--danger)', color: '#fff' }} disabled={!!busy} onClick={async () => { await post('/api/account', 'DELETE'); router.replace('/'); router.refresh() }}>Delete permanently</button>
              <button className="btn btn-ghost" onClick={() => setConfirmDelete(false)}>Cancel</button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
