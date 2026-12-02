'use client'

import React, { useState } from 'react'
import { usePathname } from 'next/navigation'
import { Smartphone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface DashboardLayoutContentProps {
  children: React.ReactNode
  preview?: React.ReactNode
}

export function DashboardLayoutContent({ children, preview }: DashboardLayoutContentProps) {
  const pathname = usePathname()
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false)

  // Full-width pages without the mobile live preview phone
  const isWidePage = pathname === '/dashboard/analytics' || pathname === '/dashboard/settings'

  if (isWidePage) {
    return (
      <main id="main-content" tabIndex={-1} className="max-w-6xl mx-auto py-8 pb-24 md:pb-8 px-4 sm:px-6 lg:px-8 focus:outline-none">
        {children}
      </main>
    )
  }

  return (
    <div className="max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-[1fr_360px] lg:grid-cols-[1fr_400px] gap-8 md:px-8">
      {/* Left Column - Forms */}
      <main id="main-content" tabIndex={-1} className="py-6 sm:py-8 pb-24 md:pb-8 px-4 md:px-0 min-w-0 focus:outline-none">
        {preview && (
          <div className="md:hidden mb-4 flex justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setMobilePreviewOpen(true)}
              className="h-11 px-4 rounded-xl bg-zinc-900 border-zinc-500 text-zinc-100 hover:bg-zinc-800 text-sm font-semibold inline-flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
            >
              <Smartphone className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span>Preview Page</span>
            </Button>
          </div>
        )}
        {children}
      </main>

      {/* Right Column - Live Preview (Desktop/Tablet) */}
      <aside aria-label="Live Profile Preview" className="hidden md:block bg-zinc-900/30 border-l border-white/[0.12] relative">
        {preview}
      </aside>

      {/* Mobile Live Preview Modal */}
      {preview && (
        <Dialog open={mobilePreviewOpen} onOpenChange={setMobilePreviewOpen}>
          <DialogContent className="max-w-[390px] max-h-[90vh] overflow-y-auto bg-zinc-950 border border-zinc-600 text-zinc-100 rounded-2xl p-4">
            <DialogHeader>
              <DialogTitle className="text-base font-bold text-white text-center">
                Live Page Preview
              </DialogTitle>
            </DialogHeader>
            <div className="flex justify-center overflow-hidden">
              {preview}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
