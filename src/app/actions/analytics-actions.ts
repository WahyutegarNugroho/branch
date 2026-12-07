'use server'

import { requireAuth } from '@/utils/supabase/server'
import { analyticsStatsQuerySchema } from '@/lib/validations'

interface AnalyticsRow {
  id: string
  created_at: string
  link_id: string | null
  device: string | null
  referrer: string | null
  country: string | null
  city: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  links: { title: string; url: string } | null
}

const EMPTY_RESPONSE = {
  views: 0,
  clicks: 0,
  ctr: '0.0',
  chartData: [] as Array<{ name: string; views: number; clicks: number }>,
  linkClicks: [] as Array<{ id: string; title: string; clicks: number; url: string }>,
  topReferrers: [] as Array<{ name: string; count: number }>,
  devices: [] as Array<{ name: string; count: number; percentage: number }>,
  topCountries: [] as Array<{ name: string; count: number }>,
  topCities: [] as Array<{ name: string; count: number }>,
  utmCampaigns: [] as Array<{ name: string; views: number; clicks: number }>,
  rawRecords: [] as Array<Record<string, string>>,
  error: undefined as string | undefined,
}

export async function getAnalyticsStats(days?: number, startDate?: string, endDate?: string) {
  const parsed = analyticsStatsQuerySchema.safeParse({ days, startDate, endDate })
  if (!parsed.success) {
    return {
      ...EMPTY_RESPONSE,
      error: parsed.error.issues[0]?.message ?? 'Invalid analytics filter parameters.',
    }
  }

  const { supabase, user } = await requireAuth()
  if (!user) return EMPTY_RESPONSE

  // 1. Build date filters (startDate/endDate validated by schema as real UTC calendar dates)
  const dateGte = parsed.data.startDate && parsed.data.endDate
    ? `${parsed.data.startDate}T00:00:00.000Z`
    : (() => { const c = new Date(); c.setDate(c.getDate() - (parsed.data.days || 7)); return c.toISOString() })()
  const dateLte = parsed.data.startDate && parsed.data.endDate
    ? `${parsed.data.endDate}T23:59:59.999Z`
    : undefined

  // 2. Count views and clicks separately
  let viewsCountQuery = supabase
    .from('analytics')
    .select('*', { count: 'exact', head: true })
    .eq('profile_id', user.id)
    .is('link_id', null)
    .gte('created_at', dateGte)
  let clicksCountQuery = supabase
    .from('analytics')
    .select('*', { count: 'exact', head: true })
    .eq('profile_id', user.id)
    .not('link_id', 'is', null)
    .gte('created_at', dateGte)

  if (dateLte) {
    viewsCountQuery = viewsCountQuery.lte('created_at', dateLte)
    clicksCountQuery = clicksCountQuery.lte('created_at', dateLte)
  }

  const [viewsResult, clicksResult] = await Promise.all([
    viewsCountQuery as unknown as Promise<{ count: number | null; error: unknown }>,
    clicksCountQuery as unknown as Promise<{ count: number | null; error: unknown }>,
  ])

  if (viewsResult.error || clicksResult.error) {
    console.error('Error counting analytics:', viewsResult.error ?? clicksResult.error)
    return { ...EMPTY_RESPONSE, error: 'Failed to load analytics totals.' }
  }

  const views = viewsResult.count ?? 0
  const clicks = clicksResult.count ?? 0
  const ctr = views > 0 ? ((clicks / views) * 100).toFixed(1) : '0.0'

  // 3. Fetch limited dataset for breakdowns (columns only, max 5000 rows)
  let query = supabase
    .from('analytics')
    .select('id, created_at, link_id, device, referrer, country, city, utm_source, utm_medium, utm_campaign, links(title, url)')
    .eq('profile_id', user.id)
    .gte('created_at', dateGte)
    .order('created_at', { ascending: false })
    .limit(5000)
  if (dateLte) query = query.lte('created_at', dateLte)
  const { data, error } = await query as { data: AnalyticsRow[] | null; error: unknown }

  if (error) {
    console.error('Error fetching analytics:', error)
    return { ...EMPTY_RESPONSE, error: 'Failed to load analytics data.' }
  }

  const rows = (data ?? []) as AnalyticsRow[]
  if (rows.length === 0) {
    return EMPTY_RESPONSE
  }

  // 4. Chart data using prototype-safe Map and bounded UTC day iteration
  let start: Date
  let end: Date
  if (parsed.data.startDate && parsed.data.endDate) {
    start = new Date(`${parsed.data.startDate}T00:00:00.000Z`)
    end = new Date(`${parsed.data.endDate}T00:00:00.000Z`)
  } else {
    const now = new Date()
    end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
    start = new Date(end)
    start.setUTCDate(end.getUTCDate() - ((parsed.data.days || 7) - 1))
  }

  const chartMap = new Map<string, { views: number; clicks: number }>()
  const curr = new Date(start)
  while (curr <= end) {
    const dateStr = curr.toISOString().split('T')[0]
    chartMap.set(dateStr, { views: 0, clicks: 0 })
    curr.setUTCDate(curr.getUTCDate() + 1)
  }

  for (const item of rows) {
    const dateStr = new Date(item.created_at).toISOString().split('T')[0]
    const entry = chartMap.get(dateStr)
    if (entry) {
      if (item.link_id === null) entry.views += 1
      else entry.clicks += 1
    }
  }

  const chartData = Array.from(chartMap.entries()).map(([date, counts]) => ({
    name: new Date(`${date}T00:00:00.000Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
    views: counts.views,
    clicks: counts.clicks,
  }))

  // 5. Link clicks breakdown (Map prevents prototype collisions)
  const linkClicksMap = new Map<string, { title: string; clicks: number; url: string }>()
  for (const item of rows) {
    if (item.link_id !== null) {
      const linkId = item.link_id
      let entry = linkClicksMap.get(linkId)
      if (!entry) {
        entry = {
          title: item.links?.title || 'Unknown Link',
          clicks: 0,
          url: item.links?.url || '#',
        }
        linkClicksMap.set(linkId, entry)
      }
      entry.clicks += 1
    }
  }

  const linkClicks = Array.from(linkClicksMap.entries())
    .map(([id, entry]) => ({ id, title: entry.title, clicks: entry.clicks, url: entry.url }))
    .sort((a, b) => b.clicks - a.clicks)

  // 6. Top referrers
  const referrerMap = new Map<string, number>()
  for (const item of rows) {
    let ref = item.referrer || 'Direct'
    if (ref !== 'Direct') {
      try {
        const urlObj = new URL(ref)
        ref = urlObj.hostname.replace(/^www\./, '')
      } catch {
        // keep original
      }
    }
    referrerMap.set(ref, (referrerMap.get(ref) ?? 0) + 1)
  }

  const topReferrers = Array.from(referrerMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  // 7. Device breakdown
  let desktopCount = 0
  let mobileCount = 0
  for (const item of rows) {
    if (item.device === 'mobile') mobileCount++
    else desktopCount++
  }

  const totalDeviceRecords = desktopCount + mobileCount
  const devices = [
    { name: 'Mobile', count: mobileCount, percentage: totalDeviceRecords > 0 ? Math.round((mobileCount / totalDeviceRecords) * 100) : 0 },
    { name: 'Desktop', count: desktopCount, percentage: totalDeviceRecords > 0 ? Math.round((desktopCount / totalDeviceRecords) * 100) : 0 },
  ]

  // 8. Top countries
  const countryMap = new Map<string, number>()
  for (const item of rows) {
    const country = item.country || 'Unknown'
    countryMap.set(country, (countryMap.get(country) ?? 0) + 1)
  }
  const topCountries = Array.from(countryMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  // 9. Top cities
  const cityMap = new Map<string, number>()
  for (const item of rows) {
    const city = item.city || 'Unknown'
    cityMap.set(city, (cityMap.get(city) ?? 0) + 1)
  }
  const topCities = Array.from(cityMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  // 10. UTM campaigns (Map completely eliminates __proto__/constructor mutation)
  const utmMap = new Map<string, { views: number; clicks: number }>()
  for (const item of rows) {
    const campaign = item.utm_campaign || 'Organic'
    let entry = utmMap.get(campaign)
    if (!entry) {
      entry = { views: 0, clicks: 0 }
      utmMap.set(campaign, entry)
    }
    if (item.link_id === null) entry.views += 1
    else entry.clicks += 1
  }
  const utmCampaigns = Array.from(utmMap.entries())
    .map(([name, counts]) => ({ name, views: counts.views, clicks: counts.clicks }))
    .sort((a, b) => (b.views + b.clicks) - (a.views + a.clicks))

  // 11. Raw records for CSV export (limited to 5000)
  const rawRecords = rows.map(item => ({
    id: item.id,
    created_at: item.created_at,
    type: item.link_id ? 'click' : 'view',
    link_title: item.links?.title || 'Profile View',
    link_url: item.links?.url || 'N/A',
    device: item.device || 'desktop',
    referrer: item.referrer || 'Direct',
    country: item.country || 'Unknown',
    city: item.city || 'Unknown',
    utm_source: item.utm_source || '',
    utm_medium: item.utm_medium || '',
    utm_campaign: item.utm_campaign || '',
  }))

  return { views, clicks, ctr, chartData, linkClicks, topReferrers, devices, topCountries, topCities, utmCampaigns, rawRecords, error: undefined }
}
