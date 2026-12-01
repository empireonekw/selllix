import { NextResponse, type NextRequest } from 'next/server'
import { categorySuggestions } from '@/lib/ebay'
import { cached, cleanQuery, runResearch } from '@/lib/research'

/** Category finder: eBay's suggested categories with the full path. */
export async function GET(req: NextRequest) {
  const q = cleanQuery(req.nextUrl.searchParams.get('q'))
  if (q.length < 2) return NextResponse.json({ error: 'Type a product of 2 or more characters.' }, { status: 400 })
  return runResearch('category', q, async () => {
    const list = await cached(`tax:sug:${q.toLowerCase()}`, 86_400_000, () => categorySuggestions(q))
    return {
      query: q,
      categories: list.slice(0, 10).map(s => ({
        id: s.category.categoryId,
        name: s.category.categoryName,
        path: [...(s.categoryTreeNodeAncestors ?? [])].sort((a, b) => a.categoryTreeNodeLevel - b.categoryTreeNodeLevel).map(a => a.categoryName).concat(s.category.categoryName),
      })),
    }
  })
}
