import 'server-only'
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto'

/** AES-256-GCM for stored eBay tokens. Key from TOKEN_ENCRYPTION_KEY (any long secret). */
function key(): Buffer {
  const k = process.env.TOKEN_ENCRYPTION_KEY
  if (!k || k.length < 32) throw new Error('TOKEN_ENCRYPTION_KEY must be set (32+ characters)')
  return createHash('sha256').update(k).digest()
}

export function encrypt(text: string): string {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', key(), iv)
  const enc = Buffer.concat([c.update(text, 'utf8'), c.final()])
  return [iv.toString('base64'), c.getAuthTag().toString('base64'), enc.toString('base64')].join('.')
}

export function decrypt(payload: string): string {
  const [iv, tag, enc] = payload.split('.')
  const d = createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'base64'))
  d.setAuthTag(Buffer.from(tag, 'base64'))
  return Buffer.concat([d.update(Buffer.from(enc, 'base64')), d.final()]).toString('utf8')
}
