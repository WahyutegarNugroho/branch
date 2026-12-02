'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AlertCircle, Loader2 } from 'lucide-react'
import { signup } from '@/app/auth/actions'
import { AuthCard } from '@/components/shared/AuthCard'
import { PasswordInput } from '@/components/shared/PasswordInput'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { CardContent, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function RegisterForm({ initialUsername }: { initialUsername?: string | null }) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [username, setUsername] = useState(initialUsername || '')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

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
      const result = await signup(formData)
      if (result?.error) {
        setError(result.error)
        setLoading(false)
        return
      }

      if (result?.success) {
        router.push('/dashboard')
        router.refresh()
      }
    } catch (err: unknown) {
      if (
        err instanceof Error &&
        (err.message.includes('NEXT_REDIRECT') ||
          (err as { digest?: string }).digest?.startsWith('NEXT_REDIRECT'))
      ) {
        return
      }
      console.error('Signup error:', err)
      setError('An unexpected error occurred. Please try again.')
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Create an Account"
      description={
        initialUsername
          ? `Claim branch.bio/${initialUsername}`
          : 'Create your Branch page and manage links in one place'
      }
    >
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

          <div className="space-y-1.5">
            <Label htmlFor="username" className="text-zinc-200 text-sm font-medium">
              Username
            </Label>
            <div className="flex items-center rounded-xl border border-zinc-500 bg-zinc-950 focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400 overflow-hidden h-12 px-3.5 transition-colors">
              <span className="text-zinc-300 font-mono text-xs select-none pr-1" aria-hidden="true">
                branch.bio/
              </span>
              <Input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                spellCheck={false}
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                placeholder="yourname"
                aria-describedby="username-help"
                required
                minLength={3}
                maxLength={30}
                className="border-0 bg-transparent text-white focus-visible:ring-0 p-0 h-full text-sm font-medium placeholder:text-zinc-400"
              />
            </div>
            <p id="username-help" className="text-xs text-zinc-300">
              3 to 30 characters using lowercase letters, numbers, hyphens, or underscores.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-zinc-200 text-sm font-medium">
              Email address
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              required
              className="h-12 rounded-xl border-zinc-500 bg-zinc-950 text-sm text-white placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-emerald-400"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-zinc-200 text-sm font-medium">
              Password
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
            <Label htmlFor="confirmPassword" className="text-zinc-200 text-sm font-medium">
              Confirm password
            </Label>
            <PasswordInput
              id="confirmPassword"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              showPassword={showPassword}
              onToggleShow={() => setShowPassword((prev) => !prev)}
              ariaInvalid={!passwordMatch}
              ariaDescribedBy={!passwordMatch ? 'confirm-password-error' : undefined}
            />
            {!passwordMatch && (
              <p
                id="confirm-password-error"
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
                <span>Creating account...</span>
              </span>
            ) : (
              'Sign up'
            )}
          </Button>

          <p className="text-xs text-zinc-300 text-center leading-relaxed pt-1">
            By signing up, you agree to our{' '}
            <Link
              href="/terms"
              className="text-white underline underline-offset-4 hover:text-emerald-400 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              Terms
            </Link>{' '}
            and{' '}
            <Link
              href="/privacy"
              className="text-white underline underline-offset-4 hover:text-emerald-400 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col items-center border-t border-zinc-800 bg-zinc-950/60 py-4 px-6 mt-2">
        <div className="text-sm text-zinc-300">
          Already have an account?{' '}
          <Link
            href="/login"
            className="text-white hover:text-emerald-400 transition-colors font-semibold min-h-11 inline-flex items-center px-1.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            Log in
          </Link>
        </div>
      </CardFooter>
    </AuthCard>
  )
}
