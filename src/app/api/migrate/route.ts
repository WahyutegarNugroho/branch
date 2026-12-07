import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'
import { requireAuth } from '@/utils/supabase/server'

const MIGRATIONS_DIR = path.join(process.cwd(), 'migrations')

function isSameOriginMutation(request: NextRequest): boolean {
  const secFetchSite = request.headers.get('sec-fetch-site')
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
    return false
  }
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host')
  if (origin && host) {
    try {
      const originUrl = new URL(origin)
      if (originUrl.host.toLowerCase() !== host.split(',')[0].trim().toLowerCase()) {
        return false
      }
    } catch {
      return false
    }
  }
  return true
}

export async function POST(request: NextRequest) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ error: 'Cross-origin migration request rejected' }, { status: 403 })
  }

  const { supabase: userSupabase, user } = await requireAuth()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: profile } = await userSupabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json({ error: 'Missing server configuration' }, { status: 500 })
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  })

  // Check if restricted exec_sql RPC exists
  const { error: rpcError } = await supabase.rpc('exec_sql', { sql: 'SELECT 1' })
  if (rpcError) {
    return NextResponse.json({
      error: 'exec_sql RPC not available. Prefer running CLI migrations via pnpm migrate.',
    }, { status: 400 })
  }

  // Ensure tracking table exists
  const { error: tableError } = await supabase.rpc('exec_sql', {
    sql: `CREATE TABLE IF NOT EXISTS _migrations (
      id SERIAL PRIMARY KEY,
      filename VARCHAR(255) NOT NULL UNIQUE,
      applied_at TIMESTAMPTZ DEFAULT NOW()
    )`,
  })
  if (tableError) {
    return NextResponse.json({ error: 'Failed to verify _migrations table' }, { status: 500 })
  }

  const files = fs.readdirSync(MIGRATIONS_DIR)
    .filter((f: string) => f.endsWith('.sql'))
    .sort()

  const results: { file: string; status: string }[] = []

  for (const file of files) {
    const { data: existing, error: selectError } = await supabase
      .from('_migrations')
      .select('id')
      .eq('filename', file)
      .maybeSingle()

    if (selectError) {
      results.push({ file, status: 'failed' })
      continue
    }

    if (existing) {
      results.push({ file, status: 'skipped' })
      continue
    }

    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf-8')
    const { error } = await supabase.rpc('exec_sql', { sql })

    if (error) {
      console.error(`[api/migrate] Failed ${file}:`, error.message)
      results.push({ file, status: 'failed' })
      continue
    }

    const { error: insertError } = await supabase.from('_migrations').insert({ filename: file })
    if (insertError) {
      console.error(`[api/migrate] Failed tracking ${file}:`, insertError.message)
      results.push({ file, status: 'failed' })
      continue
    }

    results.push({ file, status: 'applied' })
  }

  return NextResponse.json({ results })
}
