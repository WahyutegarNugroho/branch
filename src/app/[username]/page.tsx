import { notFound } from 'next/navigation'
import { AnimatedProfile } from '@/components/public/AnimatedProfile'
import { Metadata } from 'next'
import Script from 'next/script'
import { getCachedProfileByUsername } from '@/lib/data-loaders'
import { Link as LinkType } from '@/types'
import { profileFontVariables } from '@/lib/fonts'
import {
  getSafeCssUrl,
  getSafeHttpUrl,
  isSafeBgColor,
  isValidGaMeasurementId,
  isValidMetaPixelId,
  isValidTiktokPixelId,
} from '@/lib/validations'

// Force dynamic rendering to ensure real-time updates and bypass caching
export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params
  const { data: profile } = await getCachedProfileByUsername(username)

  if (!profile) {
    return {
      title: 'Profile Not Found'
    }
  }

  const name = profile.full_name || `@${profile.username}`
  const seoTitle = profile.seo_title || name
  const seoDescription = profile.seo_description || profile.bio || `Connect with ${name} on Branch. View their curated links, media, and social networks.`
  const safeOgImage = getSafeHttpUrl(profile.avatar_url)

  return {
    title: seoTitle,
    description: seoDescription,
    openGraph: {
      title: `${seoTitle} | Branch`,
      description: seoDescription,
      type: "profile",
      username: profile.username,
      images: safeOgImage ? [{ url: safeOgImage, alt: name }] : []
    },
    twitter: {
      card: 'summary',
      title: `${seoTitle} | Branch`,
      description: seoDescription,
      images: safeOgImage ? [safeOgImage] : []
    }
  }
}

export default async function PublicProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const { data: profile, error: profileError } = await getCachedProfileByUsername(username)

  if (profileError || !profile) {
    notFound()
  }

  // links are fetched in a single preloaded query via relations links(*) in getCachedProfileByUsername
  const links = profile.links || []

  // Construct background styling
  const bgStyle: React.CSSProperties = {}
  let bgClass = "min-h-screen w-full relative flex flex-col items-center py-16 px-4 overflow-hidden"

  const safeBgColor = isSafeBgColor(profile.bg_color) ? profile.bg_color : null

  if (profile.bg_type === 'solid') {
    bgStyle.backgroundColor = safeBgColor || '#09090b' // Default to zinc-950
  } else if (profile.bg_type === 'gradient') {
    bgStyle.background = safeBgColor || 'linear-gradient(to bottom, #ec4899, #f97316)'
  } else if (profile.bg_type === 'image' && profile.bg_image_url) {
    const safeBgImage = getSafeCssUrl(profile.bg_image_url)
    if (safeBgImage) {
      bgStyle.backgroundImage = `url("${safeBgImage}")`
      bgStyle.backgroundSize = 'cover'
      bgStyle.backgroundPosition = 'center'
      bgStyle.backgroundRepeat = 'no-repeat'
      bgClass += " bg-cover bg-center bg-no-repeat"
    }
    if (safeBgColor) {
      bgStyle.backgroundColor = safeBgColor
    }
  } else if (profile.bg_type === 'video') {
    bgStyle.backgroundColor = '#09090b'
  } else {
    // Default modern fallback
    bgStyle.backgroundColor = '#09090b'
  }

  // Filter links based on active valid_from and valid_until schedules
  const now = new Date()
  const visibleLinks = (links as LinkType[] || []).filter(link => {
    if (!link.is_active) return false
    if (link.valid_from) {
      const fromDate = new Date(link.valid_from)
      if (now < fromDate) return false
    }
    if (link.valid_until) {
      const untilDate = new Date(link.valid_until)
      if (now > untilDate) return false
    }
    return true
  })

  const safeGaId = isValidGaMeasurementId(profile.ga_measurement_id)
    ? profile.ga_measurement_id.trim()
    : null
  const safeMetaPixelId = isValidMetaPixelId(profile.meta_pixel_id)
    ? profile.meta_pixel_id.trim()
    : null
  const safeTiktokPixelId = isValidTiktokPixelId(profile.tiktok_pixel_id)
    ? profile.tiktok_pixel_id.trim()
    : null

  // Strip raw nested links (scheduled/expired) and internal columns before passing props to Client Component
  const publicProfile = {
    ...profile,
    role: 'user' as const,
  }
  const strippedKeys = [
    'links',
    'plan',
    'custom_domain',
    'domain_verified',
    'meta_pixel_id',
    'tiktok_pixel_id',
    'ga_measurement_id',
  ]
  for (const key of strippedKeys) {
    delete (publicProfile as Record<string, unknown>)[key]
  }

  return (
    <>
      {/* 1. Google Analytics Integration */}
      {safeGaId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(safeGaId)}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', ${JSON.stringify(safeGaId)});
            `}
          </Script>
        </>
      )}

      {/* 2. Facebook Meta Pixel Integration */}
      {safeMetaPixelId && (
        <Script id="facebook-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', ${JSON.stringify(safeMetaPixelId)});
            fbq('track', 'PageView');
          `}
        </Script>
      )}

      {/* 3. TikTok Pixel Integration */}
      {safeTiktokPixelId && (
        <Script id="tiktok-pixel" strategy="afterInteractive">
          {`
            !function (w, d, t) {
              w.TiktokSdkObject=t;var tt=w[t]=w[t]||[];tt.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],tt.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<tt.methods.length;i++)tt.setAndDefer(tt,tt.methods[i]);tt.instance=function(t){for(var e=tt._i[t]||[],n=0;n<tt.methods.length;n++)tt.setAndDefer(e,tt.methods[n]);return e},tt.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";tt._i=tt._i||{},tt._i[e]=[],tt._i[e]._u=i,tt._t=tt._t||{},tt._t[e]=+new Date,tt._o=tt._o||{},tt._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=i;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
              tt.load(${JSON.stringify(safeTiktokPixelId)});
              tt.page();
            }(window, document, 'ttq');
          `}
        </Script>
      )}

      <div className={profileFontVariables}>
        <AnimatedProfile 
          profile={publicProfile} 
          links={visibleLinks} 
          bgClass={bgClass} 
          bgStyle={bgStyle} 
        />
      </div>
    </>
  )
}
