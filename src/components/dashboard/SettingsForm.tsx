'use client'

import { useState } from 'react'
import { AlertTriangle, Loader2, Save } from 'lucide-react'
import { toast } from 'sonner'
import { updateSettings } from '@/app/actions/profile-actions'
import { CustomDomainSection } from '@/components/dashboard/CustomDomainSection'
import { SeoSettingsSection } from '@/components/dashboard/SeoSettingsSection'
import { TrackingPixelsSection } from '@/components/dashboard/TrackingPixelsSection'
import { Button } from '@/components/ui/button'
import type { Profile } from '@/types'

interface SettingsBaseline {
  seoTitle: string
  seoDescription: string
  metaPixelId: string
  tiktokPixelId: string
  gaMeasurementId: string
  customDomain: string
}

export function SettingsForm({ profile }: { profile: Profile | null }) {
  const initialBaseline: SettingsBaseline = {
    seoTitle: profile?.seo_title || '',
    seoDescription: profile?.seo_description || '',
    metaPixelId: profile?.meta_pixel_id || '',
    tiktokPixelId: profile?.tiktok_pixel_id || '',
    gaMeasurementId: profile?.ga_measurement_id || '',
    customDomain: profile?.custom_domain || '',
  }

  const [savedBaseline, setSavedBaseline] = useState<SettingsBaseline>(initialBaseline)
  const [seoTitle, setSeoTitle] = useState(initialBaseline.seoTitle)
  const [seoDescription, setSeoDescription] = useState(initialBaseline.seoDescription)
  const [metaPixelId, setMetaPixelId] = useState(initialBaseline.metaPixelId)
  const [tiktokPixelId, setTiktokPixelId] = useState(initialBaseline.tiktokPixelId)
  const [gaMeasurementId, setGaMeasurementId] = useState(initialBaseline.gaMeasurementId)
  const [customDomain, setCustomDomain] = useState(initialBaseline.customDomain)

  const [loading, setLoading] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [verifying, setVerifying] = useState(false)
  const [verifyError, setVerifyError] = useState<string | null>(null)
  const [domainVerified, setDomainVerified] = useState(profile?.domain_verified || false)

  const isDirty =
    seoTitle !== savedBaseline.seoTitle ||
    seoDescription !== savedBaseline.seoDescription ||
    metaPixelId !== savedBaseline.metaPixelId ||
    tiktokPixelId !== savedBaseline.tiktokPixelId ||
    gaMeasurementId !== savedBaseline.gaMeasurementId ||
    customDomain !== savedBaseline.customDomain

  const handleVerify = async () => {
    const trimmedDomain = customDomain.toLowerCase().trim()
    if (!trimmedDomain) return

    setVerifying(true)
    setVerifyError(null)
    try {
      const res = await fetch('/api/verify-domain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: trimmedDomain }),
      })

      const data = await res.json().catch(() => null)
      if (!res.ok || data?.error) {
        const msg = data?.error || `Verification failed (${res.status}).`
        setVerifyError(msg)
        toast.error(msg)
        return
      }

      if (data?.verified) {
        setDomainVerified(true)
        setVerifyError(null)
        toast.success('Domain verified successfully.')
      } else {
        setDomainVerified(false)
        const msg = 'TXT record not found. Confirm your TXT record is saved and DNS propagation has finished.'
        setVerifyError(msg)
        toast.error(msg)
      }
    } catch {
      const msg = 'Network error while verifying domain DNS.'
      setVerifyError(msg)
      toast.error(msg)
    } finally {
      setVerifying(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setSaveError(null)

    const formData = new FormData(e.currentTarget)

    try {
      const res = await updateSettings(formData)
      if (res?.error) {
        setSaveError(res.error)
        toast.error(`Failed to save: ${res.error}`)
      } else {
        setSavedBaseline({
          seoTitle,
          seoDescription,
          metaPixelId,
          tiktokPixelId,
          gaMeasurementId,
          customDomain,
        })
        toast.success('Settings saved.')
      }
    } catch {
      const msg = 'Server connection error while saving settings.'
      setSaveError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      <SeoSettingsSection
        seoTitle={seoTitle}
        seoDescription={seoDescription}
        titlePlaceholder={profile?.full_name || `@${profile?.username || 'username'}`}
        descriptionPlaceholder={profile?.bio || 'Connect and view all important links in one place.'}
        onSeoTitleChange={setSeoTitle}
        onSeoDescriptionChange={setSeoDescription}
      />

      <TrackingPixelsSection
        metaPixelId={metaPixelId}
        tiktokPixelId={tiktokPixelId}
        gaMeasurementId={gaMeasurementId}
        onMetaPixelChange={setMetaPixelId}
        onTiktokPixelChange={setTiktokPixelId}
        onGaMeasurementChange={setGaMeasurementId}
      />

      <CustomDomainSection
        profileId={profile?.id}
        customDomain={customDomain}
        domainVerified={domainVerified}
        verifying={verifying}
        verifyError={verifyError}
        onDomainChange={(val) => {
          setCustomDomain(val)
          setDomainVerified(false)
          setVerifyError(null)
        }}
        onVerify={handleVerify}
      />

      {saveError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-500/15 border border-red-500/40 flex items-start gap-2.5 text-sm text-red-200"
        >
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{saveError}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <p className="text-xs text-zinc-300" aria-live="polite">
          {isDirty ? 'You have unsaved changes.' : 'All changes saved.'}
        </p>

        <Button
          type="submit"
          disabled={loading}
          className="h-11 px-6 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Save changes</span>
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
