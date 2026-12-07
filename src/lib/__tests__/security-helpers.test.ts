import { describe, it, expect } from 'vitest'
import { escapeCsvCell } from '../analytics-csv'
import { extractValidClientIp, isPublicRoutableIp, timingSafeSecretEqual } from '../request-security'
import { checkRateLimit } from '../rate-limiter'

describe('escapeCsvCell (CSV formula injection defense)', () => {
  it('prefixes formula-triggering characters with an apostrophe', () => {
    expect(escapeCsvCell('=1+1')).toBe('"\'=1+1"')
    expect(escapeCsvCell('+cmd|/C calc')).toBe('"\'+cmd|/C calc"')
    expect(escapeCsvCell('-2+3')).toBe('"\'-2+3"')
    expect(escapeCsvCell('@SUM(A1:A2)')).toBe('"\'@SUM(A1:A2)"')
    expect(escapeCsvCell('\t=1+1')).toBe('"\'\t=1+1"')
    expect(escapeCsvCell('ok\n=1+1')).toBe('"ok\n\'=1+1"')
  })

  it('keeps normal strings properly quoted and escaped', () => {
    expect(escapeCsvCell('Hello "World"')).toBe('"Hello ""World"""')
    expect(escapeCsvCell('google.com')).toBe('"google.com"')
  })
})

describe('request-security helpers', () => {
  it('accepts only syntactically valid IPv4/IPv6 addresses and ignores unverified cf-connecting-ip', () => {
    const validHeaders = new Headers({ 'x-forwarded-for': '203.0.113.5, 10.0.0.1' })
    expect(extractValidClientIp(validHeaders)).toBe('203.0.113.5')

    const unverifiedCfHeaders = new Headers({
      'cf-connecting-ip': '198.51.100.99',
      'x-real-ip': '203.0.113.42',
    })
    expect(extractValidClientIp(unverifiedCfHeaders)).toBe('203.0.113.42')

    const verifiedCfHeaders = new Headers({
      'cf-ray': '8a1234567890-SIN',
      'cf-connecting-ip': '198.51.100.99',
      'x-forwarded-for': '203.0.113.42',
    })
    expect(extractValidClientIp(verifiedCfHeaders)).toBe('198.51.100.99')

    const spoofedHeaders = new Headers({
      'cf-connecting-ip': '1.2.3.4/../../admin',
      'x-forwarded-for': 'not-an-ip',
    })
    expect(extractValidClientIp(spoofedHeaders)).toBeNull()
  })

  it('blocks private, loopback, link-local, ULA, and IPv4-mapped private IPv6 addresses', () => {
    expect(isPublicRoutableIp('8.8.8.8')).toBe(true)
    expect(isPublicRoutableIp('127.0.0.1')).toBe(false)
    expect(isPublicRoutableIp('10.0.0.5')).toBe(false)
    expect(isPublicRoutableIp('172.16.0.1')).toBe(false)
    expect(isPublicRoutableIp('192.168.1.1')).toBe(false)
    expect(isPublicRoutableIp('169.254.169.254')).toBe(false)
    expect(isPublicRoutableIp('::1')).toBe(false)
    expect(isPublicRoutableIp('0:0:0:0:0:0:0:1')).toBe(false)
    expect(isPublicRoutableIp('fe80::1')).toBe(false)
    expect(isPublicRoutableIp('febf::1')).toBe(false)
    expect(isPublicRoutableIp('ff02::1')).toBe(false)
    expect(isPublicRoutableIp('::ffff:172.16.0.1')).toBe(false)
    expect(isPublicRoutableIp('::ffff:100.64.0.1')).toBe(false)
    expect(isPublicRoutableIp('::ffff:c0a8:0101')).toBe(false)
    expect(isPublicRoutableIp('::ffff:0808:0808')).toBe(true)
  })

  it('compares bearer secrets in constant time', () => {
    expect(timingSafeSecretEqual('super-secret', 'super-secret')).toBe(true)
    expect(timingSafeSecretEqual('super-secret', 'super-secrex')).toBe(false)
    expect(timingSafeSecretEqual('short', 'longer')).toBe(false)
  })

  it('isolates rate-limit eviction across namespaces', () => {
    const authKey = 'auth:203.0.113.77'
    expect(checkRateLimit(authKey, { maxRequests: 1, windowMs: 60_000 }).allowed).toBe(true)
    expect(checkRateLimit(authKey, { maxRequests: 1, windowMs: 60_000 }).allowed).toBe(false)

    for (let i = 0; i < 10_050; i++) {
      checkRateLimit(`analytics-ip:198.51.${Math.floor(i / 256)}.${i % 256}`, {
        maxRequests: 100,
        windowMs: 60_000,
      })
    }

    expect(checkRateLimit(authKey, { maxRequests: 1, windowMs: 60_000 }).allowed).toBe(false)
  })
})
