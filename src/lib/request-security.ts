import { createHash, timingSafeEqual } from 'node:crypto'
import { isIP } from 'node:net'

interface HeaderSource {
  get(name: string): string | null
}

/**
 * Extract a syntactically valid IPv4/IPv6 client address from proxy headers.
 * Prefers platform-verified headers (`x-vercel-forwarded-for`, `x-real-ip`)
 * and trusts `cf-connecting-ip` only when Cloudflare `cf-ray` header is present.
 */
export function extractValidClientIp(headers: HeaderSource): string | null {
  const hasCloudflareRay = Boolean(headers.get('cf-ray'))
  const candidates = [
    headers.get('x-vercel-forwarded-for')?.split(',')[0],
    headers.get('x-real-ip'),
    hasCloudflareRay ? headers.get('cf-connecting-ip') : null,
    headers.get('x-forwarded-for')?.split(',')[0],
  ]

  for (const candidate of candidates) {
    const cleaned = candidate?.trim()
    if (cleaned && isIP(cleaned) !== 0) {
      return cleaned
    }
  }

  return null
}

function isPublicIpv4(ip: string): boolean {
  const parts = ip.split('.').map(Number)
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return false
  const [a, b] = parts
  if (a === 0 || a === 10 || a === 127) return false
  if (a === 100 && b >= 64 && b <= 127) return false
  if (a === 169 && b === 254) return false
  if (a === 172 && b >= 16 && b <= 31) return false
  if (a === 192 && b === 168) return false
  if (a === 192 && b === 0 && (parts[1] === 0 || parts[1] === 2)) return false
  if (a >= 224) return false
  return true
}

/** Return true only for globally routable public IPs (excludes loopback, RFC1918, link-local, CGNAT, ULA, and IPv4-mapped private IPv6). */
export function isPublicRoutableIp(ip: string | null | undefined): ip is string {
  if (!ip) return false
  const version = isIP(ip)
  if (version === 0) return false

  if (version === 4) {
    return isPublicIpv4(ip)
  }

  const lower = ip.toLowerCase()

  // Handle dotted-quad IPv4-mapped IPv6 (e.g. ::ffff:172.16.0.1)
  if (lower.startsWith('::ffff:')) {
    const mapped = lower.slice(7)
    if (isIP(mapped) === 4) {
      return isPublicIpv4(mapped)
    }
    // Hex form ::ffff:xxxx:xxxx
    const hexParts = mapped.split(':')
    if (hexParts.length === 2 && hexParts.every((h) => /^[0-9a-f]{1,4}$/.test(h))) {
      const hi = parseInt(hexParts[0], 16)
      const lo = parseInt(hexParts[1], 16)
      const ipv4 = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`
      return isPublicIpv4(ipv4)
    }
    return false
  }

  // Unspecified or loopback in compressed/uncompressed forms
  if (/^(0+:){0,7}:?0*1?$/.test(lower) || lower === '::' || lower === '::1') {
    return false
  }

  // Block ULA (fc00::/7), link-local (fe80::/10), and multicast (ff00::/8)
  const firstGroup = parseInt(lower.split(':')[0] || '0', 16)
  if (!Number.isNaN(firstGroup)) {
    if ((firstGroup & 0xfe00) === 0xfc00) return false
    if ((firstGroup & 0xffc0) === 0xfe80) return false
    if ((firstGroup & 0xff00) === 0xff00) return false
  }

  return true
}

/** Constant-time digest comparison for bearer secrets without length-leak early returns. */
export function timingSafeSecretEqual(a: string, b: string): boolean {
  const digestA = createHash('sha256').update(a, 'utf8').digest()
  const digestB = createHash('sha256').update(b, 'utf8').digest()
  return timingSafeEqual(digestA, digestB) && a.length === b.length
}
