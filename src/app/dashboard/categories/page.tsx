'use client'
import Link from 'next/link'
import { Empty, ErrorBox, SearchBar, ToolHeader, useResearch } from '@/components/dashboard/kit'

interface CategoryData { query: string; categories: { id: string; name: string; path: string[] }[] }

export default function CategoriesPage() {
  const { data, error, loading, usage, run } = useResearch<CategoryData>()
  return (
    <>
      <ToolHeader title="Category finder" usage={usage} />
      <SearchBar placeholder="Product, for example leather wallet" loading={loading} onSearch={q => run(`/api/research/category?q=${encodeURIComponent(q)}`)} />
      {error && <ErrorBox message={error} />}
      {!data && !error && !loading && <Empty text="Search a product to find its eBay category." />}
      {data && (data.categories.length ? (
        <div style={{ display: 'grid', gap: 12 }}>
          {data.categories.map((c, i) => (
            <div key={c.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap', padding: 18 }}>
              <div style={{ display: 'grid', gap: 4, minWidth: 0 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {i === 0 && <span className="chip" style={{ background: 'var(--brand-soft)', color: 'var(--brand-dark)' }}>Best match</span>}
                  <strong>{c.name}</strong>
                </div>
                <span className="muted" style={{ fontSize: 14 }}>{c.path.join(' › ')}</span>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <span className="chip" title="Category id">#{c.id}</span>
                <Link href={`/dashboard/specifics?categoryId=${c.id}`} className="btn btn-ghost" style={{ height: 38 }}>Item specifics</Link>
              </div>
            </div>
          ))}
        </div>
      ) : <Empty text="eBay suggested no category for this search." />)}
    </>
  )
}
