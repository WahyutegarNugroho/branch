'use client'

import Link from 'next/link'
import { Zap } from 'lucide-react'
import { Card, CardHeader, CardDescription } from '@/components/ui/card'

interface AuthCardProps {
  title: string
  description: string
  children: React.ReactNode
  footer?: React.ReactNode
}

export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <Card className="w-full shadow-lg border border-zinc-700 bg-zinc-900 rounded-2xl overflow-hidden">
      <CardHeader className="space-y-3 pb-6 pt-7 text-center">
        <div className="flex justify-center">
          <Link
            href="/"
            aria-label="Branch home"
            className="inline-flex items-center gap-2.5 min-h-11 px-2.5 rounded-xl group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <span
              className="w-8 h-8 rounded-lg bg-white flex items-center justify-center group-hover:scale-105 transition-transform"
              aria-hidden="true"
            >
              <Zap className="w-4 h-4 text-zinc-950 fill-zinc-950" />
            </span>
            <span className="text-lg font-bold tracking-tight text-white font-heading">
              Branch
            </span>
          </Link>
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-white font-heading">
            {title}
          </h1>
          <CardDescription className="text-zinc-300 text-sm">
            {description}
          </CardDescription>
        </div>
      </CardHeader>

      {children}

      {footer && (
        <div className="border-t border-zinc-800 bg-zinc-950/60 py-4 px-6 text-center">
          {footer}
        </div>
      )}
    </Card>
  )
}
