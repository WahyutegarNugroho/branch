import Link from 'next/link'
import { LandingNavbar } from '@/components/landing/LandingNavbar'
import { LandingFooter } from '@/components/landing/LandingFooter'

export const metadata = {
  title: 'Privacy Policy',
  description: 'How Branch handles account data and server-side link analytics without third-party tracking cookies.',
}

export default function PrivacyPolicyPage() {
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
          Privacy Policy
        </h1>
        <div className="space-y-6 text-base text-zinc-300 leading-relaxed max-w-[65ch]">
          <p>
            Branch collects only the information needed to host your profile page, manage your links, and measure page views and link clicks.
          </p>
          <section className="space-y-2">
            <h2 className="text-xl font-bold text-white font-heading">Account Information</h2>
            <p>
              When you register, we store your email address, chosen username, and the profile content you publish (bio, links, and appearance settings).
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-xl font-bold text-white font-heading">Visitor Analytics</h2>
            <p>
              Public profile visits and link clicks are recorded on our servers without third-party advertising cookies or cross-site tracking scripts.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-xl font-bold text-white font-heading">Data Control</h2>
            <p>
              You can export your analytics data as CSV or update and remove your links at any time from your dashboard.
            </p>
          </section>
        </div>
      </main>
      <LandingFooter />
    </div>
  )
}
