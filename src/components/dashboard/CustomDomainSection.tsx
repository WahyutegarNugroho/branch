'use client'

import { useState } from 'react'
import { AlertTriangle, Check, Clock, Copy, Globe, Loader2, Server, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { copyToClipboard } from '@/lib/utils'

interface CustomDomainSectionProps {
  profileId?: string
  customDomain: string
  domainVerified: boolean
  verifying: boolean
  verifyError: string | null
  onDomainChange: (value: string) => void
  onVerify: () => void
}

export function CustomDomainSection({
  profileId,
  customDomain,
  domainVerified,
  verifying,
  verifyError,
  onDomainChange,
  onVerify,
}: CustomDomainSectionProps) {
  const [copiedRecord, setCopiedRecord] = useState<'cname' | 'txt' | null>(null)
  const cleanDomain = customDomain.toLowerCase().trim()
  const txtValue = `branch-verification=${profileId || 'YOUR_USER_ID'}`

  const handleCopyRecord = async (type: 'cname' | 'txt', value: string) => {
    const ok = await copyToClipboard(value)
    if (ok) {
      setCopiedRecord(type)
      toast.success(`${type.toUpperCase()} record value copied.`)
      setTimeout(() => setCopiedRecord(null), 2000)
    } else {
      toast.error('Unable to copy DNS value.')
    }
  }

  return (
    <Card className="border-zinc-700 bg-zinc-900 shadow-sm rounded-xl">
      <CardHeader>
        <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
          <Globe className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          Custom Domain Integration
        </CardTitle>
        <CardDescription className="text-zinc-300 text-sm">
          Point your own domain or subdomain (such as bio.yourname.com) to your profile page.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="custom-domain-input" className="text-sm font-medium text-zinc-200">
            Custom Domain Name
          </Label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="flex-1 relative">
              <Input
                id="custom-domain-input"
                name="custom_domain"
                placeholder="bio.yourname.com"
                value={customDomain}
                onChange={(e) => onDomainChange(e.target.value)}
                className="h-11 bg-zinc-950 border-zinc-500 rounded-xl text-sm text-white placeholder:text-zinc-400 pr-10 focus-visible:ring-2 focus-visible:ring-emerald-400"
              />
              {domainVerified && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2" aria-hidden="true">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                </div>
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={onVerify}
              disabled={verifying || !cleanDomain}
              className="h-11 px-5 bg-zinc-950 border-zinc-500 text-zinc-100 hover:bg-zinc-800 hover:text-white rounded-xl text-sm font-semibold shrink-0 cursor-pointer disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {verifying ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                  Verifying...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 mr-2" aria-hidden="true" />
                  Verify DNS
                </>
              )}
            </Button>
          </div>

          {cleanDomain && (
            <p
              className={`text-xs flex items-center gap-1.5 pt-1 ${
                domainVerified ? 'text-emerald-400' : 'text-zinc-300'
              }`}
            >
              {domainVerified ? (
                <>
                  <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="font-semibold">Verified</span>
                  <span>
                    — active at <span className="underline">https://{cleanDomain}</span>
                  </span>
                </>
              ) : (
                <>
                  <Clock className="w-4 h-4 shrink-0 text-zinc-300" aria-hidden="true" />
                  <span>
                    Pending DNS verification — target URL:{' '}
                    <span className="underline text-zinc-100">https://{cleanDomain}</span>
                  </span>
                </>
              )}
            </p>
          )}

          {verifyError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 flex items-start gap-2.5 text-xs text-red-200 mt-2"
            >
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{verifyError}</span>
            </div>
          )}
        </div>

        {/* DNS Instructions Panel */}
        <div className="bg-zinc-950 p-4 sm:p-5 rounded-xl border border-zinc-700 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
            <Server className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            DNS Configuration Records
          </div>
          <p className="text-xs text-zinc-300 leading-relaxed">
            Add both DNS records below at your domain provider (such as Cloudflare, Namecheap, or Niagahoster):
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono text-zinc-200">
              <thead>
                <tr className="border-b border-zinc-700 text-zinc-300 font-semibold">
                  <th scope="col" className="pb-2 pr-3">
                    Type
                  </th>
                  <th scope="col" className="pb-2 pr-3">
                    Host / Name
                  </th>
                  <th scope="col" className="pb-2 pr-3">
                    Value / Target
                  </th>
                  <th scope="col" className="pb-2 text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                <tr>
                  <td className="py-3 pr-3 font-semibold text-zinc-100">CNAME</td>
                  <td className="py-3 pr-3 text-zinc-300">@ or subdomain (e.g. bio)</td>
                  <td className="py-3 pr-3 text-white break-all">cname.branch.bio</td>
                  <td className="py-2 text-right">
                    <button
                      type="button"
                      onClick={() => void handleCopyRecord('cname', 'cname.branch.bio')}
                      aria-label="Copy CNAME target value"
                      className="h-11 px-3 rounded-lg border border-zinc-600 bg-zinc-900 hover:bg-zinc-800 text-zinc-100 font-sans text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                    >
                      {copiedRecord === 'cname' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {copiedRecord === 'cname' ? 'Copied' : 'Copy'}
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-3 font-semibold text-emerald-400">TXT</td>
                  <td className="py-3 pr-3 text-zinc-300">@ or your subdomain</td>
                  <td className="py-3 pr-3 text-emerald-300 break-all">{txtValue}</td>
                  <td className="py-2 text-right">
                    <button
                      type="button"
                      onClick={() => void handleCopyRecord('txt', txtValue)}
                      aria-label="Copy TXT verification record"
                      className="h-11 px-3 rounded-lg border border-zinc-600 bg-zinc-900 hover:bg-zinc-800 text-zinc-100 font-sans text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                    >
                      {copiedRecord === 'txt' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {copiedRecord === 'txt' ? 'Copied' : 'Copy'}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="p-3.5 bg-zinc-900 rounded-xl border border-zinc-700 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-zinc-200 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs text-zinc-300 leading-relaxed">
              <strong className="text-white">DNS propagation note:</strong> New DNS records usually take 1 to 24 hours to propagate worldwide before verification succeeds.
            </p>
          </div>

          {domainVerified && (
            <div className="p-3.5 bg-emerald-500/15 rounded-xl border border-emerald-500/40 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs text-emerald-200 leading-relaxed">
                <strong className="text-emerald-100">Domain verified:</strong> Your custom domain is active and routing traffic to your profile.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
