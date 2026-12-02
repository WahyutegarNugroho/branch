'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { Zap, Menu, X } from 'lucide-react'

const NAV_LINKS = [
  { href: '#demo', label: 'Live Preview' },
  { href: '#features', label: 'Features' },
  { href: '#studio', label: 'Style Preview' },
  { href: '#compare', label: 'Why Branch' },
  { href: '#faq', label: 'FAQ' },
]

export function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const firstDrawerLinkRef = useRef<HTMLAnchorElement>(null)
  const wasOpenRef = useRef(false)

  // R-32: Close mobile drawer with Escape and manage focus restoration
  useEffect(() => {
    if (mobileOpen) {
      wasOpenRef.current = true
      firstDrawerLinkRef.current?.focus()
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false
      triggerRef.current?.focus()
    }
  }, [mobileOpen])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) {
        setMobileOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileOpen])

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.12] bg-zinc-950/85 backdrop-blur-xl">
      <nav aria-label="Main Navigation" className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left: Brand */}
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 min-h-11 pr-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-lg cursor-pointer shrink-0"
        >
          <span className="w-8 h-8 rounded-lg bg-white flex items-center justify-center group-hover:scale-105 transition-transform" aria-hidden="true">
            <Zap className="w-4 h-4 text-zinc-950 fill-zinc-950" />
          </span>
          <span className="text-lg font-bold tracking-tight text-white font-heading">
            Branch
          </span>
        </Link>

        {/* Center: Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-2 text-sm font-medium text-zinc-300">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-3 py-2 rounded-md hover:text-white hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Right: Actions (Desktop + visible primary CTA on mobile) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            href="/login"
            className="hidden md:inline-flex items-center justify-center h-11 px-3 rounded-lg text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer whitespace-nowrap"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center justify-center h-11 px-4 rounded-xl bg-white text-zinc-950 text-sm sm:text-base font-semibold hover:bg-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            Claim your page
          </Link>

          {/* Mobile menu trigger (labeled + 44px target) */}
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center gap-1.5 h-11 px-3 text-sm font-medium text-zinc-200 hover:text-white rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer shrink-0"
          >
            {mobileOpen ? <X className="w-4 h-4" aria-hidden="true" /> : <Menu className="w-4 h-4" aria-hidden="true" />}
            <span>{mobileOpen ? 'Close' : 'Menu'}</span>
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="false"
          aria-label="Mobile Navigation"
          className="md:hidden border-b border-zinc-700 bg-zinc-950/95 backdrop-blur-xl px-4 sm:px-6 py-4 space-y-2"
        >
          <div className="flex flex-col space-y-1 text-base font-medium text-zinc-200">
            {NAV_LINKS.map((item, idx) => (
              <a
                key={item.href}
                ref={idx === 0 ? firstDrawerLinkRef : undefined}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="min-h-11 px-3 rounded-lg flex items-center hover:text-white hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="pt-3 border-t border-zinc-800 flex flex-col gap-2">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="w-full min-h-11 inline-flex items-center justify-center rounded-xl border border-zinc-500 text-base font-medium text-zinc-200 hover:text-white hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
            >
              Log in
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
