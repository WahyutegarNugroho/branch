import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

const ALLOWED_NEXT_PATHS = new Set(['/reset-password', '/dashboard'])

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get('code')
  const rawNext = searchParams.get('next') || '/reset-password'
  const safeNext = ALLOWED_NEXT_PATHS.has(rawNext) ? rawNext : '/reset-password'

  if (!code) {
    return NextResponse.redirect(`${origin}/forgot-password?error=missing_code`)
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    return NextResponse.redirect(`${origin}/forgot-password?error=invalid_or_expired_link`)
  }

  return NextResponse.redirect(`${origin}${safeNext}`)
}
