import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { SITE } from '@/lib/site'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: eBay keyword, product and listing research`, template: `%s | ${SITE.name}` },
  description: 'Selllix helps eBay sellers find what sells: keyword and product research, category and item specifics finder, title builder and listing tools, using official eBay marketplace data.',
  openGraph: { siteName: SITE.name, type: 'website' },
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0B8F6A' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  )
}
