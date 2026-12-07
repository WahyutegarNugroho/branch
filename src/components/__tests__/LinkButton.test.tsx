import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LinkButton } from '../public/LinkButton'

vi.mock('next/image', () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) => {
    const { fill, ...rest } = props
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...rest} data-fill={fill ? 'true' : undefined} />
  },
}))

vi.mock('@/utils/platforms', () => ({
  getPlatformByName: () => undefined,
}))

describe('LinkButton', () => {
  const baseLink = {
    id: 'link-1',
    profile_id: 'profile-1',
    title: 'My Website',
    url: 'https://example.com',
    is_active: true,
    sort_order: 0,
    is_embed: false,
    valid_from: null,
    valid_until: null,
    created_at: '2024-01-01',
    show_icon: false,
    icon_position: 'left_far' as const,
    link_type: 'link' as const,
    is_spotlight: false,
    is_sticky_cta: false,
  }

  const baseProfile = {
    id: 'profile-1',
    username: 'testuser',
    full_name: 'Test User',
    bio: null,
    avatar_url: null,
    bg_type: 'solid' as const,
    bg_color: '#09090b',
    bg_image_url: null,
    bg_overlay_opacity: 0,
    role: 'user' as const,
    created_at: '2024-01-01',
    updated_at: '2024-01-01',
    theme_lock: false,
    glass_blur: 10,
    glass_opacity: 20,
  }

  it('renders a regular link', () => {
    render(<LinkButton link={baseLink} profileId="profile-1" profile={baseProfile} />)
    expect(screen.getByText('My Website')).toBeDefined()
  })

  it('renders a header link', () => {
    render(
      <LinkButton
        link={{ ...baseLink, link_type: 'header' }}
        profileId="profile-1"
        profile={baseProfile}
      />
    )
    expect(screen.getByText('My Website')).toBeDefined()
  })

  it('renders an embed link', () => {
    render(
      <LinkButton
        link={{
          ...baseLink,
          is_embed: true,
          url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        }}
        profileId="profile-1"
        profile={baseProfile}
      />
    )
    const iframe = document.querySelector('iframe')
    expect(iframe).not.toBeNull()
  })

  it('does not call fetch when isPreview is true', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    render(
      <LinkButton
        link={baseLink}
        profileId="profile-1"
        profile={baseProfile}
        isPreview
      />
    )
    expect(fetchSpy).not.toHaveBeenCalled()
    fetchSpy.mockRestore()
  })

  it.each(['cut-corners', 'hexagon', 'diamond'] as const)(
    'renders crisp vector outline overlay for %s shape',
    (shape) => {
      render(
        <LinkButton
          link={baseLink}
          profileId="profile-1"
          profile={{ ...baseProfile, button_shape: shape, button_style: 'outline' }}
        />
      )
      const borderOverlay = document.querySelector(`[data-shape-border="${shape}"]`)
      expect(borderOverlay).not.toBeNull()
    }
  )

  it.each(['cut-corners', 'hexagon', 'diamond'] as const)(
    'renders neumorphism bevel overlay without rectangular border or svg filter for %s shape',
    (shape) => {
      render(
        <LinkButton
          link={baseLink}
          profileId="profile-1"
          profile={{ ...baseProfile, button_shape: shape, button_style: 'neumorphism' }}
        />
      )
      const borderOverlay = document.querySelector(
        `[data-shape-border="${shape}"][data-shape-bevel="neumorphism"]`
      )
      expect(borderOverlay).not.toBeNull()

      const anchor = document.querySelector('a')
      expect(anchor).not.toBeNull()
      expect(anchor?.className).toContain('border-0')
      expect(anchor?.style.borderColor).toBe('')

      const wrapper = anchor?.closest('div[style]') as HTMLElement | null
      expect(wrapper?.style.filter ?? '').not.toContain('svg-neumorphism')
    }
  )

  it.each(['cut-corners', 'hexagon', 'diamond'] as const)(
    'renders exterior polygon shadow layer without shadowing foreground text for %s shadow style',
    (shape) => {
      render(
        <LinkButton
          link={baseLink}
          profileId="profile-1"
          profile={{ ...baseProfile, button_shape: shape, button_style: 'shadow' }}
        />
      )
      const shadowOverlay = document.querySelector(`[data-shape-shadow="${shape}"]`) as HTMLElement | null
      expect(shadowOverlay).not.toBeNull()
      expect(shadowOverlay?.style.clipPath).toContain('evenodd')

      const borderOverlay = document.querySelector(`[data-shape-border="${shape}"]`)
      expect(borderOverlay).not.toBeNull()

      const anchor = document.querySelector('a')
      expect(anchor?.className).toContain('border-0')
      const wrapper = anchor?.parentElement as HTMLElement | null
      expect(wrapper?.style.filter ?? '').toBe('')
    }
  )

  it.each(['cut-corners', 'hexagon', 'diamond'] as const)(
    'renders frosted glass without dark shadow, backdrop-blur leak, or overflow-hidden artifact for %s',
    (shape) => {
      render(
        <LinkButton
          link={baseLink}
          profileId="profile-1"
          profile={{ ...baseProfile, button_shape: shape, button_style: 'glassmorphism' }}
        />
      )
      expect(document.querySelector(`[data-shape-shadow="${shape}"]`)).toBeNull()
      expect(document.querySelector(`[data-shape-border="${shape}"]`)).not.toBeNull()

      const anchor = document.querySelector('a')
      expect(anchor?.className).toContain('border-0')
      expect(anchor?.className).not.toContain('backdrop-blur-2xl')
      expect(anchor?.className).not.toContain('overflow-hidden')
    }
  )

  it('keeps backdrop-blur-2xl for non-clipped frosted glass shapes', () => {
    render(
      <LinkButton
        link={baseLink}
        profileId="profile-1"
        profile={{ ...baseProfile, button_shape: 'rounded-full', button_style: 'glassmorphism' }}
      />
    )
    const anchor = document.querySelector('a')
    expect(anchor?.className).toContain('backdrop-blur-2xl')
  })

  it.each(['cut-corners', 'hexagon', 'diamond'] as const)(
    'renders neon outer and inset perimeter glow without glowing icon or text for %s',
    (shape) => {
      render(
        <LinkButton
          link={baseLink}
          profileId="profile-1"
          profile={{ ...baseProfile, button_shape: shape, button_style: 'neon' }}
        />
      )
      expect(document.querySelector(`[data-shape-shadow="${shape}"]`)).not.toBeNull()
      const insetGlow = document.querySelector(`[data-shape-inset-glow="${shape}"]`)
      expect(insetGlow).not.toBeNull()
      expect(insetGlow?.className).toContain('inset-[2px]')
      expect(document.querySelector(`[data-shape-border="${shape}"]`)).not.toBeNull()

      const anchor = document.querySelector('a')
      expect(anchor?.className).toContain('border-0')
      const wrapper = anchor?.parentElement as HTMLElement | null
      expect(wrapper?.style.filter ?? '').toBe('')
    }
  )

  it.each(['cut-corners', 'hexagon', 'diamond'] as const)(
    'renders brutalism hard solid-offset shadow without dark bg-black seam for %s',
    (shape) => {
      render(
        <LinkButton
          link={baseLink}
          profileId="profile-1"
          profile={{ ...baseProfile, button_shape: shape, button_style: 'brutalism' }}
        />
      )
      const solidShadow = document.querySelector(
        `[data-shape-shadow="${shape}"][data-shape-shadow-mode="solid-offset"]`
      )
      expect(solidShadow).not.toBeNull()
      expect(document.querySelector(`[data-shape-border="${shape}"]`)).not.toBeNull()

      const anchor = document.querySelector('a')
      expect(anchor?.className).toContain('border-0')
    }
  )

  it('sanitizes unsafe javascript: link URLs and thumbnail URLs at render time', () => {
    render(
      <LinkButton
        link={{
          ...baseLink,
          url: 'javascript:alert(document.cookie)',
          thumbnail_url: 'javascript:alert(1)',
        }}
        profileId="profile-1"
        profile={baseProfile}
      />
    )
    const anchor = document.querySelector('a')
    expect(anchor?.getAttribute('href')).toBe('#')
    expect(document.querySelector('img')).toBeNull()
  })
})
