import Link from 'next/link'
import { LandingNavbar } from '@/components/landing/LandingNavbar'
import { LandingFooter } from '@/components/landing/LandingFooter'

export const metadata = {
  title: 'Terms of Service',
  description: 'Terms governing use of Branch link-in-bio pages, custom domains, and account access.',
}

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans flex flex-col">
      <LandingNavbar />
      <main id="main-content" className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-12 md:py-20">
        <Link
          href="/"
          className="inline-flex items-center min-h-11 text-sm font-medium text-emerald-400 hover:text-emerald-300 mb-6 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          Back to home
        </Link>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-none mb-8 font-heading">
          Terms of Service
        </h1>
        <div className="space-y-6 text-base text-zinc-300 leading-relaxed max-w-[65ch]">
          <p>
            By creating a Branch account or publishing a public profile page, you agree to these terms.
          </p>
          <section className="space-y-2">
            <h2 className="text-xl font-bold text-white font-heading">Your Content</h2>
            <p>
              You retain ownership of the links, text, and media you publish on Branch. You are responsible for ensuring your links and embedded content comply with applicable laws.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-xl font-bold text-white font-heading">Acceptable Use</h2>
            <p>
              Do not use Branch to host phishing links, malware, spam, or abusive content. Accounts violating acceptable use may be suspended.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-xl font-bold text-white font-heading">Custom Domains</h2>
            <p>
              When connecting a custom domain, you must own or have authorization to configure DNS records for that domain.
            </p>
          </section>
        </div>
      </main>
      <LandingFooter />
    </div>
  )
}
