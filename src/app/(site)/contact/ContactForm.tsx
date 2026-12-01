'use client'
import { useState } from 'react'

export function ContactForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState('')

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setState('sending')
    const body = Object.fromEntries(new FormData(e.currentTarget))
    const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null)
    if (res?.ok) { setState('sent'); return }
    const j = await res?.json().catch(() => null)
    setError(j?.error || 'Could not send your message. Please email us instead.')
    setState('idle')
  }

  if (state === 'sent') {
    return <div className="card" style={{ display: 'grid', gap: 8 }}><h2 style={{ fontSize: 22 }}>Message sent</h2><p className="muted">Thanks, we will reply by email.</p></div>
  }

  return (
    <form onSubmit={onSubmit} className="card" style={{ display: 'grid', gap: 16 }}>
      <label className="field">Name<input className="input" name="name" required maxLength={120} autoComplete="name" /></label>
      <label className="field">Email<input className="input" name="email" type="email" required maxLength={200} autoComplete="email" /></label>
      <label className="field">Subject<input className="input" name="subject" required maxLength={200} /></label>
      <label className="field">Message<textarea className="input" name="message" required rows={6} maxLength={5000} /></label>
      {error && <p className="error">{error}</p>}
      <button className="btn btn-primary" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Send message'}</button>
    </form>
  )
}
