'use client'
import { Bars, Empty, ErrorBox, SearchBar, Stat, ToolHeader, money, num, pct, useResearch } from '@/components/dashboard/kit'

interface KeywordData {
  query: string
  total: number
  sample: number
  price: { currency: string | null; min: number | null; median: number | null; max: number | null; count: number }
  conditions: { label: string; count: number }[]
  formats: { label: string; count: number }[]
  categories: { label: string; count: number }[]
  freeShippingShare: number | null
  topRatedShare: number | null
  words: { word: string; count: number }[]
}

const FORMAT_LABEL: Record<string, string> = { FIXED_PRICE: 'Buy It Now', AUCTION: 'Auction', BEST_OFFER: 'Best Offer' }

export default function KeywordsPage() {
  const { data, error, loading, usage, run } = useResearch<KeywordData>()
  return (
    <>
      <ToolHeader title="Keyword research" usage={usage} />
      <SearchBar placeholder="Keyword, for example vintage denim jacket" loading={loading} onSearch={q => run(`/api/research/keyword?q=${encodeURIComponent(q)}`)} />
      {error && <ErrorBox message={error} />}
      {!data && !error && !loading && <Empty text="Search a keyword to see its eBay market." />}
      {data && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 14 }}>
            <Stat label="Active listings" value={num(data.total)} hint="Live eBay listings matching this search" />
            <Stat label="Median price" value={money(data.price.median, data.price.currency)} hint={`Median of ${data.price.count} listing prices in ${data.price.currency ?? 'the main currency'}`} />
            <Stat label="Price range" value={<span style={{ fontSize: 18 }}>{money(data.price.min, data.price.currency)} to {money(data.price.max, data.price.currency)}</span>} />
            <Stat label="Free shipping" value={pct(data.freeShippingShare)} hint={`Share of the top ${data.sample} listings`} />
            <Stat label="Top rated" value={pct(data.topRatedShare)} hint={`Share of the top ${data.sample} listings with Top Rated Plus`} />
          </div>
          <p className="muted" style={{ fontSize: 13 }}>Breakdowns use the top {data.sample} listings eBay returned for “{data.query}”.</p>
          <div className="grid-3">
            <div className="card" style={{ display: 'grid', gap: 14, alignContent: 'start' }}><h2 style={{ fontSize: 17 }}>Condition</h2><Bars rows={data.conditions} total={data.sample} /></div>
            <div className="card" style={{ display: 'grid', gap: 14, alignContent: 'start' }}><h2 style={{ fontSize: 17 }}>Format</h2><Bars rows={data.formats.map(f => ({ ...f, label: FORMAT_LABEL[f.label] ?? f.label }))} total={data.sample} /></div>
            <div className="card" style={{ display: 'grid', gap: 14, alignContent: 'start' }}><h2 style={{ fontSize: 17 }}>Category</h2><Bars rows={data.categories} total={data.sample} /></div>
          </div>
          <div className="card" style={{ display: 'grid', gap: 14 }}>
            <h2 style={{ fontSize: 17 }}>Words in top titles</h2>
            {data.words.length ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {data.words.map(w => <span key={w.word} className="chip" title={`In ${w.count} of ${data.sample} titles`}>{w.word} <span className="muted" style={{ marginLeft: 6, fontWeight: 500 }}>{w.count}</span></span>)}
              </div>
            ) : <p className="muted">—</p>}
          </div>
        </>
      )}
    </>
  )
}
