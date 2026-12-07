interface RateLimitEntry {
  count: number
  resetAt: number
}

interface RateLimiterOptions {
  maxRequests: number
  windowMs: number
}

const MAX_ENTRIES_PER_NAMESPACE = 10_000
const namespaces = new Map<string, Map<string, RateLimitEntry>>()

function getNamespaceStore(key: string): Map<string, RateLimitEntry> {
  const sepIdx = key.indexOf(':')
  const ns = sepIdx > 0 ? key.slice(0, sepIdx) : 'default'
  let store = namespaces.get(ns)
  if (!store) {
    store = new Map<string, RateLimitEntry>()
    namespaces.set(ns, store)
  }
  return store
}

function cleanupStore(store: Map<string, RateLimitEntry>, now: number) {
  for (const [key, entry] of store) {
    if (entry.resetAt <= now) {
      store.delete(key)
    }
  }
}

function cleanupAll() {
  const now = Date.now()
  for (const store of namespaces.values()) {
    cleanupStore(store, now)
  }
}

setInterval(cleanupAll, 60_000)

export function checkRateLimit(key: string, options: RateLimiterOptions): { allowed: boolean; retryAfter?: number; remaining: number } {
  const now = Date.now()
  const store = getNamespaceStore(key)
  const entry = store.get(key)

  if (!entry || entry.resetAt <= now) {
    if (store.size >= MAX_ENTRIES_PER_NAMESPACE) {
      cleanupStore(store, now)
      if (store.size >= MAX_ENTRIES_PER_NAMESPACE) {
        const oldestKey = store.keys().next().value
        if (oldestKey !== undefined) store.delete(oldestKey)
      }
    }
    store.set(key, { count: 1, resetAt: now + options.windowMs })
    return { allowed: true, remaining: options.maxRequests - 1 }
  }

  if (entry.count >= options.maxRequests) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000)
    return { allowed: false, retryAfter, remaining: 0 }
  }

  entry.count++
  return { allowed: true, remaining: options.maxRequests - entry.count }
}
