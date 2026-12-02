'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AlertCircle, Loader2 } from 'lucide-react'
import { login } from '@/app/auth/actions'
import { AuthCard } from '@/components/shared/AuthCard'
import { PasswordInput } from '@/components/shared/PasswordInput'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { CardContent, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const formData = new FormData(e.currentTarget)
      const result = await login(formData)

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
      console.error('Login error:', err)
      setError('An unexpected error occurred. Please try again.')
      setLoading(false)
    }
  }

  return (
    <AuthCard title="Welcome Back" description="Log in to manage your digital presence">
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
            <div className="flex justify-between items-center gap-2">
              <Label htmlFor="password" className="text-zinc-200 text-sm font-medium">
                Password
              </Label>
              <Link
                href="/forgot-password"
                className="text-xs sm:text-sm text-zinc-200 hover:text-white underline-offset-4 hover:underline min-h-11 inline-flex items-center px-1.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              id="password"
              name="password"
              autoComplete="current-password"
              required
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
                <span>Signing in...</span>
              </span>
            ) : (
              'Log in'
            )}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col items-center border-t border-zinc-800 bg-zinc-950/60 py-4 px-6 mt-2">
        <div className="text-sm text-zinc-300">
          Don&apos;t have an account?{' '}
          <Link
            href="/register"
            className="text-white hover:text-emerald-400 transition-colors font-semibold min-h-11 inline-flex items-center px-1.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            Sign up
          </Link>
        </div>
      </CardFooter>
    </AuthCard>
  )
}
