import { AppearanceManager } from '@/components/dashboard/AppearanceManager'
import { getProfile } from '@/app/actions/profile-actions'
import { getCachedThemes } from '@/lib/data-loaders'
import { redirect } from 'next/navigation'
import { profileFontVariables } from '@/lib/fonts'
import type { Theme } from '@/types'

export default async function AppearancePage() {
  const [profile, themesRes] = await Promise.all([
    getProfile(),
    getCachedThemes(),
  ])
  if (!profile) redirect('/login')

  const initialThemes = (themesRes.error ? [] : (themesRes.data ?? [])) as Theme[]
  const initialThemesError = themesRes.error ? 'Failed to load themes gallery.' : null

  return (
    <div className={`space-y-6 font-sans ${profileFontVariables}`}>
      <div>
        <h1 className="text-2xl font-heading font-bold tracking-tight text-white">
          Appearance
        </h1>
        <p className="text-zinc-300 text-sm sm:text-base mt-1">
          Manage your profile information and page appearance.
        </p>
      </div>
      <AppearanceManager
        profile={profile}
        initialThemes={initialThemes}
        initialThemesError={initialThemesError}
      />
    </div>
  )
}
