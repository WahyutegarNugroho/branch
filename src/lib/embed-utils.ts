export interface EmbedInfo {
  type: string
  embedUrl: string
  height: number
}

const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'])
const SPOTIFY_HOSTS = new Set(['open.spotify.com'])
const SOUNDCLOUD_HOSTS = new Set(['soundcloud.com', 'www.soundcloud.com', 'm.soundcloud.com'])
const TIKTOK_HOSTS = new Set(['tiktok.com', 'www.tiktok.com', 'm.tiktok.com'])

const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{6,32}$/
const SPOTIFY_TYPES = new Set(['track', 'album', 'playlist', 'episode', 'show', 'artist'])
const SPOTIFY_ID_REGEX = /^[A-Za-z0-9]{10,40}$/
const TIKTOK_ID_REGEX = /^\d{5,30}$/

export function parseEmbedUrl(url: string, compact?: boolean): EmbedInfo | null {
  try {
    const cleanUrl = url.trim()
    if (!cleanUrl) return null

    const parsed = new URL(cleanUrl)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null
    }

    const host = parsed.hostname.toLowerCase()
    const h = (full: number, _compact?: number) => compact ? (_compact ?? Math.round(full * 0.75)) : full

    // 1. YouTube
    if (YOUTUBE_HOSTS.has(host)) {
      let videoId = ''
      const segments = parsed.pathname.split('/').filter(Boolean)

      if (host === 'youtu.be') {
        videoId = segments[0] || ''
      } else if (segments[0] === 'shorts' || segments[0] === 'embed') {
        videoId = segments[1] || ''
      } else if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v') || ''
      }

      if (YOUTUBE_ID_REGEX.test(videoId)) {
        return {
          type: 'youtube',
          embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`,
          height: h(215, 160),
        }
      }
      return null
    }

    // 2. Spotify
    if (SPOTIFY_HOSTS.has(host)) {
      const parts = parsed.pathname.split('/').filter(Boolean)
      const type = parts[0] || ''
      const id = parts[1] || ''
      if (SPOTIFY_TYPES.has(type) && SPOTIFY_ID_REGEX.test(id)) {
        return {
          type: 'spotify',
          embedUrl: `https://open.spotify.com/embed/${encodeURIComponent(type)}/${encodeURIComponent(id)}`,
          height: type === 'track' ? 80 : h(352, 160),
        }
      }
      return null
    }

    // 3. SoundCloud
    if (SOUNDCLOUD_HOSTS.has(host)) {
      const segments = parsed.pathname.split('/').filter(Boolean)
      if (segments.length >= 2) {
        return {
          type: 'soundcloud',
          embedUrl: `https://w.soundcloud.com/player/?url=${encodeURIComponent(parsed.toString())}&color=%23ff5500&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`,
          height: h(166, 120),
        }
      }
      return null
    }

    // 4. TikTok
    if (TIKTOK_HOSTS.has(host)) {
      const match = parsed.pathname.match(/\/video\/(\d+)(?:\/|$)/)
      const videoId = match ? match[1] : ''
      if (TIKTOK_ID_REGEX.test(videoId)) {
        return {
          type: 'tiktok',
          embedUrl: `https://www.tiktok.com/embed/v2/${encodeURIComponent(videoId)}`,
          height: h(575, 180),
        }
      }
      return null
    }
  } catch {
    return null
  }
  return null
}
