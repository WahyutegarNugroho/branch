import React from 'react'
import Link from 'next/link'
import { CheckCircle2 } from 'lucide-react'
import { LandingNavbar } from '@/components/landing/LandingNavbar'
import { HeroLivePreview } from '@/components/landing/HeroLivePreview'
import { BentoFeatures } from '@/components/landing/BentoFeatures'
import { InteractiveStudio } from '@/components/landing/InteractiveStudio'
import { ComparisonSection } from '@/components/landing/ComparisonSection'
import { FaqSection } from '@/components/landing/FaqSection'
import { LandingFooter } from '@/components/landing/LandingFooter'

export const metadata = {
  title: 'Branch: Clean, Fast Link-in-Bio',
  description: 'Put your links, music, videos, and socials on a single fast page. Fully customizable, no watermarks, and privacy-friendly analytics.',
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-emerald-400/20 selection:text-white relative overflow-x-hidden">
      {/* Skip to main content link (SC 2.4.1) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-white focus:text-zinc-950 focus:font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-400"
      >
        Skip to main content
      </a>

      {/* Top Navbar */}
      <LandingNavbar />

      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        {/* ============================== HERO SECTION ============================== */}
        <section id="demo" className="relative scroll-mt-20 pt-10 pb-14 md:pt-16 md:pb-20 lg:pt-24 lg:pb-28 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">

              {/* Left Column: Copy & Form (7 cols) */}
              <div className="lg:col-span-7 text-left">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-none mb-8 font-heading text-balance">
                  One link for everything you make.
                </h1>

                <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-xl mb-8">
                  Share your links, music, videos, and socials on a clean page built for speed. Custom backgrounds, zero ads, and server-side analytics without tracking cookies.
                </p>

                {/* Username Claim Form */}
                <div className="space-y-4 max-w-lg mb-8">
                  <form action="/register" method="get" className="flex flex-col sm:flex-row gap-3">
                    <label htmlFor="hero-username" className="sr-only">Choose your username</label>
                    <div className="flex flex-1 items-center h-12 bg-zinc-900 border border-zinc-500 rounded-xl overflow-hidden focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/40">
                      <span className="pl-4 pr-3 text-zinc-300 font-mono text-sm border-r border-zinc-700 select-none shrink-0" aria-hidden="true">
                        branch.bio/
                      </span>
                      <input
                        id="hero-username"
                        name="username"
                        type="text"
                        inputMode="text"
                        autoComplete="off"
                        spellCheck={false}
                        maxLength={30}
                        placeholder="yourname"
                        pattern="[a-z0-9_-]+"
                        title="Lowercase letters, numbers, hyphens and underscores only"
                        className="w-full h-full px-3 bg-transparent text-white font-medium text-base placeholder:text-zinc-400 focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="h-12 px-6 rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 font-bold text-base transition-colors flex items-center justify-center whitespace-nowrap shrink-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 cursor-pointer"
                    >
                      Claim your link
                    </button>
                  </form>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-zinc-300">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                      Free forever
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                      No credit card needed
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                      Quick account setup
                    </span>
                  </div>
                </div>

                {/* Architecture Highlights Bar */}
                <div className="pt-6 border-t border-white/[0.12] grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-xl">
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-white tracking-tight font-heading">Unlimited</p>
                    <p className="text-sm text-zinc-300 mt-1">Links & embeds</p>
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-white tracking-tight font-heading">6 Styles</p>
                    <p className="text-sm text-zinc-300 mt-1">Canvas backgrounds</p>
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-white tracking-tight font-heading">0 Cookies</p>
                    <p className="text-sm text-zinc-300 mt-1">First-party stats</p>
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-emerald-400 tracking-tight font-heading">Zero</p>
                    <p className="text-sm text-zinc-300 mt-1">Forced watermarks</p>
                  </div>
                </div>
              </div>

              {/* Right Column: High-Fidelity Interactive Preview (5 cols) */}
              <div className="lg:col-span-5 flex justify-center">
                <HeroLivePreview />
              </div>

            </div>
          </div>
        </section>

        {/* ============================ BENTO GRID FEATURES ============================ */}
        <BentoFeatures />

        {/* ========================== INTERACTIVE STUDIO SANDBOX ======================= */}
        <InteractiveStudio />

        {/* ========================== ARCHITECTURAL COMPARISON ========================= */}
        <ComparisonSection />

        {/* ============================= ACCESSIBLE FAQ =============================== */}
        <FaqSection />

        {/* ============================== FINAL CTA BANNER ============================= */}
        <section aria-labelledby="final-cta-heading" className="py-12 md:py-20 lg:py-28 px-4 sm:px-6 relative border-t border-white/[0.12]">
          <div className="max-w-5xl mx-auto rounded-2xl bg-zinc-900 border border-white/[0.12] p-6 sm:p-12 text-center">
            <div className="max-w-2xl mx-auto">
              <h2 id="final-cta-heading" className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-none mb-8 font-heading text-balance">
                Build your bio page in minutes.
              </h2>

              <p className="text-base sm:text-lg text-zinc-300 leading-relaxed mb-8">
                Put your store, socials, and projects under one clean URL. Free forever with no ads and zero forced watermarks.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
                <Link
                  href="/register"
                  className="w-full sm:w-auto h-12 px-8 rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 font-bold text-base transition-colors flex items-center justify-center whitespace-nowrap shrink-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 cursor-pointer"
                >
                  Create your free page
                </Link>
                <Link
                  href="/login"
                  className="w-full sm:w-auto h-12 px-8 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-zinc-100 font-semibold text-base border border-zinc-500 transition-colors flex items-center justify-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 cursor-pointer"
                >
                  Sign in
                </Link>
              </div>

              <p className="text-sm text-zinc-400">
                No credit card required. Free plan includes custom themes and analytics.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <LandingFooter />
    </div>
  )
}
