'use client'

import type { FormEvent, RefObject } from 'react'
import Image from 'next/image'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'
import { usePreviewStore } from '@/lib/preview-store'
import { cn } from '@/lib/utils'

interface ProfileInfoSectionProps {
  formKey: string
  avatarUrl: string
  setAvatarUrl: (url: string) => void
  avatarInputRef: RefObject<HTMLInputElement | null>
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'bg' | 'banner') => Promise<void>
  hostPrefix: string
  username: string
  setUsername: (val: string) => void
  usernameStatus: 'idle' | 'checking' | 'available' | 'taken' | 'invalid'
  fullName: string
  setFullName: (val: string) => void
  bio: string
  setBio: (val: string) => void
  infoLoading: boolean
  onInfoSubmit: (e: FormEvent<HTMLFormElement>) => Promise<void>
}

const statusBadge: Record<string, { className: string; label: string; dot?: boolean }> = {
  checking: { className: 'bg-zinc-800 text-zinc-200 border border-zinc-600', label: 'Checking...' },
  available: { className: 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/50', label: 'Available', dot: true },
  taken: { className: 'bg-rose-500/15 text-rose-300 border border-rose-400/50', label: 'Taken' },
  invalid: { className: 'bg-amber-500/15 text-amber-300 border border-amber-400/50', label: 'Invalid' },
}

export function ProfileInfoSection({
  formKey,
  avatarUrl,
  setAvatarUrl,
  avatarInputRef,
  handleFileChange,
  hostPrefix,
  username,
  setUsername,
  usernameStatus,
  fullName,
  setFullName,
  bio,
  setBio,
  infoLoading,
  onInfoSubmit,
}: ProfileInfoSectionProps) {
  return (
    <Card className="rounded-xl border-zinc-700 bg-zinc-950 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg font-heading text-white font-bold">Profile</CardTitle>
        <CardDescription className="text-zinc-300 text-sm">Update your personal details.</CardDescription>
      </CardHeader>
      <CardContent>
        <form key={formKey} onSubmit={onInfoSubmit} className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-white/[0.1]">
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              aria-label="Change profile picture"
              className="relative group cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-zinc-500 group-hover:border-white transition-colors relative">
                {avatarUrl ? (
                  <Image src={avatarUrl} alt="Avatar Preview" fill className="object-cover" sizes="96px" />
                ) : (
                  <div className="w-full h-full bg-zinc-900 flex items-center justify-center text-zinc-300 font-semibold text-xs uppercase">
                    No Photo
                  </div>
                )}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-xs font-semibold text-white">Change</span>
                </div>
              </div>
            </button>

            <div className="flex-1 text-center sm:text-left space-y-2">
              <span className="text-sm font-semibold text-white block">Profile Picture</span>
              <p className="text-sm text-zinc-300 max-w-sm">
                Select the avatar or upload button to choose your photo.
              </p>
              <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => avatarInputRef.current?.click()}
                  className="rounded-xl border-zinc-500 bg-zinc-900 text-zinc-100 hover:bg-zinc-800 hover:text-white h-11 px-4 text-sm font-semibold cursor-pointer focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  Upload Photo
                </Button>
                {avatarUrl && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setAvatarUrl('')
                      usePreviewStore.getState().updateProfile({ avatar_url: '' })
                    }}
                    className="rounded-xl border-red-500/50 bg-red-950/40 text-red-300 hover:text-red-200 hover:bg-red-950/70 h-11 px-4 text-sm font-semibold cursor-pointer focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    Remove
                  </Button>
                )}
              </div>
              <input
                type="file"
                ref={avatarInputRef}
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileChange(e, 'avatar')}
              />
            </div>
          </div>

          <div className="space-y-2 border-b border-white/[0.1] pb-6">
            <Label htmlFor="username" className="text-zinc-200 text-sm font-semibold">Custom Profile URL</Label>
            <div className="flex items-stretch rounded-xl overflow-hidden border border-zinc-500 bg-zinc-950 focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/40">
              <span className="bg-zinc-900 border-r border-zinc-600 px-3.5 flex items-center text-zinc-300 font-mono text-sm shrink-0 select-none">
                {hostPrefix}
              </span>
              <div className="relative flex-1">
                <Input
                  id="username"
                  name="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                  placeholder="username"
                  required
                  className="rounded-none border-0 bg-transparent text-white placeholder:text-zinc-400 focus-visible:ring-0 h-12 pl-3 pr-24 text-sm font-semibold w-full"
                />
                {usernameStatus !== 'idle' && statusBadge[usernameStatus] && (
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center pointer-events-none">
                    <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-md inline-flex items-center gap-1.5', statusBadge[usernameStatus].className)}>
                      {statusBadge[usernameStatus].dot && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                      )}
                      {statusBadge[usernameStatus].label}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <p className="text-xs text-zinc-300">
              Only lowercase letters, numbers, underscores (_), or hyphens (-) are allowed.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="full_name" className="text-zinc-200 text-sm font-semibold">Full Name</Label>
            <Input
              id="full_name"
              name="full_name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="rounded-xl border-zinc-500 bg-zinc-900 text-white placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-emerald-400 h-12 text-sm"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bio" className="text-zinc-200 text-sm font-semibold">Bio</Label>
            <Textarea
              id="bio"
              name="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Write a short bio..."
              className="rounded-xl border-zinc-500 bg-zinc-900 text-white placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[100px] text-sm"
            />
          </div>
          <Button
            type="submit"
            disabled={infoLoading}
            className="rounded-xl bg-white text-zinc-950 hover:bg-zinc-100 border border-white font-bold h-11 px-6 text-sm focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
          >
            {infoLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Saving...</span>
              </>
            ) : (
              'Save Profile'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
