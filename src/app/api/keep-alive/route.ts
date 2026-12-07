import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { timingSafeSecretEqual } from '@/lib/request-security'

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization') || ''
  const secret = process.env.CRON_SECRET || ''

  if (!secret || !authHeader.startsWith('Bearer ') || !timingSafeSecretEqual(authHeader.slice(7), secret)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ ok: false, error: 'Server misconfiguration' }, { status: 500 })
    }

    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false },
    })

    const { error } = await supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .limit(1)

    if (error) {
      console.error('[KEEP_ALIVE] DB ping failed:', error.message)
      return NextResponse.json({ ok: false, error: 'Database ping failed' }, { status: 500 })
    }

    console.log('[KEEP_ALIVE] DB ping ok')
    return NextResponse.json({ ok: true })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[KEEP_ALIVE] Error:', message)
    return NextResponse.json({ ok: false, error: 'Internal server error' }, { status: 500 })
  }
}
