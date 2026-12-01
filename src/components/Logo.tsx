import Link from 'next/link'

/** Selllix wordmark: a rising bar mark and the name. */
export function Logo({ href = '/', light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} aria-label="Selllix home" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="9" fill="var(--brand)" />
        <rect x="7" y="17" width="4" height="8" rx="1.5" fill="#fff" opacity="0.75" />
        <rect x="14" y="12" width="4" height="13" rx="1.5" fill="#fff" opacity="0.9" />
        <rect x="21" y="7" width="4" height="18" rx="1.5" fill="#fff" />
      </svg>
      <span style={{ fontSize: 21, fontWeight: 800, letterSpacing: '-0.03em', color: light ? '#fff' : 'var(--ink)' }}>
        Sell<span style={{ color: 'var(--brand)' }}>lix</span>
      </span>
    </Link>
  )
}
