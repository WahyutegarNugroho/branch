import { DashboardNav } from '@/components/dashboard/DashboardNav'
import { DashboardLayoutContent } from '@/components/dashboard/DashboardLayoutContent'
import { LivePreview } from '@/components/dashboard/LivePreview'
import { getProfile } from '@/app/actions/profile-actions'
import { getLinks } from '@/app/actions/link-actions'
import { profileFontVariables } from '@/lib/fonts'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [profile, links] = await Promise.all([
    getProfile(),
    getLinks()
  ])

  return (
    <div className={`dark min-h-screen bg-zinc-950 text-zinc-100 ${profileFontVariables}`}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-white focus:text-zinc-950 focus:font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-400"
      >
        Skip to main content
      </a>
      <DashboardNav username={profile?.username} profile={profile} />
      <DashboardLayoutContent
        preview={<LivePreview profile={profile} links={links} />}
      >
        {children}
      </DashboardLayoutContent>
    </div>
  )
}
