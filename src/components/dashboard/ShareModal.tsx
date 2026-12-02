'use client'

import { useState, useRef, useSyncExternalStore } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { toast } from 'sonner'
import {
  Copy,
  Check,
  Download,
  Share2,
  ExternalLink
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Profile } from '@/types'
import { copyToClipboard } from '@/lib/utils'

const emptySubscribe = () => () => {}

export function ShareModal({
  profile,
  isOpen,
  onClose
}: {
  profile: Profile | null
  isOpen: boolean
  onClose: () => void
}) {
  const [copied, setCopied] = useState(false)
  const canvasRef = useRef<HTMLDivElement>(null)
  const origin = useSyncExternalStore(
    emptySubscribe,
    () => `${window.location.protocol}//${window.location.host}`,
    () => ''
  )
  const shareUrl = profile?.username && origin ? `${origin}/${profile.username}` : ''

  if (!profile) return null

  const handleCopy = async () => {
    const ok = await copyToClipboard(shareUrl)
    if (ok) {
      setCopied(true)
      toast.success('Link successfully copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    } else {
      toast.error('Failed to copy link.')
    }
  }

  const handleDownloadQR = () => {
    const canvas = canvasRef.current?.querySelector('canvas')
    if (!canvas) {
      toast.error('Failed to download QR Code.')
      return
    }

    try {
      const pngUrl = canvas.toDataURL('image/png')
      const downloadLink = document.createElement('a')
      downloadLink.href = pngUrl
      downloadLink.download = `branch_${profile.username}_qrcode.png`
      document.body.appendChild(downloadLink)
      downloadLink.click()
      document.body.removeChild(downloadLink)
      toast.success('QR Code successfully downloaded!')
    } catch {
      toast.error('An error occurred while downloading the QR Code.')
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md bg-zinc-950 border border-zinc-600 text-zinc-100 rounded-2xl p-6 shadow-2xl">
        <DialogHeader className="items-center text-center">
          <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center mb-2 mx-auto" aria-hidden="true">
            <Share2 className="w-6 h-6 text-zinc-950" />
          </div>
          <DialogTitle className="text-xl font-heading font-bold text-white">
            Share Your Branch
          </DialogTitle>
          <DialogDescription className="text-zinc-300 text-sm text-center max-w-[320px]">
            Share your link to social media or let people scan your unique QR code.
          </DialogDescription>
        </DialogHeader>

        {/* Share Link Row */}
        <div className="w-full flex items-center gap-2 mt-2">
          <label htmlFor="share-profile-url" className="sr-only">Profile share URL</label>
          <Input
            id="share-profile-url"
            readOnly
            value={shareUrl}
            className="flex-1 bg-zinc-900 border-zinc-500 text-white rounded-xl h-11 text-sm font-medium select-all focus-visible:ring-2 focus-visible:ring-emerald-400"
          />
          <Button
            type="button"
            onClick={handleCopy}
            className="rounded-xl bg-zinc-900 border border-zinc-500 hover:bg-zinc-800 text-white font-semibold h-11 px-4 text-sm shrink-0 flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </Button>
        </div>

        {/* Separator */}
        <div className="w-full flex items-center gap-3 my-2">
          <div className="h-[1px] flex-1 bg-white/10" />
          <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Or scan QR</span>
          <div className="h-[1px] flex-1 bg-white/10" />
        </div>

        {/* QR Code Container */}
        <div
          ref={canvasRef}
          className="p-4 bg-white rounded-xl border border-zinc-300 mx-auto flex items-center justify-center"
        >
          <QRCodeCanvas
            value={shareUrl || 'https://branch.bio'}
            size={160}
            level="H"
            includeMargin={false}
            fgColor="#09090b"
            bgColor="#ffffff"
          />
        </div>

        {/* Actions Button Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full mt-2">
          <Button
            type="button"
            onClick={handleDownloadQR}
            className="rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 border border-white font-bold h-11 text-sm flex items-center justify-center gap-2 focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download QR</span>
          </Button>
          <a
            href={shareUrl || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-zinc-900 border border-zinc-500 hover:bg-zinc-800 text-white font-semibold h-11 text-sm flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            <span>Open Profile</span>
          </a>
        </div>
      </DialogContent>
    </Dialog>
  )
}
