/** Small in-memory limiter (per server process) for login, signup and contact forms. */
const hits = new Map<string, number[]>()

export function allow(key: string, max: number, windowMs: number): boolean {
  const now = Date.now()
  const list = (hits.get(key) ?? []).filter(t => now - t < windowMs)
  if (list.length >= max) { hits.set(key, list); return false }
  list.push(now)
  hits.set(key, list)
  if (hits.size > 20_000) hits.clear()
  return true
}

export const clientIp = (h: Headers) => (h.get('cf-connecting-ip') || h.get('x-forwarded-for')?.split(',')[0] || h.get('x-real-ip') || 'unknown').trim()
