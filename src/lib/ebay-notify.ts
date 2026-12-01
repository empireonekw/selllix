import 'server-only'
import { createHash, createVerify } from 'crypto'
import { ebayConfig, notificationPublicKey, type NotificationKey } from '@/lib/ebay'

/**
 * Marketplace Account Deletion helpers, following eBay's official
 * event-notification SDK: SHA-256 challenge response, and an ECDSA
 * signature (X-EBAY-SIGNATURE) checked with the Notification API public key.
 */

export function challengeResponse(challengeCode: string): string {
  const c = ebayConfig()
  return createHash('sha256').update(challengeCode).update(c.verificationToken).update(c.deletionEndpoint).digest('hex')
}

interface SignatureHeader { alg?: string; kid?: string; signature?: string; digest?: string }

function parseSignatureHeader(header: string): SignatureHeader | null {
  try { return JSON.parse(Buffer.from(header, 'base64').toString('utf8')) as SignatureHeader } catch { return null }
}

/** eBay returns the PEM on one line; put the BEGIN/END markers on their own lines. */
function formatKey(key: string): string {
  return key.replace(/-----BEGIN PUBLIC KEY-----/, '-----BEGIN PUBLIC KEY-----\n').replace(/-----END PUBLIC KEY-----/, '\n-----END PUBLIC KEY-----')
}

const keyCache = new Map<string, { key: NotificationKey; exp: number }>()

async function publicKey(kid: string): Promise<NotificationKey> {
  const hit = keyCache.get(kid)
  if (hit && hit.exp > Date.now()) return hit.key
  const key = await notificationPublicKey(kid)
  keyCache.set(kid, { key, exp: Date.now() + 3_600_000 })
  return key
}

/**
 * true = signed by eBay, false = signature does not match.
 * Throws when the key cannot be fetched (so the caller answers 500 and eBay retries).
 */
export async function verifySignature(rawBody: string, header: string | null): Promise<boolean> {
  if (!header) return false
  const sig = parseSignatureHeader(header)
  if (!sig?.kid || !sig.signature) return false
  const key = await publicKey(sig.kid)
  const digest = (key.digest || sig.digest || 'SHA1').toLowerCase().replace('-', '')
  const pem = formatKey(key.key)
  // The SDK verifies JSON.stringify(parsedBody); eBay sends compact JSON, so the raw body is
  // normally identical. Check both forms.
  const candidates = [rawBody]
  try { const re = JSON.stringify(JSON.parse(rawBody)); if (re !== rawBody) candidates.push(re) } catch { /* not JSON */ }
  return candidates.some(text => {
    try { return createVerify(digest).update(text).verify(pem, sig.signature!, 'base64') } catch { return false }
  })
}

export interface DeletionPayload {
  metadata?: { topic?: string; schemaVersion?: string; deprecated?: boolean }
  notification?: { notificationId?: string; eventDate?: string; publishDate?: string; publishAttemptCount?: number; data?: { username?: string; userId?: string; eiasToken?: string } }
}
