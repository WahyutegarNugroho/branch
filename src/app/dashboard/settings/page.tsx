import { getProfile } from '@/app/actions/profile-actions'
import { redirect } from 'next/navigation'
import { SettingsForm } from '@/components/dashboard/SettingsForm'

export const revalidate = 0 // Real-time values

export default async function SettingsPage() {
  const profile = await getProfile()

  if (!profile) {
    redirect('/login')
  }

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white font-heading">Settings</h1>
        <p className="text-zinc-300 text-sm sm:text-base mt-1">
          Configure SEO metadata, tracking pixels, and your custom domain.
        </p>
      </div>

      <SettingsForm profile={profile} />
    </div>
  )
}
