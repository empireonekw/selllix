'use client'
import { useState } from 'react'
import { Empty, ErrorBox, SearchBar, ToolHeader, useResearch } from '@/components/dashboard/kit'

interface KeywordData { query: string; sample: number; words: { word: string; count: number }[] }

const MAX = 80

export default function TitleBuilderPage() {
  const { data, error, loading, usage, run } = useResearch<KeywordData>()
  const [title, setTitle] = useState('')
  const used = new Set(title.toLowerCase().split(/\s+/).filter(Boolean))
  const add = (w: string) => setTitle(t => (t.trim() ? `${t.trim()} ${w}` : w).slice(0, MAX))
  const left = MAX - title.length

  return (
    <>
      <ToolHeader title="Title builder" usage={usage} />
      <SearchBar placeholder="Main keyword, for example ceramic coffee mug" loading={loading} button="Find words" onSearch={q => { setTitle(q.slice(0, MAX)); run(`/api/research/keyword?q=${encodeURIComponent(q)}`) }} />
      {error && <ErrorBox message={error} />}
      {!data && !error && !loading && <Empty text="Search your main keyword to get the words top listings use." />}
      {data && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="card" style={{ display: 'grid', gap: 12 }}>
            <h2 style={{ fontSize: 17 }}>Your title</h2>
            <textarea className="input" rows={3} value={title} maxLength={MAX} onChange={e => setTitle(e.target.value)} aria-label="Listing title" />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <span style={{ fontWeight: 600, color: left < 0 ? 'var(--danger)' : left <= 10 ? 'var(--brand-dark)' : 'var(--muted)' }}>{title.length} / {MAX}</span>
              <button className="btn btn-ghost" style={{ height: 38 }} disabled={!title} onClick={() => navigator.clipboard?.writeText(title)}>Copy</button>
            </div>
          </div>
          <div className="card" style={{ display: 'grid', gap: 12 }}>
            <h2 style={{ fontSize: 17 }}>Words in top {data.sample} titles</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {data.words.map(w => {
                const on = used.has(w.word)
                return (
                  <button key={w.word} onClick={() => add(w.word)} disabled={on || title.length + w.word.length + 1 > MAX} title={`In ${w.count} of ${data.sample} titles`}
                    className="chip" style={{ border: '1px solid var(--line)', cursor: on ? 'default' : 'pointer', background: on ? 'var(--brand-soft)' : '#fff', color: on ? 'var(--brand-dark)' : 'var(--ink-2)', fontFamily: 'inherit' }}>
                    {on ? '✓ ' : '+ '}{w.word} <span className="muted" style={{ marginLeft: 6, fontWeight: 500 }}>{w.count}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
