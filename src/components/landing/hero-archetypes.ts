import type React from 'react'

export interface Archetype {
  id: string
  label: string
  tag: string
  name: string
  handle: string
  bio: string
  avatarInitials: string
  avatarBg: string
  bgType: 'solid' | 'aurora' | 'matrix' | 'stars'
  bgClass: string
  bgStyle?: React.CSSProperties
  buttonClass: string
  buttonShape: string
  fontClass: string
  verified: boolean
  domain: string
  links: Array<{
    title: string
    sub?: string
    clicks: string
    isSpotlight?: boolean
  }>
  nowPlaying?: {
    title: string
    artist: string
    icon: 'music' | 'compass' | 'terminal' | 'disc'
  }
}

export const ARCHETYPES: Archetype[] = [
  {
    id: 'ben',
    label: 'Ben',
    tag: 'Design Engineer',
    name: 'Ben',
    handle: 'ben',
    bio: 'Crafting design systems & web interfaces. Based in Tokyo.',
    avatarInitials: 'B',
    avatarBg: 'bg-zinc-800 text-white border border-zinc-600',
    bgType: 'solid',
    bgClass: 'bg-[#09090b]',
    buttonClass: 'bg-zinc-900 hover:bg-zinc-800 text-zinc-100 border border-zinc-600',
    buttonShape: 'rounded-xl',
    fontClass: 'font-sans',
    verified: true,
    domain: 'branch.bio/ben',
    links: [
      { title: 'Read my latest design essay', sub: 'Substack • 8 min read', clicks: '2.4k', isSpotlight: true },
      { title: 'Interactive Web Components Kit', sub: 'GitHub Open Source', clicks: '1.8k' },
      { title: 'Design System Figma Library', sub: 'Community File v2.4', clicks: '940' },
    ],
    nowPlaying: {
      title: 'Solitude (Ambient Mix)',
      artist: 'Kiasmos',
      icon: 'music'
    }
  },
  {
    id: 'jack',
    label: 'Jack',
    tag: 'Creative Tech',
    name: 'Jack',
    handle: 'jack',
    bio: 'Canvas programmer & generative artist. Interactive shaders.',
    avatarInitials: 'J',
    avatarBg: 'bg-emerald-950 text-emerald-300 border border-emerald-500/60',
    bgType: 'aurora',
    bgClass: 'bg-black',
    buttonClass: 'bg-zinc-950/85 hover:bg-zinc-900 text-white border border-white/30',
    buttonShape: 'rounded-full',
    fontClass: 'font-sans',
    verified: true,
    domain: 'branch.bio/jack',
    links: [
      { title: 'Generative Canvas Collection 2026', sub: 'Live Interactive Art', clicks: '4.1k', isSpotlight: true },
      { title: 'Canvas Programming Course', sub: '12 Chapters on 2D & Shaders', clicks: '3.2k' },
      { title: 'Book a 1:1 Creative Consultation', sub: 'Cal.com • 30m session', clicks: '620' },
    ],
    nowPlaying: {
      title: 'Resonance',
      artist: 'HOME',
      icon: 'compass'
    }
  },
  {
    id: 'max',
    label: 'Max',
    tag: 'Cybersec / Dev',
    name: 'Max',
    handle: 'max',
    bio: 'Root security research, reverse engineering, and exploit writeups.',
    avatarInitials: 'M',
    avatarBg: 'bg-emerald-950 text-emerald-300 border border-emerald-500/60 font-mono',
    bgType: 'matrix',
    bgClass: 'bg-black',
    buttonClass: 'bg-zinc-950/90 hover:bg-emerald-950/80 text-emerald-300 border border-emerald-500/50 font-mono',
    buttonShape: 'rounded-md',
    fontClass: 'font-mono',
    verified: true,
    domain: 'branch.bio/max',
    links: [
      { title: './exploit-advisory-2026.pdf', sub: 'Zero-day vulnerability writeup', clicks: '5.6k', isSpotlight: true },
      { title: 'git clone /gh/security-toolkit', sub: 'Rust security audit tool suite', clicks: '2.9k' },
      { title: 'cat /etc/bug-bounty-hall-of-fame', sub: 'Recognized by Top 50 bounties', clicks: '1.2k' },
    ],
    nowPlaying: {
      title: 'Overclocked (Original Mix)',
      artist: 'Master Boot Record',
      icon: 'terminal'
    }
  },
  {
    id: 'sam',
    label: 'Sam',
    tag: 'Photographer',
    name: 'Sam',
    handle: 'sam',
    bio: 'Deep sky astrophotographer. Capturing nebulae and distant galaxies.',
    avatarInitials: 'S',
    avatarBg: 'bg-zinc-900 text-zinc-100 border border-zinc-500',
    bgType: 'stars',
    bgClass: 'bg-[#09090b]',
    buttonClass: 'bg-zinc-900/90 hover:bg-zinc-800 text-zinc-100 border border-zinc-500',
    buttonShape: 'rounded-xl',
    fontClass: 'font-sans',
    verified: true,
    domain: 'branch.bio/sam',
    links: [
      { title: 'Orion Nebula Ultra-HD Wallpapers', sub: 'Free 8K Download Pack', clicks: '3.8k', isSpotlight: true },
      { title: '2026 Milky Way Workshop Calendar', sub: 'Atacama Desert Expedition', clicks: '1.4k' },
      { title: 'My Astrophotography Gear Setup', sub: 'Telescopes, filters, mounts', clicks: '890' },
    ],
    nowPlaying: {
      title: 'Deep Sky Drift',
      artist: 'Solar Fields',
      icon: 'disc'
    }
  }
]
