'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { checkRateLimit } from '@/lib/rate-limiter'
import { extractValidClientIp } from '@/lib/request-security'
import { signupSchema } from '@/lib/validations'
import { z } from 'zod'

const authSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
})

function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

async function getClientIp(): Promise<string> {
  const reqHeaders = await headers()
  return extractValidClientIp(reqHeaders) ?? '127.0.0.1'
}

export async function login(formData: FormData) {
  const clientIp = await getClientIp()
  const isDev = process.env.NODE_ENV === 'development'
  const maxRequests = isDev ? 100 : 10
  const limit = checkRateLimit(`auth:${clientIp}`, { maxRequests, windowMs: 60_000 })
  if (!limit.allowed) {
    return { error: 'Too many requests. Please wait a moment and try again.' }
  }

  const supabase = await createClient()

  const data = {
    email: getFormString(formData, 'email'),
    password: getFormString(formData, 'password'),
  }

  const result = authSchema.safeParse(data)

  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  return { success: true }
}

export async function signup(formData: FormData) {
  const clientIp = await getClientIp()
  const isDev = process.env.NODE_ENV === 'development'
  const maxRequests = isDev ? 100 : 10
  const limit = checkRateLimit(`auth:${clientIp}`, { maxRequests, windowMs: 60_000 })
  if (!limit.allowed) {
    return { error: 'Too many requests. Please wait a moment and try again.' }
  }

  const supabase = await createClient()

  const rawUsername = getFormString(formData, 'username')
  const data = {
    email: getFormString(formData, 'email'),
    password: getFormString(formData, 'password'),
    username: rawUsername ? rawUsername.trim().toLowerCase() : undefined,
  }

  const result = signupSchema.safeParse(data)

  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  // If username provided, verify availability
  if (data.username) {
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', data.username)
      .maybeSingle()

    if (existingProfile) {
      return { error: 'Username is already taken. Please choose another one.' }
    }
  }

  const { data: authData, error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: {
        username: data.username || undefined,
      },
    },
  })

  if (error) {
    return { error: error.message }
  }

  // Persist claimed username directly into the created user profile when an active session exists
  if (authData?.user && authData.session && data.username) {
    const { error: profileUpdateError } = await supabase
      .from('profiles')
      .update({ username: data.username })
      .eq('id', authData.user.id)

    if (profileUpdateError) {
      console.error('[signup] Failed to persist claimed username:', profileUpdateError.message)
    }
  }

  revalidatePath('/', 'layout')
  return { success: true }
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/login')
}

export async function forgotPassword(formData: FormData) {
  const clientIp = await getClientIp()
  const limit = checkRateLimit(`auth:${clientIp}`, { maxRequests: 5, windowMs: 60_000 })
  if (!limit.allowed) {
    return { error: 'Too many requests. Try again later.' }
  }

  const supabase = await createClient()
  const email = getFormString(formData, 'email')

  const result = z.string().email({ message: 'Invalid email address' }).safeParse(email)
  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '')

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
  })

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}

export async function resetPassword(formData: FormData) {
  const clientIp = await getClientIp()
  const limit = checkRateLimit(`auth:${clientIp}`, { maxRequests: 5, windowMs: 60_000 })
  if (!limit.allowed) {
    return { error: 'Too many requests. Try again later.' }
  }

  const supabase = await createClient()
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return { error: 'Your recovery session is missing or expired. Please request a new reset link.' }
  }

  const password = getFormString(formData, 'password')
  const currentPassword = getFormString(formData, 'currentPassword')

  const result = z.string().min(6, { message: 'Password must be at least 6 characters' }).safeParse(password)
  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  // Enforce recovery/OTP session assurance or re-verify currentPassword before password update
  const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
  const methods = (aalData?.currentAuthenticationMethods ?? []).map((entry) =>
    typeof entry === 'string' ? entry : entry.method
  )
  const hasRecoveryAssurance = methods.includes('recovery') || methods.includes('otp')

  if (!hasRecoveryAssurance) {
    if (!currentPassword || !user.email) {
      return {
        error: 'Please enter your current password or open the link from your password reset email.',
      }
    }
    const { error: reauthError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    })
    if (reauthError) {
      return { error: 'Current password is incorrect.' }
    }
  }

  const { error } = await supabase.auth.updateUser({ password })

  if (error) {
    return { error: error.message }
  }

  await supabase.auth.signOut({ scope: 'global' })
  revalidatePath('/', 'layout')
  redirect('/login')
}
