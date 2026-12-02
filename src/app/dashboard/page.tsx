import { redirect } from 'next/navigation'
import { LinkManager } from '@/components/dashboard/LinkManager'
import { DashboardActionsBar } from '@/components/dashboard/DashboardActionsBar'
import { getCachedLinks } from '@/lib/data-loaders'
import { requireAuth } from '@/utils/supabase/server'

export default async function DashboardPage() {
  const { user } = await requireAuth()
  if (!user) redirect('/login')

  const linksRes = await getCachedLinks(user.id)
  const links = linksRes.data || []

  return (
    <div className="space-y-6 font-sans">
      <div>
        <h1 className="text-2xl font-heading font-bold tracking-tight text-white">
          Links & Sections
        </h1>
        <p className="text-zinc-300 text-sm sm:text-base mt-1">
          Manage your links, sections, and embed content.
        </p>
      </div>

      <DashboardActionsBar />

      <LinkManager initialLinks={links} />
    </div>
  )
}
