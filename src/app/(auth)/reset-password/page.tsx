'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react'
import { resetPassword } from '@/app/auth/actions'
import { AuthCard } from '@/components/shared/AuthCard'
import { PasswordInput } from '@/components/shared/PasswordInput'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { CardContent, CardFooter } from '@/components/ui/card'
import { Label } from '@/components/ui/label'

export default function ResetPasswordPage() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [needsCurrentPassword, setNeedsCurrentPassword] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const passwordMatch = confirmPassword === '' || password === confirmPassword

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    setLoading(true)
    setError(null)

    try {
      const formData = new FormData(e.currentTarget)
      const result = await resetPassword(formData)
      if (result?.error) {
        if (result.error.toLowerCase().includes('current password')) {
          setNeedsCurrentPassword(true)
        }
        setError(result.error)
        setLoading(false)
      }
    } catch (err: unknown) {
      if (
        err instanceof Error &&
        (err.message.includes('NEXT_REDIRECT') ||
          (err as { digest?: string }).digest?.startsWith('NEXT_REDIRECT'))
      ) {
        return
      }
      setError('An unexpected error occurred. Please request a new reset link.')
      setLoading(false)
    }
  }

  return (
    <AuthCard title="New Password" description="Choose a new password for your account">
      <CardContent className="px-6">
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

          {needsCurrentPassword && (
            <div className="space-y-1.5">
              <Label htmlFor="currentPassword" className="text-zinc-200 text-sm font-medium">
                Current password
              </Label>
              <PasswordInput
                id="currentPassword"
                name="currentPassword"
                autoComplete="current-password"
                placeholder="Enter your current password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                showPassword={showPassword}
                onToggleShow={() => setShowPassword((prev) => !prev)}
              />
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-zinc-200 text-sm font-medium">
              New password
            </Label>
            <PasswordInput
              id="password"
              name="password"
              autoComplete="new-password"
              placeholder="Min. 6 characters"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              showPassword={showPassword}
              onToggleShow={() => setShowPassword((prev) => !prev)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirmNewPassword" className="text-zinc-200 text-sm font-medium">
              Confirm new password
            </Label>
            <PasswordInput
              id="confirmNewPassword"
              name="confirmNewPassword"
              autoComplete="new-password"
              placeholder="Re-enter your new password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              showPassword={showPassword}
              onToggleShow={() => setShowPassword((prev) => !prev)}
              ariaInvalid={!passwordMatch}
              ariaDescribedBy={!passwordMatch ? 'reset-confirm-error' : undefined}
            />
            {!passwordMatch && (
              <p
                id="reset-confirm-error"
                role="alert"
                className="text-red-300 text-xs font-medium flex items-center gap-1.5 pt-0.5"
              >
                <AlertCircle className="h-3.5 w-3.5 text-red-400 shrink-0" aria-hidden="true" />
                Passwords do not match
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-base transition-colors border-0 mt-2 cursor-pointer disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                <span>Resetting...</span>
              </span>
            ) : (
              'Reset password'
            )}
          </Button>
        </form>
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
