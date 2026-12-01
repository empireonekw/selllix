import { SiteHeader } from '@/components/SiteHeader'
import { SiteFooter } from '@/components/SiteFooter'
import { getSessionUser } from '@/lib/auth'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser().catch(() => null)
  return (
    <>
      <SiteHeader signedIn={!!user} />
      <main>{children}</main>
      <SiteFooter />
    </>
  )
}
