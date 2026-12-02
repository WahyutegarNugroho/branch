import React from 'react'
import { Check, X, Zap } from 'lucide-react'

interface ComparisonRow {
  feature: string
  branch: string | boolean
  linktree: string | boolean
  beacons: string | boolean
  note?: string
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    feature: 'Forced Brand Watermarks',
    branch: 'Zero on any plan',
    linktree: 'Forced logo badge',
    beacons: 'Forced logo badge',
    note: 'Your profile highlights your content, not our branding.'
  },
  {
    feature: 'Visitor Privacy & Cookies',
    branch: '0 ad tracking cookies',
    linktree: 'Third-party ad scripts',
    beacons: 'Third-party tracking cookies',
    note: 'Server-side telemetry without invasive cookies or consent popups.'
  },
  {
    feature: 'Animated Canvas Backgrounds',
    branch: '6 Included',
    linktree: false,
    beacons: false,
    note: 'Interactive background effects like aurora, stars, and snowfall.'
  },
  {
    feature: 'Custom Domain Connection',
    branch: true,
    linktree: 'Paid tier only',
    beacons: 'Paid tier only',
    note: 'Connect links.yourdomain.com via a single DNS TXT record.'
  },
  {
    feature: 'Link Scheduling & Auto-Expiry',
    branch: true,
    linktree: 'Paid tier only',
    beacons: 'Paid tier only',
    note: 'Set exact start and expiration dates for launches or sales.'
  },
  {
    feature: 'CSV Data Export',
    branch: true,
    linktree: 'Paid tier only',
    beacons: 'Paid tier only',
    note: 'Download your full visitor and click data anytime.'
  },
]

export function ComparisonSection() {
  return (
    <section id="compare" aria-labelledby="compare-heading" className="scroll-mt-20 py-12 md:py-20 lg:py-28 px-4 sm:px-6 border-t border-white/[0.12]">
      <div className="max-w-6xl mx-auto">
        <div className="max-w-3xl mb-10 md:mb-14 text-left sm:text-center sm:mx-auto">
          <h2 id="compare-heading" className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-none mb-8 font-heading text-balance">
            How Branch compares.
          </h2>
          <p className="text-base lg:text-lg text-zinc-300 leading-relaxed">
            Fair pricing, no forced watermarks, and fast page loads without heavy tracking scripts.
          </p>
        </div>

        {/* Comparison Table (solid surface, no backdrop-blur on data) */}
        <div className="rounded-2xl border border-white/[0.12] bg-zinc-900 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[620px]">
              <thead>
                <tr className="border-b border-white/[0.12] bg-zinc-950">
                  <th scope="col" className="py-5 px-6 text-sm font-semibold text-zinc-300 w-2/5">
                    Feature & Performance Metric
                  </th>
                  <th scope="col" className="py-5 px-6 text-sm font-bold text-emerald-400 bg-emerald-500/10 border-x border-emerald-500/30 w-1/5 font-heading">
                    <div className="flex items-center gap-1.5">
                      <Zap className="w-4 h-4 fill-current" aria-hidden="true" />
                      <span>Branch</span>
                    </div>
                  </th>
                  <th scope="col" className="py-5 px-6 text-sm font-semibold text-zinc-300 w-1/5">
                    Linktree
                  </th>
                  <th scope="col" className="py-5 px-6 text-sm font-semibold text-zinc-300 w-1/5">
                    Beacons
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.08] text-sm">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="hover:bg-white/[0.03] transition-colors">
                    <td className="py-4 px-6">
                      <p className="font-semibold text-white text-base">{row.feature}</p>
                      {row.note && (
                        <p className="text-sm text-zinc-300 mt-1 leading-relaxed">{row.note}</p>
                      )}
                    </td>

                    <td className="py-4 px-6 font-semibold text-white bg-emerald-500/[0.05] border-x border-emerald-500/25">
                      {typeof row.branch === 'boolean' ? (
                        row.branch ? (
                          <span className="inline-flex items-center gap-1.5 text-emerald-400 font-bold">
                            <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />
                            <span>Included</span>
                          </span>
                        ) : (
                          <X className="w-4 h-4 text-zinc-400" aria-label="Not included" />
                        )
                      ) : (
                        <span className="text-emerald-300 font-bold">{row.branch}</span>
                      )}
                    </td>

                    <td className="py-4 px-6 text-zinc-300">
                      {typeof row.linktree === 'boolean' ? (
                        row.linktree ? (
                          <Check className="w-4 h-4 text-zinc-300" aria-label="Included" />
                        ) : (
                          <span className="inline-flex items-center gap-1 text-zinc-400 text-sm">
                            <X className="w-4 h-4 text-zinc-400" aria-hidden="true" />
                            <span>No</span>
                          </span>
                        )
                      ) : (
                        <span>{row.linktree}</span>
                      )}
                    </td>

                    <td className="py-4 px-6 text-zinc-300">
                      {typeof row.beacons === 'boolean' ? (
                        row.beacons ? (
                          <Check className="w-4 h-4 text-zinc-300" aria-label="Included" />
                        ) : (
                          <span className="inline-flex items-center gap-1 text-zinc-400 text-sm">
                            <X className="w-4 h-4 text-zinc-400" aria-hidden="true" />
                            <span>No</span>
                          </span>
                        )
                      ) : (
                        <span>{row.beacons}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm text-zinc-400 px-1">
          <span>Based on publicly documented free-plan capabilities.</span>
          <span className="text-zinc-200 font-medium">Free plan requires no credit card</span>
        </div>
      </div>
    </section>
  )
}
