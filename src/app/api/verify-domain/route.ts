import { NextResponse } from 'next/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { createClient } from '@/utils/supabase/server'
import { checkRateLimit } from '@/lib/rate-limiter'
import { verifyDomainPayloadSchema, cloudflareDnsResponseSchema } from '@/lib/validations'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const limit = checkRateLimit(`verify-domain:${user.id}`, {
      maxRequests: 15,
      windowMs: 60_000,
    })
    if (!limit.allowed) {
      return NextResponse.json({ error: 'Too many verification attempts. Please wait a minute.' }, { status: 429 })
    }

    const rawBody = await request.json()
    const parsedBody = verifyDomainPayloadSchema.safeParse(rawBody)
    if (!parsedBody.success) {
      return NextResponse.json({ error: parsedBody.error.issues[0].message }, { status: 400 })
    }

    const { domain } = parsedBody.data

    let appHost: string | null = null
    try {
      if (process.env.NEXT_PUBLIC_SITE_URL) {
        appHost = new URL(process.env.NEXT_PUBLIC_SITE_URL).hostname.toLowerCase()
      }
    } catch {
      appHost = null
    }
    if (appHost && domain === appHost) {
      return NextResponse.json({ error: 'This domain is reserved by the platform.' }, { status: 400 })
    }

    const { data: alreadyVerified } = await supabase
      .from('profiles')
      .select('id')
      .eq('custom_domain', domain)
      .eq('domain_verified', true)
      .neq('id', user.id)
      .maybeSingle()

    if (alreadyVerified) {
      return NextResponse.json({ error: 'This domain is already verified by another account.' }, { status: 409 })
    }

    // Check TXT record via DNS-over-HTTPS (Cloudflare)
    const dohUrl = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=TXT`
    const dnsResponse = await fetch(dohUrl, {
      headers: { Accept: 'application/dns-json' },
      signal: AbortSignal.timeout(5000),
    })

    if (!dnsResponse.ok) {
      return NextResponse.json({ error: 'Failed to query DNS records' }, { status: 502 })
    }

    const rawDnsData = await dnsResponse.json()
    const parsedDnsData = cloudflareDnsResponseSchema.safeParse(rawDnsData)
    if (!parsedDnsData.success) {
      return NextResponse.json({ error: 'Invalid DNS response structure' }, { status: 502 })
    }

    const dnsData = parsedDnsData.data
    const expected = `branch-verification=${user.id}`

    let verified = false
    if (dnsData.Answer) {
      for (const answer of dnsData.Answer) {
        if (answer.type === 16) {
          const txtValue = answer.data.replace(/"/g, '')
          if (txtValue === expected) {
            verified = true
            break
          }
        }
      }
    }

    // Fail closed when SUPABASE_SERVICE_ROLE_KEY is missing so DB trigger restrictions are never bypassed
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: 'Domain verification service unavailable' }, { status: 500 })
    }

    const adminClient = createAdminClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false },
    })

    const { error: updateError } = await adminClient
      .from('profiles')
      .update({
        custom_domain: domain,
        domain_verified: verified,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)

    if (updateError) {
      console.error('Domain verification DB update error:', updateError.message)
      return NextResponse.json({ error: 'Failed to update domain verification status' }, { status: 500 })
    }

    return NextResponse.json({
      verified,
      expected,
      domain,
    })
  } catch (err) {
    console.error('Domain verification error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
