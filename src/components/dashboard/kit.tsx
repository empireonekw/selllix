'use client'
import { useCallback, useState } from 'react'

export interface Usage { used: number; limit: number; left: number }

/** Calls a research endpoint and keeps result, error and usage together. */
export function useResearch<T>() {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [usage, setUsage] = useState<Usage | null>(null)
  const run = useCallback(async (url: string) => {
    setLoading(true)
    setError('')
    const res = await fetch(url, { cache: 'no-store' }).catch(() => null)
    const j = await res?.json().catch(() => null)
    if (j?.usage) setUsage(j.usage)
    if (res?.ok && j?.data) setData(j.data as T)
    else { setData(null); setError(j?.error || 'Could not reach the server. Please try again.') }
    setLoading(false)
  }, [])
  return { data, error, loading, usage, run }
}

export function ToolHeader({ title, usage }: { title: string; usage?: Usage | null }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <h1 style={{ fontSize: 26 }}>{title}</h1>
      {usage && <span className="chip" title="Searches used today (resets at midnight UTC)">{usage.used} / {usage.limit} today</span>}
    </div>
  )
}

export function SearchBar({ placeholder, onSearch, loading, defaultValue = '', button = 'Search', children }: { placeholder: string; onSearch: (q: string) => void; loading: boolean; defaultValue?: string; button?: string; children?: React.ReactNode }) {
  const [q, setQ] = useState(defaultValue)
  return (
    <form className="card" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', padding: 16 }} onSubmit={e => { e.preventDefault(); if (q.trim()) onSearch(q.trim()) }}>
      <input className="input" style={{ flex: '1 1 240px' }} value={q} onChange={e => setQ(e.target.value)} placeholder={placeholder} maxLength={120} aria-label={placeholder} />
      {children}
      <button className="btn btn-primary" style={{ height: 44 }} disabled={loading || !q.trim()}>{loading ? 'Searching' : button}</button>
    </form>
  )
}

export function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="card" style={{ padding: 18, display: 'grid', gap: 6 }} title={hint}>
      <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--muted)' }}>{label}</span>
      <span style={{ fontSize: 24, fontWeight: 700 }}>{value}</span>
    </div>
  )
}

export function Bars({ rows, total }: { rows: { label: string; count: number }[]; total: number }) {
  if (!rows.length) return <p className="muted">—</p>
  const max = Math.max(...rows.map(r => r.count))
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      {rows.map(r => (
        <div key={r.label} style={{ display: 'grid', gap: 4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, gap: 10 }}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.label}</span>
            <span className="muted">{total ? Math.round((r.count / total) * 100) : 0}%</span>
          </div>
          <div style={{ height: 8, borderRadius: 6, background: 'var(--soft)' }}>
            <div style={{ height: '100%', width: `${(r.count / max) * 100}%`, borderRadius: 6, background: 'var(--brand)' }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export function ErrorBox({ message }: { message: string }) {
  return <div className="card" role="alert" style={{ borderColor: '#FDA29B', background: '#FEF3F2', color: 'var(--danger)', padding: 16 }}>{message}</div>
}

export function Empty({ text }: { text: string }) {
  return <div className="card" style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>{text}</div>
}

export function money(value: number | string | null | undefined, currency: string | null | undefined) {
  const n = typeof value === 'string' ? Number(value) : value
  if (n == null || !Number.isFinite(n) || !currency) return '—'
  try { return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: n >= 100 ? 0 : 2 }).format(n) } catch { return `${n.toFixed(2)} ${currency}` }
}

export const num = (n: number | null | undefined) => n == null ? '—' : n.toLocaleString('en-US')
export const pct = (n: number | null | undefined) => n == null ? '—' : `${Math.round(n * 100)}%`
