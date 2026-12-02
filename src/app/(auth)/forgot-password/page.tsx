'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react'
import { forgotPassword } from '@/app/auth/actions'
import { AuthCard } from '@/components/shared/AuthCard'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { CardContent, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const formData = new FormData(e.currentTarget)
      const result = await forgotPassword(formData)
      if (result?.error) {
        setError(result.error)
      } else if (result?.success) {
        setSent(true)
      }
    } catch {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Reset Password"
      description={
        sent
          ? 'Check your inbox for a password reset link'
          : "Enter your account email and we'll send a reset link"
      }
    >
      <CardContent className="px-6">
        {sent ? (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-400" aria-hidden="true" />
            <p className="text-sm text-zinc-200 max-w-sm leading-relaxed">
              If an account exists for <span className="font-semibold text-white">{email}</span>, a password reset link is on its way.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 w-full pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSent(false)
                  setError(null)
                }}
                className="flex-1 h-11 rounded-xl bg-zinc-950 border-zinc-500 text-zinc-100 hover:bg-zinc-800 text-sm font-semibold cursor-pointer focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                Try another email
              </Button>
              <Link
                href="/login"
                className="flex-1 h-11 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-sm inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                Back to login
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert
                role="alert"
                variant="destructive"
                className="bg-red-500/15 border-red-500/40 text-red-200 rounded-xl flex items-center gap-2"
              >
                <AlertCircle className="h-4 w-4 text-red-400 shrink-0" aria-hidden="true" />
                <AlertDescription className="text-xs font-medium text-red-200">{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-zinc-200 text-sm font-medium">
                Email address
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
                className="h-12 rounded-xl border-zinc-500 bg-zinc-950 text-sm text-white placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-emerald-400"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-base transition-colors border-0 mt-2 cursor-pointer disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span>Sending...</span>
                </span>
              ) : (
                'Send reset link'
              )}
            </Button>
          </form>
        )}
      </CardContent>

      <CardFooter className="flex flex-col items-center border-t border-zinc-800 bg-zinc-950/60 py-4 px-6 mt-2">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-200 hover:text-white transition-colors font-medium min-h-11 px-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to login
        </Link>
      </CardFooter>
    </AuthCard>
  )
}
