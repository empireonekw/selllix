import { NextResponse, type NextRequest } from 'next/server'
import { searchItems } from '@/lib/ebay'
import { cached, cleanQuery, priceStats, runResearch } from '@/lib/research'

const SORTS = new Set(['', 'price', '-price', 'newlyListed'])
const CONDITIONS: Record<string, string> = { new: '1000', used: '3000', refurbished: '2000|2500' }
const FORMATS: Record<string, string> = { fixed: 'FIXED_PRICE', auction: 'AUCTION' }

/** Product research: the active listings for a product with filters. */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams
  const q = cleanQuery(sp.get('q'))
  if (q.length < 2) return NextResponse.json({ error: 'Type a product of 2 or more characters.' }, { status: 400 })
  const sort = SORTS.has(sp.get('sort') || '') ? sp.get('sort') || '' : ''
  const condition = CONDITIONS[sp.get('condition') || ''] || ''
  const format = FORMATS[sp.get('format') || ''] || ''
  const filter: string[] = []
  if (condition) filter.push(`conditionIds:{${condition}}`)
  if (format) filter.push(`buyingOptions:{${format}}`)
  return runResearch('products', q, async () => {
    const r = await cached(`browse:pr:${q.toLowerCase()}:${sort}:${condition}:${format}`, 3_600_000, () => searchItems(q, { limit: 60, sort: sort || undefined, filter }))
    const items = r.itemSummaries ?? []
    return {
      query: q,
      total: r.total ?? 0,
      price: priceStats(items),
      items: items.map(i => ({
        id: i.itemId,
        title: i.title,
        price: i.price ?? null,
        bid: i.currentBidPrice ?? null,
        condition: i.condition ?? null,
        formats: i.buyingOptions ?? [],
        image: i.thumbnailImages?.[0]?.imageUrl || i.image?.imageUrl || null,
        url: i.itemWebUrl ?? null,
        seller: i.seller?.username ?? null,
        feedback: i.seller?.feedbackPercentage ?? null,
        feedbackScore: i.seller?.feedbackScore ?? null,
        shipping: i.shippingOptions?.[0]?.shippingCost ?? null,
        country: i.itemLocation?.country ?? null,
        topRated: !!i.topRatedBuyingExperience,
      })),
    }
  })
}
