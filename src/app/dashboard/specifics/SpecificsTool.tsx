'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Empty, ErrorBox, SearchBar, ToolHeader, useResearch } from '@/components/dashboard/kit'

interface Aspect { name: string; required: boolean; usage: string | null; mode: string | null; multi: boolean; values: string[]; valueCount: number }
interface AspectData { categoryId: string; aspects: Aspect[] }

export function SpecificsTool() {
  const initial = useSearchParams().get('categoryId') || ''
  const { data, error, loading, usage, run } = useResearch<AspectData>()
  const [open, setOpen] = useState<string | null>(null)
  return (
    <>
      <ToolHeader title="Item specifics" usage={usage} />
      <SearchBar placeholder="Category id, for example 57988" defaultValue={initial} button="Get specifics" loading={loading} onSearch={id => run(`/api/research/aspects?categoryId=${encodeURIComponent(id)}`)} />
      {error && <ErrorBox message={error} />}
      {!data && !error && !loading && <Empty text="Enter a category id. Find one with the Category finder." />}
      {!data && !loading && <p className="muted" style={{ fontSize: 14 }}><Link href="/dashboard/categories" style={{ color: 'var(--brand)' }}>Open Category finder</Link></p>}
      {data && (data.aspects.length ? (
        <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
          <table className="table" style={{ minWidth: 620 }}>
            <thead><tr><th>Item specific</th><th>Status</th><th>Values</th></tr></thead>
            <tbody>
              {data.aspects.map(a => (
                <tr key={a.name}>
                  <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{a.name}{a.multi && <div className="muted" style={{ fontSize: 12, fontWeight: 400 }}>Several values allowed</div>}</td>
                  <td>
                    {a.required ? <span className="chip" style={{ background: '#FEF3F2', color: 'var(--danger)' }}>Required</span>
                      : a.usage === 'RECOMMENDED' ? <span className="chip" style={{ background: 'var(--brand-soft)', color: 'var(--brand-dark)' }}>Recommended</span>
                        : <span className="chip">Optional</span>}
                  </td>
                  <td style={{ fontSize: 13.5 }}>
                    {a.valueCount === 0 ? <span className="muted">Free text</span> : (
                      <>
                        {(open === a.name ? a.values : a.values.slice(0, 8)).join(', ')}
                        {a.values.length > 8 && <button onClick={() => setOpen(open === a.name ? null : a.name)} style={{ marginLeft: 6, border: 0, background: 'none', color: 'var(--brand)', cursor: 'pointer', fontWeight: 600, padding: 0 }}>{open === a.name ? 'Less' : `+${a.valueCount - 8} more`}</button>}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <Empty text="This category has no item specifics, or the id is not a leaf category." />)}
    </>
  )
}
