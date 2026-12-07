import { describe, it, expect, vi } from 'vitest'

const mockSignInWithPassword = vi.fn(async () => ({
  error: { message: 'Invalid login credentials' },
}))

vi.mock('@/lib/env', () => ({
  env: {
    NEXT_PUBLIC_SUPABASE_URL: 'https://dummy.supabase.invalid',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: 'dummy-anon-key-not-secret',
  },
}))

vi.mock('@/utils/supabase/server', () => ({
  createClient: vi.fn(async () => ({
    auth: {
      signInWithPassword: mockSignInWithPassword,
    },
  })),
}))

import { login } from '@/app/auth/actions'

vi.mock('next/headers', () => ({
  headers: vi.fn(async () => new Map()),
  cookies: vi.fn(async () => ({
    getAll: () => [],
    set: vi.fn(),
  })),
}))

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
}))

describe('Login action validation and error handling', () => {
  it('handles invalid email gracefully', async () => {
    const fd = new FormData()
    fd.append('email', 'not-an-email')
    fd.append('password', '123456')

    const res = await login(fd)
    expect(res).toEqual({ error: 'Invalid email address' })
  })

  it('handles invalid password gracefully', async () => {
    const fd = new FormData()
    fd.append('email', 'valid@example.com')
    fd.append('password', '123')

    const res = await login(fd)
    expect(res).toEqual({ error: 'Password must be at least 6 characters' })
  })

  it('handles bad credentials from Supabase Auth cleanly', async () => {
    const fd = new FormData()
    fd.append('email', 'nonexistent_user_999@example.com')
    fd.append('password', 'wrongpassword123')

    const res = await login(fd)
    expect(res).toEqual({ error: 'Invalid login credentials' })
    expect(mockSignInWithPassword).toHaveBeenCalledTimes(1)
  })
})
