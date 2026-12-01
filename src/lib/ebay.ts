import 'server-only'
import { SITE } from '@/lib/site'

/**
 * eBay REST client. All marketplace data comes from the official APIs:
 * OAuth (client credentials + authorization code), Browse, Taxonomy,
 * Commerce Identity and the Notification public key endpoint.
 */

export type EbayEnv = 'sandbox' | 'production'

export function ebayConfig() {
  const env: EbayEnv = process.env.EBAY_ENV === 'production' ? 'production' : 'sandbox'
  const prod = env === 'production'
  return {
    env,
    clientId: process.env.EBAY_CLIENT_ID || '',
    clientSecret: process.env.EBAY_CLIENT_SECRET || '',
    ruName: process.env.EBAY_RU_NAME || '',
    marketplace: process.env.EBAY_MARKETPLACE || 'EBAY_US',
    api: prod ? 'https://api.ebay.com' : 'https://api.sandbox.ebay.com',
    apiz: prod ? 'https://apiz.ebay.com' : 'https://apiz.sandbox.ebay.com',
    auth: prod ? 'https://auth.ebay.com' : 'https://auth.sandbox.ebay.com',
    verificationToken: process.env.EBAY_VERIFICATION_TOKEN || '',
    deletionEndpoint: process.env.EBAY_DELETION_ENDPOINT || `${SITE.url}/api/ebay/notifications`,
  }
}

export const ebayConfigured = () => { const c = ebayConfig(); return !!(c.clientId && c.clientSecret) }

/** Scopes asked for when a seller connects. Only what the app uses. */
export const USER_SCOPES = [
  'https://api.ebay.com/oauth/api_scope',
  'https://api.ebay.com/oauth/api_scope/commerce.identity.readonly',
]
const APP_SCOPE = 'https://api.ebay.com/oauth/api_scope'

export class EbayError extends Error {
  constructor(public status: number, message: string, public code?: number) { super(message) }
}

async function readError(res: Response): Promise<EbayError> {
  const j = await res.json().catch(() => null) as { errors?: { errorId?: number; message?: string; longMessage?: string }[]; error_description?: string } | null
  const e = j?.errors?.[0]
  const msg = e?.longMessage || e?.message || j?.error_description || `eBay returned ${res.status}`
  return new EbayError(res.status, msg, e?.errorId)
}

function basicAuth() {
  const c = ebayConfig()
  if (!c.clientId || !c.clientSecret) throw new EbayError(503, 'eBay API keys are not set')
  return 'Basic ' + Buffer.from(`${c.clientId}:${c.clientSecret}`).toString('base64')
}

async function tokenRequest(params: Record<string, string>) {
  const res = await fetch(`${ebayConfig().api}/identity/v1/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: basicAuth() },
    body: new URLSearchParams(params),
    cache: 'no-store',
  })
  if (!res.ok) throw await readError(res)
  return res.json() as Promise<{ access_token: string; expires_in: number; refresh_token?: string; refresh_token_expires_in?: number; scope?: string }>
}

// ---------- Application token (client credentials) ----------

const g = globalThis as typeof globalThis & { __sxAppToken?: { token: string; exp: number; env: string }; __sxAppTokenP?: Promise<string> }

export async function appToken(): Promise<string> {
  const env = ebayConfig().env
  const t = g.__sxAppToken
  if (t && t.env === env && t.exp - 300_000 > Date.now()) return t.token
  g.__sxAppTokenP ??= tokenRequest({ grant_type: 'client_credentials', scope: APP_SCOPE })
    .then(r => { g.__sxAppToken = { token: r.access_token, exp: Date.now() + r.expires_in * 1000, env }; return r.access_token })
    .finally(() => { g.__sxAppTokenP = undefined })
  return g.__sxAppTokenP
}

async function getJson<T>(url: string, token: string, extraHeaders: Record<string, string> = {}): Promise<T> {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json', 'Accept-Language': 'en-US', ...extraHeaders },
    cache: 'no-store',
  })
  if (res.status === 204) return {} as T
  if (!res.ok) throw await readError(res)
  return res.json() as Promise<T>
}

// ---------- Browse API ----------

export interface EbayMoney { value: string; currency: string }
export interface ItemSummary {
  itemId: string
  title: string
  price?: EbayMoney
  condition?: string
  conditionId?: string
  itemWebUrl?: string
  image?: { imageUrl: string }
  thumbnailImages?: { imageUrl: string }[]
  buyingOptions?: string[]
  categories?: { categoryId: string; categoryName: string }[]
  seller?: { username?: string; feedbackPercentage?: string; feedbackScore?: number }
  shippingOptions?: { shippingCostType?: string; shippingCost?: EbayMoney }[]
  itemLocation?: { country?: string; postalCode?: string }
  topRatedBuyingExperience?: boolean
  itemCreationDate?: string
  currentBidPrice?: EbayMoney
  bidCount?: number
  watchCount?: number
}
export interface SearchResult { total: number; itemSummaries?: ItemSummary[]; href?: string; next?: string }

export interface SearchOptions { limit?: number; offset?: number; filter?: string[]; sort?: string; categoryIds?: string; marketplace?: string }

export async function searchItems(q: string, o: SearchOptions = {}): Promise<SearchResult> {
  const c = ebayConfig()
  const p = new URLSearchParams({ q, limit: String(Math.min(200, o.limit ?? 50)) })
  if (o.offset) p.set('offset', String(o.offset))
  if (o.filter?.length) p.set('filter', o.filter.join(','))
  if (o.sort) p.set('sort', o.sort)
  if (o.categoryIds) p.set('category_ids', o.categoryIds)
  return getJson<SearchResult>(`${c.api}/buy/browse/v1/item_summary/search?${p}`, await appToken(), { 'X-EBAY-C-MARKETPLACE-ID': o.marketplace || c.marketplace })
}

// ---------- Taxonomy API ----------

const treeIds = new Map<string, string>()

export async function categoryTreeId(marketplace = ebayConfig().marketplace): Promise<string> {
  const hit = treeIds.get(marketplace)
  if (hit) return hit
  const r = await getJson<{ categoryTreeId: string }>(`${ebayConfig().api}/commerce/taxonomy/v1/get_default_category_tree_id?marketplace_id=${encodeURIComponent(marketplace)}`, await appToken())
  treeIds.set(marketplace, r.categoryTreeId)
  return r.categoryTreeId
}

export interface CategorySuggestion {
  category: { categoryId: string; categoryName: string }
  categoryTreeNodeAncestors?: { categoryId: string; categoryName: string; categoryTreeNodeLevel: number }[]
  categoryTreeNodeLevel?: number
  relevancy?: string
}

export async function categorySuggestions(q: string): Promise<CategorySuggestion[]> {
  const tree = await categoryTreeId()
  const r = await getJson<{ categorySuggestions?: CategorySuggestion[] }>(`${ebayConfig().api}/commerce/taxonomy/v1/category_tree/${tree}/get_category_suggestions?q=${encodeURIComponent(q)}`, await appToken())
  return r.categorySuggestions ?? []
}

export interface ItemAspect {
  localizedAspectName: string
  aspectConstraint?: { aspectRequired?: boolean; aspectUsage?: string; aspectMode?: string; itemToAspectCardinality?: string; aspectDataType?: string }
  aspectValues?: { localizedValue: string }[]
}

export async function itemAspects(categoryId: string): Promise<ItemAspect[]> {
  const tree = await categoryTreeId()
  const r = await getJson<{ aspects?: ItemAspect[] }>(`${ebayConfig().api}/commerce/taxonomy/v1/category_tree/${tree}/get_item_aspects_for_category?category_id=${encodeURIComponent(categoryId)}`, await appToken())
  return r.aspects ?? []
}

// ---------- Seller OAuth (authorization code grant) ----------

export function authorizeUrl(state: string): string {
  const c = ebayConfig()
  const p = new URLSearchParams({ client_id: c.clientId, redirect_uri: c.ruName, response_type: 'code', scope: USER_SCOPES.join(' '), state })
  return `${c.auth}/oauth2/authorize?${p}`
}

export async function exchangeCode(code: string) {
  return tokenRequest({ grant_type: 'authorization_code', code, redirect_uri: ebayConfig().ruName })
}

export async function refreshUserToken(refreshToken: string) {
  return tokenRequest({ grant_type: 'refresh_token', refresh_token: refreshToken, scope: USER_SCOPES.join(' ') })
}

export async function getIdentity(userToken: string): Promise<{ userId: string; username: string }> {
  return getJson<{ userId: string; username: string }>(`${ebayConfig().apiz}/commerce/identity/v1/user/`, userToken)
}

// ---------- Notification API public key ----------

export interface NotificationKey { algorithm: string; digest: string; key: string }

export async function notificationPublicKey(keyId: string): Promise<NotificationKey> {
  return getJson<NotificationKey>(`${ebayConfig().api}/commerce/notification/v1/public_key/${encodeURIComponent(keyId)}`, await appToken())
}
