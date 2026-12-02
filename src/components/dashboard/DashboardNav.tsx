'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { logout } from '@/app/auth/actions'
import { LogOut, Zap, Share2, Link2, Palette, BarChart3, Settings } from 'lucide-react'
import { ShareModal } from '@/components/dashboard/ShareModal'
import { cn } from '@/lib/utils'
import type { Profile } from '@/types'

const navItems = [
  { href: '/dashboard', label: 'Links', icon: Link2 },
  { href: '/dashboard/appearance', label: 'Appearance', icon: Palette },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
]

export function DashboardNav({
  username,
  profile,
}: {
  username?: string
  profile?: Profile | null
}) {
  const pathname = usePathname()
  const [isShareOpen, setIsShareOpen] = useState(false)

  const shareProfile: Profile | null = profile
    ? profile
    : username
    ? {
        id: '',
        username,
        full_name: null,
        bio: null,
        avatar_url: null,
        bg_type: 'solid',
        bg_color: '#09090b',
        bg_image_url: null,
        bg_overlay_opacity: 40,
        role: 'user',
        button_shape: 'rounded-2xl',
        button_style: 'soft',
        font_family: 'font-sans-theme',
        theme_style: 'solid',
        social_links: null,
        bg_animation: null,
        bg_animation_config: null,
        plan: null,
        created_at: '',
        updated_at: '',
      }
    : null

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-white/[0.12] bg-zinc-950/85 backdrop-blur-xl font-sans">
        <div className="flex h-16 items-center justify-between px-4 md:px-8 max-w-[1280px] mx-auto gap-4">
          <div className="flex items-center gap-6 lg:gap-8">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2.5 min-h-11 pr-2 rounded-lg hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <span className="w-8 h-8 rounded-lg bg-white flex items-center justify-center" aria-hidden="true">
                <Zap className="w-4 h-4 text-zinc-950 fill-zinc-950" />
              </span>
              <span className="font-heading font-bold text-lg tracking-tight text-white">
                Branch
              </span>
            </Link>

            {/* Desktop Navigation (links styled cleanly without nested <button>) */}
            <nav aria-label="Dashboard Navigation" className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'inline-flex items-center min-h-11 px-3.5 rounded-lg text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400',
                      isActive
                        ? 'bg-zinc-800 text-white font-semibold border border-zinc-500'
                        : 'text-zinc-300 hover:text-white hover:bg-zinc-900 font-medium border border-transparent'
                    )}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {shareProfile && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsShareOpen(true)}
                  className="rounded-xl border-zinc-500 bg-zinc-900 text-zinc-100 hover:text-white hover:bg-zinc-800 h-11 px-3.5 sm:px-4 text-sm font-semibold flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span>Share</span>
                </Button>
                <ShareModal
                  isOpen={isShareOpen}
                  onClose={() => setIsShareOpen(false)}
                  profile={shareProfile}
                />
              </>
            )}

            <Button
              type="button"
              variant="ghost"
              className="text-zinc-200 hover:text-white hover:bg-zinc-900 border border-transparent hover:border-zinc-500 rounded-xl h-11 px-3 text-sm cursor-pointer flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-emerald-400"
              onClick={() => logout()}
              aria-label="Log out"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline font-medium">Log out</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Dashboard Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-zinc-950/95 backdrop-blur-xl border-t border-white/[0.12] px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center justify-around gap-1 max-w-md mx-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex-1 min-h-11 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-colors text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400',
                  isActive
                    ? 'text-white font-semibold bg-zinc-800 border border-zinc-500'
                    : 'text-zinc-300 hover:text-white hover:bg-zinc-900 border border-transparent'
                )}
              >
                <Icon className={cn('w-4 h-4 mb-0.5', isActive ? 'text-emerald-400' : '')} aria-hidden="true" />
                <span className="text-xs leading-tight">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}
