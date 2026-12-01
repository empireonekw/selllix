'use client'
import { useState } from 'react'
import { Empty, ErrorBox, SearchBar, Stat, ToolHeader, money, num, useResearch } from '@/components/dashboard/kit'

interface Money { value: string; currency: string }
interface Row { id: string; title: string; price: Money | null; bid: Money | null; condition: string | null; formats: string[]; image: string | null; url: string | null; seller: string | null; feedback: string | null; feedbackScore: number | null; shipping: Money | null; country: string | null; topRated: boolean }
interface ProductData { query: string; total: number; price: { currency: string | null; min: number | null; median: number | null; max: number | null; count: number }; items: Row[] }

export default function ProductsPage() {
  const { data, error, loading, usage, run } = useResearch<ProductData>()
  const [sort, setSort] = useState('')
  const [condition, setCondition] = useState('')
  const [format, setFormat] = useState('')

  const search = (q: string) => run(`/api/research/products?${new URLSearchParams({ q, sort, condition, format })}`)

  return (
    <>
      <ToolHeader title="Product research" usage={usage} />
      <SearchBar placeholder="Product, for example nintendo switch oled" loading={loading} onSearch={search}>
        <select className="input" style={{ flex: '0 1 150px' }} value={condition} onChange={e => setCondition(e.target.value)} aria-label="Condition">
          <option value="">Any condition</option><option value="new">New</option><option value="used">Used</option><option value="refurbished">Refurbished</option>
        </select>
        <select className="input" style={{ flex: '0 1 150px' }} value={format} onChange={e => setFormat(e.target.value)} aria-label="Format">
          <option value="">Any format</option><option value="fixed">Buy It Now</option><option value="auction">Auction</option>
        </select>
        <select className="input" style={{ flex: '0 1 170px' }} value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort">
          <option value="">Best match</option><option value="price">Lowest price</option><option value="-price">Highest price</option><option value="newlyListed">Newly listed</option>
        </select>
      </SearchBar>
      {error && <ErrorBox message={error} />}
      {!data && !error && !loading && <Empty text="Search a product to compare its active listings." />}
      {data && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 14 }}>
            <Stat label="Active listings" value={num(data.total)} />
            <Stat label="Median price" value={money(data.price.median, data.price.currency)} hint={`Median of the ${data.price.count} listings shown`} />
            <Stat label="Lowest price" value={money(data.price.min, data.price.currency)} />
            <Stat label="Highest price" value={money(data.price.max, data.price.currency)} />
          </div>
          <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
            <table className="table" style={{ minWidth: 760 }}>
              <thead><tr><th style={{ width: 64 }} /><th>Listing</th><th>Price</th><th>Shipping</th><th>Condition</th><th>Seller</th></tr></thead>
              <tbody>
                {data.items.map(r => (
                  <tr key={r.id}>
                    <td>{r.image ? <img src={r.image} alt="" width={52} height={52} loading="lazy" style={{ objectFit: 'cover', borderRadius: 8, display: 'block' }} /> : <span style={{ display: 'block', width: 52, height: 52, borderRadius: 8, background: 'var(--soft)' }} />}</td>
                    <td style={{ maxWidth: 380 }}>
                      {r.url ? <a href={r.url} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 500, textDecoration: 'none' }}>{r.title}</a> : r.title}
                      <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                        {r.formats.includes('AUCTION') && <span className="chip" style={{ height: 22 }}>Auction</span>}
                        {r.formats.includes('BEST_OFFER') && <span className="chip" style={{ height: 22 }}>Best Offer</span>}
                        {r.topRated && <span className="chip" style={{ height: 22, background: 'var(--brand-soft)', color: 'var(--brand-dark)' }}>Top Rated</span>}
                      </div>
                    </td>
                    <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{r.price ? money(r.price.value, r.price.currency) : r.bid ? money(r.bid.value, r.bid.currency) : '—'}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{r.shipping ? (Number(r.shipping.value) === 0 ? 'Free' : money(r.shipping.value, r.shipping.currency)) : '—'}</td>
                    <td>{r.condition ?? '—'}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{r.seller ?? '—'}{r.feedback && <div className="muted" style={{ fontSize: 12.5 }}>{r.feedback}% · {num(r.feedbackScore)}</div>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  )
}
