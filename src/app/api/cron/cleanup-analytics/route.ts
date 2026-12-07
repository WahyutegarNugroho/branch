import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { extractValidClientIp, timingSafeSecretEqual } from '@/lib/request-security'

export async function POST(request: Request) {
  const authHeader = request.headers.get('authorization') || ''
  const secret = process.env.CRON_SECRET || ''

  if (!secret || !authHeader.startsWith('Bearer ') || !timingSafeSecretEqual(authHeader.slice(7), secret)) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    )
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json(
      { error: 'Missing server configuration' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    )
  }

  const startTime = Date.now()
  const requestIp = extractValidClientIp(request.headers) ?? 'unknown'

  try {
    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false },
    })

    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const { error } = await supabase
      .from('analytics')
      .delete()
      .lt('created_at', thirtyDaysAgo.toISOString())

    const duration = Date.now() - startTime

    if (error) {
      console.error(`[CRON] Analytics cleanup FAILED | ip=${requestIp} | duration=${duration}ms | error=${error.message}`)
      return NextResponse.json(
        { error: 'Analytics cleanup failed' },
        { status: 500, headers: { 'Cache-Control': 'no-store' } }
      )
    }

    console.log(`[CRON] Analytics cleanup SUCCESS | ip=${requestIp} | duration=${duration}ms`)
    return NextResponse.json(
      { success: true, message: 'Old analytics data cleaned up successfully' },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (err: unknown) {
    const duration = Date.now() - startTime
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error(`[CRON] Analytics cleanup ERROR | ip=${requestIp} | duration=${duration}ms | error=${message}`)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    )
  }
}

export const GET = POST
