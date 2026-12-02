'use client'

import Image from 'next/image'
import {
  FaInstagram,
  FaYoutube,
  FaGithub,
  FaLinkedin,
  FaWhatsapp,
  FaTiktok,
  FaEnvelope
} from 'react-icons/fa'
import { FaXTwitter } from 'react-icons/fa6'
import { Images } from 'lucide-react'
import { LinkButton } from '@/components/public/LinkButton'
import { EmptyState } from '@/components/ui/empty-state'
import { parseEmbedUrl } from '@/lib/embed-utils'
import type { Profile, Link, LinkImage } from '@/types'

const socialsIconMap: Record<string, React.ComponentType<{ size?: number }>> = {
  instagram: FaInstagram,
  twitter: FaXTwitter,
  tiktok: FaTiktok,
  youtube: FaYoutube,
  github: FaGithub,
  linkedin: FaLinkedin,
  whatsapp: FaWhatsapp,
  email: FaEnvelope,
}

export function LivePreviewSocialRow({
  profile,
  className,
}: {
  profile?: Partial<Profile> | null
  className?: string
}) {
  if (!profile?.social_links || typeof profile.social_links !== 'object') return null
  const keys = Object.keys(profile.social_links)
  if (keys.length === 0) return null

  return (
    <div className={`flex flex-wrap items-center justify-center gap-2.5 z-10 ${className || ''}`}>
      {keys.map((key) => {
        const socialLinksRecord = profile.social_links as Record<string, string>
        const url = socialLinksRecord[key]
        if (!url) return null
        const IconComponent = socialsIconMap[key]
        if (!IconComponent) return null

        return (
          <div
            key={key}
            className={`w-7 h-7 flex items-center justify-center ${
              profile?.social_style === 'outline'
                ? 'bg-transparent border border-white/40 text-white rounded-full'
                : profile?.social_style === 'square'
                ? 'bg-black/40 border border-white/20 text-white rounded-lg'
                : profile?.social_style === 'minimal'
                ? 'bg-transparent border-0 text-white'
                : 'rounded-full bg-black/40 border border-white/20 text-white'
            }`}
            style={{ color: profile?.text_color || '#ffffff' }}
          >
            <IconComponent size={14} />
          </div>
        )
      })}
    </div>
  )
}

export function LivePreviewLinkItem({
  link,
  profile,
}: {
  link: Link
  profile?: Partial<Profile> | null
}) {
  if (link.link_type === 'header') {
    return (
      <div className={`w-full text-center py-2 mt-4 first:mt-1 select-none ${profile?.layout_type === 'grid' ? 'col-span-2' : ''}`}>
        <p
          style={{ color: link.text_color || undefined }}
          className="text-xs font-extrabold tracking-wider uppercase text-white/95 cursor-default px-2"
        >
          {link.title}
        </p>
        <div className="h-[1.5px] w-8 mx-auto bg-gradient-to-r from-transparent via-white/25 to-transparent mt-1.5" />
      </div>
    )
  }

  if (link.link_type === 'carousel') {
    const images = link.link_images || []
    return (
      <div className={`w-full space-y-2 py-1 select-none pointer-events-auto ${profile?.layout_type === 'grid' ? 'col-span-2' : ''}`}>
        {link.title && (
          <p className="text-xs font-bold text-white/90 uppercase tracking-wider px-1 flex items-center gap-1.5">
            <Images className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{link.title}</span>
          </p>
        )}
        <div className="flex gap-2.5 overflow-x-auto pb-2 pt-0.5 px-1 no-scrollbar scroll-smooth snap-x snap-mandatory">
          {images.length === 0 ? (
            <div className="w-full">
              <EmptyState title="No images in this gallery yet" className="py-6" />
            </div>
          ) : (
            images.map((img: LinkImage) => (
              <div
                key={img.id}
                className="w-[120px] h-[80px] rounded-xl overflow-hidden border border-white/15 shrink-0 snap-center relative"
              >
                <Image
                  src={img.image_url}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="120px"
                />
              </div>
            ))
          )}
        </div>
      </div>
    )
  }

  if (link.is_embed) {
    const embedInfo = parseEmbedUrl(link.url, true)
    if (embedInfo) {
      return (
        <div className={`w-full rounded-xl overflow-hidden border border-white/15 bg-zinc-900 relative ${profile?.layout_type === 'grid' ? 'col-span-2' : ''}`}>
          <iframe
            width="100%"
            height={embedInfo.height}
            src={embedInfo.embedUrl}
            title={`${embedInfo.type} preview`}
            frameBorder="0"
            className="w-full block pointer-events-none"
          />
        </div>
      )
    }
  }

  return (
    <LinkButton
      link={link}
      profileId={(profile?.id as string) || ''}
      profile={profile as Profile | undefined}
      isPreview={true}
    />
  )
}
