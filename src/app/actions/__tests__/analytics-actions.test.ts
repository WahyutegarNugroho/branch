import { describe, it, expect, vi } from 'vitest'

const mockRows = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    created_at: new Date().toISOString(),
    link_id: null,
    device: 'desktop',
    referrer: 'https://example.com',
    country: 'ID',
    city: 'Jakarta',
    utm_source: 'test',
    utm_medium: 'social',
    utm_campaign: '__proto__',
    links: null,
  },
]

function createQueryChain(resolvedValue: unknown) {
  const chain: Record<string, unknown> = {}
  const methods = ['select', 'eq', 'is', 'not', 'gte', 'lte', 'order', 'limit']
  for (const m of methods) {
    chain[m] = () => chain
  }
  chain.then = (resolve: (val: unknown) => void) => Promise.resolve(resolvedValue).then(resolve)
  return chain
}

vi.mock('@/utils/supabase/server', () => ({
  requireAuth: vi.fn(async () => ({
    user: { id: 'user-123' },
    supabase: {
      from: () => ({
        select: (_cols: string, opts?: { head?: boolean }) => {
          if (opts?.head) return createQueryChain({ count: 1, error: null })
          return createQueryChain({ data: mockRows, error: null })
        },
      }),
    },
  })),
}))

import { getAnalyticsStats } from '../analytics-actions'

describe('getAnalyticsStats security invariants', () => {
  it('aggregates __proto__ utm_campaign safely via Map without polluting Object.prototype', async () => {
    const res = await getAnalyticsStats(7)
    expect(res.error).toBeUndefined()
    expect(res.utmCampaigns).toEqual([{ name: '__proto__', views: 1, clicks: 0 }])
    expect((({} as Record<string, unknown>).views)).toBeUndefined()
    expect((({} as Record<string, unknown>).clicks)).toBeUndefined()
  })

  it('rejects invalid calendar dates and multi-millennia ranges before looping', async () => {
    const invalidDateRes = await getAnalyticsStats(undefined, '2025-99-99', '2025-99-99')
    expect(invalidDateRes.error).toBeDefined()

    const hugeRangeRes = await getAnalyticsStats(undefined, '0001-01-01', '9999-12-31')
    expect(hugeRangeRes.error).toBeDefined()
  })
})
