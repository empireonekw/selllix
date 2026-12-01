import Link from 'next/link'

export default function NotFound() {
  return (
    <main style={{ minHeight: '70dvh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center' }}>
      <div style={{ display: 'grid', gap: 14, justifyItems: 'center' }}>
        <h1 style={{ fontSize: 40 }}>Page not found</h1>
        <Link href="/" className="btn btn-primary">Go home</Link>
      </div>
    </main>
  )
}
