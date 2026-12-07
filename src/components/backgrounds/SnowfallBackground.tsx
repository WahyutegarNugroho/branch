'use client'

import React, { useEffect, useRef } from 'react'
import type { AnimationConfig } from '@/types'
import { usePrefersReducedMotion } from '@/lib/use-reduced-motion'

export default function SnowfallBackground({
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
  const isStatic = paused || (!ignoreReducedMotion && prefersReducedMotion)

  const rawFlakes = typeof config?.flakeCount === 'number' && Number.isFinite(config.flakeCount) ? Math.floor(config.flakeCount) : 100
  const flakeCount = Math.min(500, Math.max(1, rawFlakes))
  const rawSpeed = typeof config?.speed === 'number' && Number.isFinite(config.speed) ? config.speed : 1
  const speed = Math.min(10, Math.max(0.1, rawSpeed))
  const wind = config?.wind === 'left' || config?.wind === 'none' ? config.wind : 'right'

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = 1
    const rect = canvas.getBoundingClientRect()
    let width = rect.width || canvas.clientWidth || canvas.parentElement?.clientWidth || window.innerWidth
    let height = rect.height || canvas.clientHeight || canvas.parentElement?.clientHeight || window.innerHeight
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.scale(dpr, dpr)

    const flakes: { x: number; y: number; r: number; d: number; vx: number; vy: number }[] = []

    for (let i = 0; i < flakeCount; i++) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 3 + 1,
        d: Math.random() * flakeCount,
        vx: Math.random() * 1 - 0.5,
        vy: Math.random() * 2 + 1
      })
    }

    let angle = 0
    let animationFrameId = 0

    function drawStaticFrame() {
      if (!ctx || !canvas) return
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
      ctx.beginPath()
      for (let i = 0; i < flakeCount; i++) {
        const f = flakes[i]
        ctx.moveTo(f.x, f.y)
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2, true)
      }
      ctx.fill()
    }

    function update() {
      drawStaticFrame()
      if (isStatic) return

      angle += 0.01 * speed
      for (let i = 0; i < flakeCount; i++) {
        const f = flakes[i]
        f.y += (Math.cos(angle + f.d) + 1 + f.r / 2) * speed

        let windFactor = Math.sin(angle) * 2
        if (wind === 'left') windFactor = -Math.abs(windFactor) - 1
        if (wind === 'right') windFactor = Math.abs(windFactor) + 1
        if (wind === 'none') windFactor = 0

        f.x += windFactor * speed

        if (f.x > width + 5 || f.x < -5 || f.y > height) {
          if (i % 3 > 0) {
            flakes[i] = { x: Math.random() * width, y: -10, r: f.r, d: f.d, vx: f.vx, vy: f.vy }
          } else {
            if (Math.sin(angle) > 0) {
              flakes[i] = { x: -5, y: Math.random() * height, r: f.r, d: f.d, vx: f.vx, vy: f.vy }
            } else {
              flakes[i] = { x: width + 5, y: Math.random() * height, r: f.r, d: f.d, vx: f.vx, vy: f.vy }
            }
          }
        }
      }

      animationFrameId = requestAnimationFrame(update)
    }

    update()

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect
        if (w === 0 || h === 0) continue
        width = w
        height = h
        canvas.width = w * dpr
        canvas.height = h * dpr
        ctx.scale(dpr, dpr)
        if (isStatic) drawStaticFrame()
      }
    })
    resizeObserver.observe(canvas)

    return () => {
      resizeObserver.disconnect()
      cancelAnimationFrame(animationFrameId)
    }
  }, [flakeCount, speed, wind, isStatic])

  return (
    <div className="absolute inset-0 pointer-events-none z-0 opacity-60">
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  )
}
