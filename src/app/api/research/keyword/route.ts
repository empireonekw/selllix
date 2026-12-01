import { NextResponse, type NextRequest } from 'next/server'
import { searchItems } from '@/lib/ebay'
import { cached, cleanQuery, countBy, priceStats, runResearch, topWords } from '@/lib/research'

/** Keyword research: live competition, price range, conditions, formats, categories and title words. */
export async function GET(req: NextRequest) {
  const q = cleanQuery(req.nextUrl.searchParams.get('q'))
  if (q.length < 2) return NextResponse.json({ error: 'Type a keyword of 2 or more characters.' }, { status: 400 })
  return runResearch('keyword', q, async () => {
    const r = await cached(`browse:kw:${q.toLowerCase()}`, 3_600_000, () => searchItems(q, { limit: 200 }))
    const items = r.itemSummaries ?? []
    const freeShip = items.filter(i => i.shippingOptions?.some(s => s.shippingCostType === 'FIXED' && Number(s.shippingCost?.value) === 0)).length
    return {
      query: q,
      total: r.total ?? 0,
      sample: items.length,
      price: priceStats(items),
      conditions: countBy(items, i => i.condition).slice(0, 8),
      formats: countBy(items, i => i.buyingOptions?.filter(b => b === 'FIXED_PRICE' || b === 'AUCTION' || b === 'BEST_OFFER')),
      categories: countBy(items, i => i.categories?.[0]?.categoryName).slice(0, 8),
      freeShippingShare: items.length ? freeShip / items.length : null,
      topRatedShare: items.length ? items.filter(i => i.topRatedBuyingExperience).length / items.length : null,
      words: topWords(items, q.toLowerCase().split(' '), 30),
    }
  })
}
