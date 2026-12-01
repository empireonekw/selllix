import 'server-only'
import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { ApiCache, SearchLog } from '@/lib/models'
import { getSessionUser, type SessionUser } from '@/lib/auth'
import { EbayError, type ItemSummary } from '@/lib/ebay'
import { planFor } from '@/lib/plans'

const startOfUtcDay = () => { const d = new Date(); d.setUTCHours(0, 0, 0, 0); return d }

export async function usageToday(user: SessionUser) {
  await connectDB()
  const used = await SearchLog.countDocuments({ userId: user.id, createdAt: { $gte: startOfUtcDay() } })
  const limit = planFor(user.plan).searches
  return { used, limit, left: Math.max(0, limit - used) }
}

/**
 * Wrap a research call: signed in, within the daily plan limit, and a search is
 * counted only when eBay answered successfully.
 */
export async function runResearch<T>(tool: string, query: string, work: () => Promise<T>): Promise<NextResponse> {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 })
  const usage = await usageToday(user)
  if (usage.left <= 0) return NextResponse.json({ error: `You have used all ${usage.limit} searches for today. Upgrade for more, or come back tomorrow.`, usage }, { status: 429 })
  try {
    const data = await work()
    await SearchLog.create({ userId: user.id, tool, query: query.slice(0, 200) })
    return NextResponse.json({ data, usage: { ...usage, used: usage.used + 1, left: usage.left - 1 } })
  } catch (e) {
    if (e instanceof EbayError) {
      const status = e.status === 429 ? 429 : e.status === 503 ? 503 : 502
      const msg = e.status === 429 ? 'eBay is busy right now. Please try again in a minute.' : e.status === 503 ? 'eBay data is not available yet.' : `eBay error: ${e.message}`
      return NextResponse.json({ error: msg }, { status })
    }
    console.error(`[research:${tool}]`, e instanceof Error ? e.message : e)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}

/** Cache public marketplace responses for a short time to keep within eBay call limits. */
export async function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  await connectDB()
  const hit = await ApiCache.findOne({ key, expiresAt: { $gt: new Date() } }).lean()
  if (hit) return hit.data as T
  const data = await load()
  await ApiCache.updateOne({ key }, { key, data, expiresAt: new Date(Date.now() + ttlMs) }, { upsert: true })
  return data
}

// ---------- Market math (only from the listings eBay returned) ----------

export function median(nums: number[]): number | null {
  if (!nums.length) return null
  const s = [...nums].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

/** Prices in the most common currency only, so mixed currencies never get averaged together. */
export function priceStats(items: ItemSummary[]) {
  const counts = new Map<string, number>()
  for (const i of items) if (i.price?.currency) counts.set(i.price.currency, (counts.get(i.price.currency) ?? 0) + 1)
  const currency = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
  const values = items.filter(i => i.price?.currency === currency).map(i => Number(i.price!.value)).filter(n => Number.isFinite(n) && n > 0)
  if (!currency || !values.length) return { currency: null, min: null, median: null, max: null, count: 0 }
  return { currency, min: Math.min(...values), median: median(values), max: Math.max(...values), count: values.length }
}

export function countBy(items: ItemSummary[], pick: (i: ItemSummary) => string[] | string | undefined) {
  const m = new Map<string, number>()
  for (const i of items) {
    const v = pick(i)
    for (const k of Array.isArray(v) ? v : v ? [v] : []) m.set(k, (m.get(k) ?? 0) + 1)
  }
  return [...m.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count)
}

const STOP = new Set('a an and are as at be by for from in into is it of on or the to with new free fast shipping lot size w/ & - + | / , . NWT NIB'.toLowerCase().split(' '))

/** Words used in listing titles, counted once per title. */
export function topWords(items: ItemSummary[], exclude: string[] = [], limit = 40) {
  const ex = new Set(exclude.map(w => w.toLowerCase()))
  const m = new Map<string, number>()
  for (const i of items) {
    const words = new Set((i.title || '').toLowerCase().replace(/&amp;/g, '&').split(/[^a-z0-9'.]+/).map(w => w.replace(/^[.']+|[.']+$/g, '')).filter(w => w.length > 1 && !STOP.has(w) && !ex.has(w)))
    for (const w of words) m.set(w, (m.get(w) ?? 0) + 1)
  }
  return [...m.entries()].map(([word, count]) => ({ word, count })).sort((a, b) => b.count - a.count).slice(0, limit)
}

export const cleanQuery = (q: string | null) => (q || '').replace(/\s+/g, ' ').trim().slice(0, 120)
