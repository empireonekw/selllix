import { NextResponse, type NextRequest } from 'next/server'
import { itemAspects } from '@/lib/ebay'
import { cached, runResearch } from '@/lib/research'

/** Item specifics finder: every aspect a category supports, required first. */
export async function GET(req: NextRequest) {
  const id = (req.nextUrl.searchParams.get('categoryId') || '').trim()
  if (!/^\d{1,12}$/.test(id)) return NextResponse.json({ error: 'Enter a numeric category id.' }, { status: 400 })
  return runResearch('aspects', id, async () => {
    const list = await cached(`tax:asp:${id}`, 86_400_000, () => itemAspects(id))
    const aspects = list.map(a => ({
      name: a.localizedAspectName,
      required: !!a.aspectConstraint?.aspectRequired,
      usage: a.aspectConstraint?.aspectUsage ?? null,
      mode: a.aspectConstraint?.aspectMode ?? null,
      multi: a.aspectConstraint?.itemToAspectCardinality === 'MULTI',
      values: (a.aspectValues ?? []).slice(0, 60).map(v => v.localizedValue),
      valueCount: a.aspectValues?.length ?? 0,
    }))
    const rank = (x: { required: boolean; usage: string | null }) => x.required ? 0 : x.usage === 'RECOMMENDED' ? 1 : 2
    aspects.sort((a, b) => rank(a) - rank(b))
    return { categoryId: id, aspects }
  })
}
