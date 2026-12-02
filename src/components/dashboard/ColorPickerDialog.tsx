'use client'

import { useState, useRef } from 'react'
import { HexColorPicker } from 'react-colorful'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Copy, Check } from 'lucide-react'
import { hexToRgb, rgbToHsb, rgbToCmyk, hsbToHex } from '@/lib/color-utils'
import { toast } from 'sonner'
import { copyToClipboard } from '@/lib/utils'

interface ColorPickerDialogProps {
  isOpen: boolean
  onClose: () => void
  initialColor: string
  onSelectColor: (color: string) => void
}

function VerticalHueSlider({ hue, onChange }: { hue: number; onChange: (h: number) => void }) {
  const containerRef = useRef<HTMLDivElement>(null)

  const updateHue = (clientY: number) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const relativeY = clientY - rect.top
    const percentage = Math.min(100, Math.max(0, (relativeY / rect.height) * 100))
    const newHue = Math.round((percentage / 100) * 360)
    onChange(newHue)
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    updateHue(e.clientY)

    const handleMouseMove = (moveEvent: MouseEvent) => {
      updateHue(moveEvent.clientY)
    }

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    updateHue(e.touches[0].clientY)

    const handleTouchMove = (moveEvent: TouchEvent) => {
      updateHue(moveEvent.touches[0].clientY)
    }

    const handleTouchEnd = () => {
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('touchend', handleTouchEnd)
    }

    window.addEventListener('touchmove', handleTouchMove)
    window.addEventListener('touchend', handleTouchEnd)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    let nextHue: number | null = null
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') nextHue = Math.max(0, hue - 5)
    else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') nextHue = Math.min(360, hue + 5)
    else if (e.key === 'PageUp') nextHue = Math.max(0, hue - 20)
    else if (e.key === 'PageDown') nextHue = Math.min(360, hue + 20)
    else if (e.key === 'Home') nextHue = 0
    else if (e.key === 'End') nextHue = 360

    if (nextHue !== null) {
      e.preventDefault()
      onChange(nextHue)
    }
  }

  const pointerTopPercent = (hue / 360) * 100

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label="Hue"
      aria-valuemin={0}
      aria-valuemax={360}
      aria-valuenow={hue}
      onKeyDown={handleKeyDown}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
      className="relative w-11 h-[260px] cursor-pointer select-none flex items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
    >
      {/* Slider Track */}
      <div
        className="w-5 h-full rounded-full border border-zinc-700 shadow-inner"
        style={{
          background: 'linear-gradient(to bottom, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)'
        }}
      />
      {/* Slider Handle (Capsule) */}
      <div
        className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-3.5 bg-white border border-zinc-400 rounded-[4px] shadow-[0_2px_5px_rgba(0,0,0,0.5)] pointer-events-none"
        style={{
          top: `${pointerTopPercent}%`
        }}
      />
    </div>
  )
}

export function ColorPickerDialog({ isOpen, onClose, initialColor, onSelectColor }: ColorPickerDialogProps) {
  const [color, setColor] = useState(initialColor || '#09090b')
  const [copied, setCopied] = useState(false)

  // Extract HSB color values
  const rgb = hexToRgb(color)
  const hsb = rgbToHsb(rgb.r, rgb.g, rgb.b)
  const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b)

  const [hue, setHue] = useState(hsb.h)

  const handleSaturationChange = (newHex: string) => {
    setColor(newHex)
    const newRgb = hexToRgb(newHex)
    const newHsb = rgbToHsb(newRgb.r, newRgb.g, newRgb.b)
    if (newHsb.s > 0 && newHsb.b > 0) {
      setHue(newHsb.h)
    }
  }

  const handleHueChange = (newHue: number) => {
    setHue(newHue)
    const currentRgb = hexToRgb(color)
    const currentHsb = rgbToHsb(currentRgb.r, currentRgb.g, currentRgb.b)
    const newHex = hsbToHex(newHue, currentHsb.s, currentHsb.b)
    setColor(newHex)
  }

  const handleCopy = async () => {
    const ok = await copyToClipboard(color.toUpperCase())
    if (ok) {
      setCopied(true)
      toast.success('Hex code copied!')
      setTimeout(() => setCopied(false), 2000)
    } else {
      toast.error('Failed to copy hex code')
    }
  }

  const handleSelect = () => {
    onSelectColor(color)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[480px] bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-2xl p-6 shadow-2xl overflow-hidden [&>button]:text-zinc-300 [&>button]:hover:text-white">
        <DialogHeader className="sr-only">
          <DialogTitle>Select Color</DialogTitle>
        </DialogHeader>

        {/* Color Picker Styling Override - Hide standard hue */}
        <style jsx global>{`
          .custom-picker .react-colorful__hue {
            display: none !important;
          }
          .custom-picker .react-colorful {
            height: 260px !important;
            width: 100% !important;
          }
          .custom-picker .react-colorful__saturation {
            flex: 1;
            border-radius: 1rem !important;
            border: 1px solid rgba(255, 255, 255, 0.12);
          }
          .custom-picker .react-colorful__saturation-pointer {
            width: 20px !important;
            height: 20px !important;
            border: 3px solid #ffffff !important;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.4) !important;
            border-radius: 50% !important;
          }
        `}</style>

        <div className="space-y-5">
          {/* Main Area: Saturation area on Left, Hue slider on Right */}
          <div className="flex gap-3 items-center">
            <div className="flex-1 custom-picker">
              <HexColorPicker color={color} onChange={handleSaturationChange} />
            </div>
            <VerticalHueSlider hue={hue} onChange={handleHueChange} />
          </div>

          {/* Compare section: NEW vs CURRENT */}
          <div className="border border-zinc-700 bg-zinc-900 rounded-xl overflow-hidden">
            <div className="grid grid-cols-2 text-xs tracking-wider text-zinc-300 font-semibold uppercase text-center py-1.5 border-b border-zinc-700">
              <span>New</span>
              <span>Current</span>
            </div>
            <div className="grid grid-cols-2 h-10">
              <div style={{ backgroundColor: color }} className="transition-all" />
              <div style={{ backgroundColor: initialColor || '#09090b' }} />
            </div>
          </div>

          {/* Color Values: HSB, RGB, CMYK */}
          <div className="grid grid-cols-2 gap-3">
            {/* HSB */}
            <div className="space-y-1.5 text-center">
              <span className="text-xs font-semibold text-zinc-300 tracking-wider">HSB</span>
              <div className="grid grid-cols-3 gap-1 bg-zinc-900 border border-zinc-700 rounded-xl p-1.5 text-xs">
                <div className="flex flex-col py-1 border-r border-zinc-800">
                  <span className="text-xs text-zinc-300 font-medium mb-0.5">H</span>
                  <span className="font-semibold text-white">{hsb.h}°</span>
                </div>
                <div className="flex flex-col py-1 border-r border-zinc-800">
                  <span className="text-xs text-zinc-300 font-medium mb-0.5">S</span>
                  <span className="font-semibold text-white">{hsb.s}%</span>
                </div>
                <div className="flex flex-col py-1">
                  <span className="text-xs text-zinc-300 font-medium mb-0.5">B</span>
                  <span className="font-semibold text-white">{hsb.b}%</span>
                </div>
              </div>
            </div>

            {/* RGB */}
            <div className="space-y-1.5 text-center">
              <span className="text-xs font-semibold text-zinc-300 tracking-wider">RGB</span>
              <div className="grid grid-cols-3 gap-1 bg-zinc-900 border border-zinc-700 rounded-xl p-1.5 text-xs">
                <div className="flex flex-col py-1 border-r border-zinc-800">
                  <span className="text-xs text-zinc-300 font-medium mb-0.5">R</span>
                  <span className="font-semibold text-white">{rgb.r}</span>
                </div>
                <div className="flex flex-col py-1 border-r border-zinc-800">
                  <span className="text-xs text-zinc-300 font-medium mb-0.5">G</span>
                  <span className="font-semibold text-white">{rgb.g}</span>
                </div>
                <div className="flex flex-col py-1">
                  <span className="text-xs text-zinc-300 font-medium mb-0.5">B</span>
                  <span className="font-semibold text-white">{rgb.b}</span>
                </div>
              </div>
            </div>

            {/* CMYK */}
            <div className="col-span-2 space-y-1.5 text-center">
              <span className="text-xs font-semibold text-zinc-300 tracking-wider">CMYK</span>
              <div className="grid grid-cols-4 gap-1 bg-zinc-900 border border-zinc-700 rounded-xl p-1.5 text-xs">
                <div className="flex flex-col py-1 border-r border-zinc-800">
                  <span className="text-xs text-zinc-300 font-medium mb-0.5">C</span>
                  <span className="font-semibold text-white">{cmyk.c}%</span>
                </div>
                <div className="flex flex-col py-1 border-r border-zinc-800">
                  <span className="text-xs text-zinc-300 font-medium mb-0.5">M</span>
                  <span className="font-semibold text-white">{cmyk.m}%</span>
                </div>
                <div className="flex flex-col py-1 border-r border-zinc-800">
                  <span className="text-xs text-zinc-300 font-medium mb-0.5">Y</span>
                  <span className="font-semibold text-white">{cmyk.y}%</span>
                </div>
                <div className="flex flex-col py-1">
                  <span className="text-xs text-zinc-300 font-medium mb-0.5">K</span>
                  <span className="font-semibold text-white">{cmyk.k}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Hex display & Copy */}
          <div className="relative flex items-center justify-between bg-zinc-900 border border-zinc-600 rounded-xl h-12 px-4 focus-within:ring-2 focus-within:ring-emerald-400 focus-within:border-emerald-500">
            <label htmlFor="color-picker-hex" className="sr-only">
              Hex color code
            </label>
            <span aria-hidden="true" className="text-zinc-300 font-bold text-lg">#</span>
            <input
              id="color-picker-hex"
              type="text"
              value={color.replace('#', '').toUpperCase()}
              onChange={(e) => {
                const val = e.target.value
                if (val.length <= 6) {
                  setColor('#' + val)
                }
              }}
              className="flex-1 bg-transparent border-0 outline-none text-white font-mono font-semibold text-base tracking-widest text-center uppercase"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="w-11 h-11 -mr-2 inline-flex items-center justify-center rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 transition-colors cursor-pointer"
              aria-label="Copy Hex color code"
            >
              {copied ? <Check size={18} className="text-emerald-400" /> : <Copy size={18} />}
            </button>
          </div>

          {/* SET AS CURRENT COLOR button */}
          <Button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              handleSelect()
            }}
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="w-full h-11 bg-white text-zinc-950 hover:bg-zinc-200 transition-colors font-semibold text-sm rounded-xl shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
          >
            Set as Current Color
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
