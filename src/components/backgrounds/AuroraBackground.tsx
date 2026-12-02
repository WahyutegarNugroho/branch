'use client'

import React, { useEffect, useRef } from 'react'
import type { AnimationConfig } from '@/types'
import { usePrefersReducedMotion } from '@/lib/use-reduced-motion'

type RGB = [number, number, number]

const COLOR_SETS: RGB[][] = [
  [
    [16, 185, 129],  // emerald
    [6, 182, 212],   // cyan
    [52, 211, 153],  // bright emerald
    [99, 102, 241],  // indigo accent
    [20, 184, 166],  // teal
  ],
  [
    [99, 102, 241],
    [6, 182, 212],
    [16, 185, 129],
    [168, 85, 247],
    [56, 189, 248],
  ],
  [
    [16, 185, 129],
    [139, 92, 246],
    [245, 158, 11],
    [34, 197, 94],
    [20, 184, 166],
  ],
]

interface AuroraOrb {
  baseX: number
  baseY: number
  ampX: number
  ampY: number
  freqX: number
  freqY: number
  phaseX: number
  phaseY: number
  radiusRatio: number
  alpha: number
}

const ORBS: AuroraOrb[] = [
  { baseX: 0.22, baseY: 0.35, ampX: 0.18, ampY: 0.22, freqX: 0.28, freqY: 0.21, phaseX: 0.2, phaseY: 1.1, radiusRatio: 0.72, alpha: 0.42 },
  { baseX: 0.75, baseY: 0.45, ampX: 0.2, ampY: 0.24, freqX: 0.23, freqY: 0.31, phaseX: 2.1, phaseY: 0.4, radiusRatio: 0.78, alpha: 0.38 },
  { baseX: 0.48, baseY: 0.65, ampX: 0.24, ampY: 0.18, freqX: 0.19, freqY: 0.27, phaseX: 4.0, phaseY: 2.3, radiusRatio: 0.8, alpha: 0.34 },
  { baseX: 0.62, baseY: 0.25, ampX: 0.16, ampY: 0.2, freqX: 0.32, freqY: 0.18, phaseX: 1.4, phaseY: 3.7, radiusRatio: 0.68, alpha: 0.3 },
  { baseX: 0.32, baseY: 0.72, ampX: 0.22, ampY: 0.16, freqX: 0.25, freqY: 0.29, phaseX: 3.3, phaseY: 5.0, radiusRatio: 0.74, alpha: 0.32 },
]

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

export default function AuroraBackground({
  config = {},
  paused = false,
  ignoreReducedMotion = false,
}: {
  config?: AnimationConfig | null
  paused?: boolean
  ignoreReducedMotion?: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const prefersReducedMotion = usePrefersReducedMotion()

  const rawTheme = Number(config?.theme ?? 0)
  const themeIndex = Number.isFinite(rawTheme) ? Math.trunc(rawTheme) : 0
  const rawSpeed = Number(config?.speed ?? 1)
  const speed = Number.isFinite(rawSpeed) && rawSpeed > 0 ? rawSpeed : 1
  const isStatic = paused || (!ignoreReducedMotion && prefersReducedMotion)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const rect = canvas.getBoundingClientRect()
    let width = rect.width || canvas.clientWidth || canvas.parentElement?.clientWidth || window.innerWidth
    let height = rect.height || canvas.clientHeight || canvas.parentElement?.clientHeight || window.innerHeight

    const resizeCanvas = (w: number, h: number) => {
      width = w
      height = h
      canvas.width = Math.max(1, Math.floor(w * dpr))
      canvas.height = Math.max(1, Math.floor(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resizeCanvas(width, height)

    let animationFrameId = 0
    let startTime: number | null = null
    const wrapIdx = (n: number) => ((n % COLOR_SETS.length) + COLOR_SETS.length) % COLOR_SETS.length
    const basePaletteIdx = wrapIdx(themeIndex)

    function drawFrame(rawElapsedSeconds: number) {
      if (!ctx) return
      const elapsedSeconds = Number.isFinite(rawElapsedSeconds) ? Math.max(0, rawElapsedSeconds) : 0
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, width, height)

      // Smooth palette crossfade every ~16s when animating
      const cycleDuration = 16 / Math.max(0.2, speed)
      const cyclePos = isStatic ? 0 : elapsedSeconds / cycleDuration
      const idxA = wrapIdx(basePaletteIdx + Math.floor(cyclePos))
      const idxB = wrapIdx(idxA + 1)
      const paletteA = COLOR_SETS[idxA] ?? COLOR_SETS[0]
      const paletteB = COLOR_SETS[idxB] ?? COLOR_SETS[0]
      const blend = isStatic ? 0 : (Math.sin((cyclePos % 1) * Math.PI - Math.PI / 2) + 1) * 0.5

      ctx.globalCompositeOperation = 'screen'
      const maxDim = Math.max(width, height)

      for (let i = 0; i < ORBS.length; i++) {
        const orb = ORBS[i]
        const cA = paletteA[i]
        const cB = paletteB[i]
        const r = Math.round(lerp(cA[0], cB[0], blend))
        const g = Math.round(lerp(cA[1], cB[1], blend))
        const b = Math.round(lerp(cA[2], cB[2], blend))

        const t = elapsedSeconds * speed
        const cx = (orb.baseX + Math.sin(t * orb.freqX + orb.phaseX) * orb.ampX) * width
        const cy = (orb.baseY + Math.cos(t * orb.freqY + orb.phaseY) * orb.ampY) * height
        const radius = maxDim * orb.radiusRatio * (0.94 + 0.06 * Math.sin(t * 0.4 + i))

        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius)
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${orb.alpha})`)
        grad.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, ${(orb.alpha * 0.55).toFixed(3)})`)
        grad.addColorStop(0.7, `rgba(${r}, ${g}, ${b}, ${(orb.alpha * 0.16).toFixed(3)})`)
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)

        ctx.fillStyle = grad
        ctx.fillRect(0, 0, width, height)
      }
    }

    function loop(now: number) {
      if (startTime === null) startTime = now
      drawFrame((now - startTime) * 0.001)
      if (!isStatic) {
        animationFrameId = requestAnimationFrame(loop)
      }
    }

    if (isStatic) {
      drawFrame(2.5)
    } else {
      animationFrameId = requestAnimationFrame(loop)
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect
        if (w === 0 || h === 0) continue
        resizeCanvas(w, h)
        if (isStatic) drawFrame(2.5)
      }
    })
    resizeObserver.observe(canvas)

    return () => {
      resizeObserver.disconnect()
      cancelAnimationFrame(animationFrameId)
    }
  }, [speed, themeIndex, isStatic])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  )
}
