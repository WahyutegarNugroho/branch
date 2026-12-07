'use client'

import React, { useEffect, useRef } from 'react'
import type { AnimationConfig } from '@/types'
import { usePrefersReducedMotion } from '@/lib/use-reduced-motion'

export default function MatrixBackground({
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

  const matrixColor = typeof config?.color === 'string' && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(config.color) ? config.color : '#0F0'
  const rawFontSize = typeof config?.fontSize === 'number' && Number.isFinite(config.fontSize) ? config.fontSize : 14
  const fontSize = Math.min(64, Math.max(8, rawFontSize))
  const rawSpeed = typeof config?.speed === 'number' && Number.isFinite(config.speed) ? config.speed : 1
  const speed = Math.min(10, Math.max(0.1, rawSpeed))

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

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*'.split('')
    const columns = width / fontSize
    const drops: number[] = []

    for (let x = 0; x < columns; x++) {
      drops[x] = isStatic ? Math.floor((x * 3) % Math.max(1, height / fontSize)) : 1
    }

    function drawStaticFrame() {
      if (!ctx) return
      ctx.fillStyle = '#000000'
      ctx.fillRect(0, 0, width, height)
      ctx.fillStyle = matrixColor
      ctx.font = fontSize + 'px monospace'
      for (let i = 0; i < drops.length; i++) {
        for (let row = 0; row < 4; row++) {
          const text = chars[(i + row * 7) % chars.length]
          const y = ((drops[i] + row * 2) * fontSize) % Math.max(fontSize, height)
          ctx.globalAlpha = 0.25 + row * 0.2
          ctx.fillText(text, i * fontSize, y)
        }
      }
      ctx.globalAlpha = 1
    }

    if (isStatic) {
      drawStaticFrame()
      return
    }

    let animationFrameId = 0
    let lastDrawTime = 0

    function draw(time: number) {
      animationFrameId = requestAnimationFrame(draw)

      const throttleTime = 50 / speed
      if (time - lastDrawTime < throttleTime) return
      lastDrawTime = time

      if (!ctx || !canvas) return

      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)'
      ctx.fillRect(0, 0, width, height)

      ctx.fillStyle = matrixColor
      ctx.font = fontSize + 'px monospace'

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)]
        ctx.fillText(text, i * fontSize, drops[i] * fontSize)

        if (drops[i] * fontSize > height && Math.random() > 0.975) {
          drops[i] = 0
        }
        drops[i]++
      }
    }

    animationFrameId = requestAnimationFrame(draw)

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect
        if (w === 0 || h === 0) continue
        width = w
        height = h
        canvas.width = w * dpr
        canvas.height = h * dpr
        ctx.scale(dpr, dpr)
        const newColumns = w / fontSize
        for (let x = drops.length; x < newColumns; x++) {
          drops[x] = Math.random() * -100
        }
      }
    })
    resizeObserver.observe(canvas)

    return () => {
      resizeObserver.disconnect()
      cancelAnimationFrame(animationFrameId)
    }
  }, [matrixColor, fontSize, speed, isStatic])

  return (
    <div className="absolute inset-0 pointer-events-none z-0 mix-blend-screen opacity-50">
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  )
}
