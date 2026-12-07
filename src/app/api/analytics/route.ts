import { NextResponse, after } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { checkRateLimit } from '@/lib/rate-limiter'
import { analyticsPayloadSchema, ipGeoResponseSchema } from '@/lib/validations'
import { extractValidClientIp, isPublicRoutableIp } from '@/lib/request-security'

function getClientIp(request: Request): string {
  return extractValidClientIp(request.headers) ?? 'unknown'
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.json()
    const parsedBody = analyticsPayloadSchema.safeParse(rawBody)

    if (!parsedBody.success) {
      return NextResponse.json({ error: parsedBody.error.issues[0].message }, { status: 400 })
    }

    const { profile_id, link_id, referrer, utm_source, utm_medium, utm_campaign } = parsedBody.data

    // Rate limiting per IP (isolated under analytics-ip namespace)
    const clientIp = getClientIp(request)
    const ipLimit = checkRateLimit(`analytics-ip:${clientIp}`, { maxRequests: 100, windowMs: 60_000 })
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Try again later.' },
        { status: 429, headers: { 'Retry-After': String(ipLimit.retryAfter) } }
      )
    }

    // Partition per-profile rate limit by visitor IP so one caller cannot blind another visitor's analytics
    const visitorProfileLimit = checkRateLimit(`analytics-vp:${profile_id}:${clientIp}`, {
      maxRequests: 30,
      windowMs: 60_000,
    })
    if (!visitorProfileLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests for this profile.' },
        { status: 429, headers: { 'Retry-After': String(visitorProfileLimit.retryAfter) } }
      )
    }

    // Broad per-profile ceiling against distributed spikes
    const profileAggLimit = checkRateLimit(`analytics-profile:${profile_id}`, {
      maxRequests: 300,
      windowMs: 60_000,
    })
    if (!profileAggLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests for this profile.' },
        { status: 429, headers: { 'Retry-After': String(profileAggLimit.retryAfter) } }
      )
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: 'Analytics service unavailable' }, { status: 500 })
    }

    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false },
    })

    const { data: existingProfile, error: profileErr } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', profile_id)
      .maybeSingle()

    if (profileErr || !existingProfile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Verify link_id belongs to the target profile_id before writing with service role
    if (link_id) {
      const { data: ownedLink, error: linkErr } = await supabase
        .from('links')
        .select('id')
        .eq('id', link_id)
        .eq('profile_id', profile_id)
        .maybeSingle()

      if (linkErr || !ownedLink) {
        return NextResponse.json({ error: 'Invalid link reference' }, { status: 400 })
      }
    }

    const userAgent = request.headers.get('user-agent') || ''
    const isMobile = /mobile/i.test(userAgent)
    const device = isMobile ? 'mobile' : 'desktop'

    const { data: inserted, error } = await supabase
      .from('analytics')
      .insert([{
        profile_id,
        link_id: link_id || null,
        device,
        referrer: referrer || null,
        country: null,
        city: null,
        utm_source: utm_source || null,
        utm_medium: utm_medium || null,
        utm_campaign: utm_campaign || null,
      }])
      .select('id')
      .single()

    if (error || !inserted) {
      console.error('Analytics insert error:', error?.message)
      return NextResponse.json({ error: 'Failed to record analytics event' }, { status: 500 })
    }

    const insertedId = inserted.id as string

    if (isPublicRoutableIp(clientIp)) {
      after(async () => {
        try {
          const res = await fetch(
            `https://ip-api.com/json/${encodeURIComponent(clientIp)}?fields=status,country,city`,
            { signal: AbortSignal.timeout(2000) }
          )
          const rawGeo = await res.json()
          const parsedGeo = ipGeoResponseSchema.safeParse(rawGeo)
          if (parsedGeo.success && parsedGeo.data.status === 'success') {
            await supabase
              .from('analytics')
              .update({
                country: parsedGeo.data.country || null,
                city: parsedGeo.data.city || null,
              })
              .eq('id', insertedId)
          }
        } catch (err) {
          console.error('IP Geolocation enrichment error:', err)
        }
      })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
