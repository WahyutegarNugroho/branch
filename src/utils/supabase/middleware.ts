import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { isValidCustomDomain } from '@/lib/validations'

const RESERVED_PATHS = [
  '/_next',
  '/api',
  '/auth',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/privacy',
  '/terms',
  '/dashboard',
  '/favicon.ico',
]

function isReservedPath(pathname: string): boolean {
  return RESERVED_PATHS.some(p => pathname === p || pathname.startsWith(p + '/'))
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Custom domain routing: check if host matches a registered custom domain
  const host = request.headers.get('host') || ''
  const pathname = request.nextUrl.pathname

  if (!isReservedPath(pathname) && host && !host.startsWith('localhost') && !host.startsWith('127.0.0.1')) {
    const hostWithoutPort = host.split(':')[0].toLowerCase().trim()
    if (isValidCustomDomain(hostWithoutPort)) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('username')
        .ilike('custom_domain', hostWithoutPort)
        .eq('domain_verified', true)
        .maybeSingle()

      if (profile?.username) {
        const url = request.nextUrl.clone()
        url.pathname = pathname === '/' ? `/${profile.username}` : `/${profile.username}${pathname}`
        return NextResponse.rewrite(url)
      }
    }
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register')
  const isDashboard = pathname.startsWith('/dashboard')

  if (!user && isDashboard) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    const redirectResponse = NextResponse.redirect(url)
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie.name, cookie.value, cookie)
    })
    return redirectResponse
  }

  if (user && isAuthPage) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    const redirectResponse = NextResponse.redirect(url)
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie.name, cookie.value, cookie)
    })
    return redirectResponse
  }

  return supabaseResponse
}
