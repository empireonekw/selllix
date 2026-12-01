'use client'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter()
  const params = useSearchParams()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const isReg = mode === 'register'

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const body = Object.fromEntries(new FormData(e.currentTarget))
    const res = await fetch(`/api/auth/${mode}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null)
    const j = await res?.json().catch(() => null)
    if (res?.ok) {
      const next = params.get('next')
      router.replace(next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard')
      router.refresh()
      return
    }
    setError(j?.error || 'Something went wrong. Please try again.')
    setBusy(false)
  }

  return (
    <form onSubmit={onSubmit} className="card" style={{ width: '100%', maxWidth: 420, display: 'grid', gap: 16, padding: 32 }}>
      <h1 style={{ fontSize: 26 }}>{isReg ? 'Create your account' : 'Log in'}</h1>
      {isReg && <label className="field">Name<input className="input" name="name" required maxLength={80} autoComplete="name" /></label>}
      <label className="field">Email<input className="input" name="email" type="email" required maxLength={200} autoComplete="email" /></label>
      <label className="field">Password<input className="input" name="password" type="password" required minLength={isReg ? 8 : 1} maxLength={200} autoComplete={isReg ? 'new-password' : 'current-password'} /></label>
      {isReg && (
        <label style={{ display: 'flex', gap: 10, fontSize: 14, color: 'var(--ink-2)', alignItems: 'flex-start' }}>
          <input type="checkbox" name="terms" value="yes" required style={{ marginTop: 4 }} />
          <span>I agree to the <Link href="/terms" target="_blank" style={{ color: 'var(--brand)' }}>Terms</Link> and <Link href="/privacy" target="_blank" style={{ color: 'var(--brand)' }}>Privacy Policy</Link></span>
        </label>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Please wait' : isReg ? 'Create account' : 'Log in'}</button>
      <p className="muted" style={{ fontSize: 14, textAlign: 'center' }}>
        {isReg
          ? <>Have an account? <Link href="/login" style={{ color: 'var(--brand)', fontWeight: 600 }}>Log in</Link></>
          : <>New here? <Link href="/register" style={{ color: 'var(--brand)', fontWeight: 600 }}>Create an account</Link></>}
      </p>
    </form>
  )
}
