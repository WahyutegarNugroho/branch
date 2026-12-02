import React from 'react'
import Link from 'next/link'
import { Zap } from 'lucide-react'

export function LandingFooter() {
  return (
    <footer className="border-t border-white/[0.12] bg-zinc-950 py-12 md:py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-white/[0.08]">
          {/* Brand & Mission */}
          <div className="lg:col-span-5 space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 min-h-11 pr-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
            >
              <span className="w-7 h-7 rounded-md bg-white flex items-center justify-center" aria-hidden="true">
                <Zap className="w-4 h-4 text-zinc-950 fill-zinc-950" />
              </span>
              <span className="text-lg font-bold tracking-tight text-white font-heading">Branch</span>
            </Link>
            <p className="text-sm text-zinc-300 max-w-sm leading-relaxed">
              A clean, fast link-in-bio for creators and developers. Custom themes, privacy-friendly analytics, and zero forced watermarks.
            </p>
          </div>

          {/* Navigation Column 1: Product */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-3 font-mono">
              Product
            </h3>
            <ul className="space-y-1 text-sm text-zinc-300">
              <li>
                <a href="#demo" className="inline-flex items-center min-h-11 md:min-h-9 hover:text-white transition-colors rounded px-1 -mx-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer">
                  Live Preview
                </a>
              </li>
              <li>
                <a href="#features" className="inline-flex items-center min-h-11 md:min-h-9 hover:text-white transition-colors rounded px-1 -mx-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer">
                  Features
                </a>
              </li>
              <li>
                <a href="#studio" className="inline-flex items-center min-h-11 md:min-h-9 hover:text-white transition-colors rounded px-1 -mx-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer">
                  Style Preview
                </a>
              </li>
              <li>
                <a href="#compare" className="inline-flex items-center min-h-11 md:min-h-9 hover:text-white transition-colors rounded px-1 -mx-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer">
                  Why Branch
                </a>
              </li>
              <li>
                <a href="#faq" className="inline-flex items-center min-h-11 md:min-h-9 hover:text-white transition-colors rounded px-1 -mx-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Navigation Column 2: Account */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-3 font-mono">
              Account
            </h3>
            <ul className="space-y-1 text-sm text-zinc-300">
              <li>
                <Link href="/login" className="inline-flex items-center min-h-11 md:min-h-9 hover:text-white transition-colors rounded px-1 -mx-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer">
                  Log in
                </Link>
              </li>
              <li>
                <Link href="/register" className="inline-flex items-center min-h-11 md:min-h-9 hover:text-white transition-colors rounded px-1 -mx-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer">
                  Create Account
                </Link>
              </li>
              <li>
                <Link href="/forgot-password" className="inline-flex items-center min-h-11 md:min-h-9 hover:text-white transition-colors rounded px-1 -mx-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer">
                  Reset Password
                </Link>
              </li>
            </ul>
          </div>

          {/* Navigation Column 3: Legal */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-3 font-mono">
              Legal
            </h3>
            <ul className="space-y-1 text-sm text-zinc-300">
              <li>
                <Link href="/privacy" className="inline-flex items-center min-h-11 md:min-h-9 hover:text-white transition-colors rounded px-1 -mx-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="inline-flex items-center min-h-11 md:min-h-9 hover:text-white transition-colors rounded px-1 -mx-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-zinc-400">
          <p>© 2026 Branch. All rights reserved.</p>
          <div className="flex items-center gap-4 text-zinc-400">
            <span>Built for creator privacy</span>
            <span aria-hidden="true">•</span>
            <span>0 third-party ad cookies</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
