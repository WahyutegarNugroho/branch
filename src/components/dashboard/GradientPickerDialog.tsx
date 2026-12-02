'use client'

import { useState, useEffect, useRef } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  ColorStop,
  OpacityStop,
  parseGradient,
  generateGradient
} from '@/lib/gradient-utils'
import { ColorPickerDialog } from './ColorPickerDialog'

interface GradientPickerDialogProps {
  isOpen: boolean
  onClose: () => void
  initialGradient: string
  onSelectGradient: (gradient: string) => void
}

export function GradientPickerDialog({
  isOpen,
  onClose,
  initialGradient,
  onSelectGradient
}: GradientPickerDialogProps) {
  const [colorStops, setColorStops] = useState<ColorStop[]>([])
  const [opacityStops, setOpacityStops] = useState<OpacityStop[]>([])
  const [angle, setAngle] = useState(90)
  const [activeStop, setActiveStop] = useState<{ type: 'color' | 'opacity'; id: string } | null>(null)

  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false)
  const [pickerInitialColor, setPickerInitialColor] = useState('#ffffff')

  const nextIdRef = useRef(0)
  const barRef = useRef<HTMLDivElement>(null)
  const dialRef = useRef<HTMLDivElement>(null)

  const handleDialPointerDown = (e: React.PointerEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const updateAngleFromPointer = (clientX: number, clientY: number) => {
      const rect = dialRef.current?.getBoundingClientRect()
      if (!rect) return
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = clientX - cx
      const dy = clientY - cy

      const rad = Math.atan2(-dy, dx)
      const deg = Math.round(rad * (180 / Math.PI))
      setAngle(deg)
    }

    updateAngleFromPointer(e.clientX, e.clientY)

    const handlePointerMove = (moveEvent: PointerEvent) => {
      updateAngleFromPointer(moveEvent.clientX, moveEvent.clientY)
    }

    const handlePointerUp = () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
  }

  useEffect(() => {
    if (isOpen && colorStops.length === 0) {
      const parsed = parseGradient(initialGradient)
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setColorStops(parsed.colorStops)
      setOpacityStops(parsed.opacityStops)
      setAngle(parsed.angle)

      if (parsed.colorStops.length > 0) {
        setActiveStop({ type: 'color', id: parsed.colorStops[0].id })
      }
    }
  }, [isOpen, initialGradient, colorStops.length])

  const previewGradient = generateGradient(colorStops, opacityStops, 0)
  const finalGradient = generateGradient(colorStops, opacityStops, angle)

  const handlePointerDown = (e: React.PointerEvent, type: 'color' | 'opacity', id?: string) => {
    e.preventDefault()
    e.stopPropagation()

    const rect = barRef.current?.getBoundingClientRect()
    if (!rect) return

    let currentId = id

    if (!currentId) {
      const pos = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100))
      currentId = `${type}_${nextIdRef.current++}`

      if (type === 'color') {
        const cStops = [...colorStops].sort((a, b) => a.position - b.position)
        const newStop: ColorStop = { id: currentId, position: pos, color: '#ffffff' }
        setColorStops([...cStops, newStop])
      } else {
        const newStop: OpacityStop = { id: currentId, position: pos, opacity: 1 }
        setOpacityStops([...opacityStops, newStop])
      }
    }

    setActiveStop({ type, id: currentId })

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const pos = Math.min(100, Math.max(0, ((moveEvent.clientX - rect.left) / rect.width) * 100))

      const distanceY = Math.abs(moveEvent.clientY - rect.top)
      if (distanceY > 100) {
        if (type === 'color' && colorStops.length > 2) {
          setColorStops(prev => prev.filter(s => s.id !== currentId))
          setActiveStop(null)
          return
        } else if (type === 'opacity' && opacityStops.length > 2) {
          setOpacityStops(prev => prev.filter(s => s.id !== currentId))
          setActiveStop(null)
          return
        }
      }

      if (type === 'color') {
        setColorStops(prev => {
          if (!prev.find(s => s.id === currentId)) {
            const newStop: ColorStop = { id: currentId!, position: pos, color: '#ffffff' }
            return [...prev, newStop]
          }
          return prev.map(s => s.id === currentId ? { ...s, position: pos } : s)
        })
      } else {
        setOpacityStops(prev => {
          if (!prev.find(s => s.id === currentId)) {
            const newStop: OpacityStop = { id: currentId!, position: pos, opacity: 1 }
            return [...prev, newStop]
          }
          return prev.map(s => s.id === currentId ? { ...s, position: pos } : s)
        })
      }
    }

    const handlePointerUp = () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
  }

  const handleStopKeyDown = (
    e: React.KeyboardEvent,
    type: 'color' | 'opacity',
    stop: ColorStop | OpacityStop
  ) => {
    setActiveStop({ type, id: stop.id })

    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault()
      const nextPos = Math.max(0, Math.round(stop.position) - 2)
      if (type === 'color') {
        setColorStops(prev => prev.map(s => s.id === stop.id ? { ...s, position: nextPos } : s))
      } else {
        setOpacityStops(prev => prev.map(s => s.id === stop.id ? { ...s, position: nextPos } : s))
      }
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault()
      const nextPos = Math.min(100, Math.round(stop.position) + 2)
      if (type === 'color') {
        setColorStops(prev => prev.map(s => s.id === stop.id ? { ...s, position: nextPos } : s))
      } else {
        setOpacityStops(prev => prev.map(s => s.id === stop.id ? { ...s, position: nextPos } : s))
      }
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && (type === 'color' ? colorStops.length > 2 : opacityStops.length > 2)) {
      e.preventDefault()
      if (type === 'color') {
        setColorStops(prev => prev.filter(s => s.id !== stop.id))
      } else {
        setOpacityStops(prev => prev.filter(s => s.id !== stop.id))
      }
      setActiveStop(null)
    } else if (type === 'color' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault()
      setPickerInitialColor((stop as ColorStop).color)
      setIsColorPickerOpen(true)
    }
  }

  const handleDialKeyDown = (e: React.KeyboardEvent) => {
    let nextAngle: number | null = null
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') nextAngle = Math.max(-180, angle - 5)
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') nextAngle = Math.min(180, angle + 5)
    else if (e.key === 'Home') nextAngle = -180
    else if (e.key === 'End') nextAngle = 180

    if (nextAngle !== null) {
      e.preventDefault()
      setAngle(nextAngle)
    }
  }

  const activeColorStop = activeStop?.type === 'color' ? colorStops.find(s => s.id === activeStop.id) : null
  const activeOpacityStop = activeStop?.type === 'opacity' ? opacityStops.find(s => s.id === activeStop.id) : null

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => {
        if (isColorPickerOpen) return
        if (!open) onClose()
      }}>
        <DialogContent className="max-w-[500px] bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-2xl shadow-2xl p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold mb-1 text-white">Gradient Editor</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Gradient Editor Area */}
            <div className="relative pt-7 pb-7 select-none">
              {/* Opacity Stops (Top) */}
              <div
                className="absolute top-0 left-0 right-0 h-7 cursor-pointer"
                onPointerDown={(e) => handlePointerDown(e, 'opacity')}
              >
                {opacityStops.map(stop => {
                  const isActive = activeStop?.id === stop.id
                  const fillVal = Math.round((1 - stop.opacity) * 255)
                  const swatchColor = `rgb(${fillVal}, ${fillVal}, ${fillVal})`
                  const strokeColor = isActive ? '#34d399' : '#000000'
                  const handleColor = '#7f7f7f'

                  return (
                    <div
                      key={stop.id}
                      role="slider"
                      tabIndex={0}
                      aria-label={`Opacity stop at ${Math.round(stop.position)}% (${Math.round(stop.opacity * 100)}% opacity)`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(stop.position)}
                      onKeyDown={(e) => handleStopKeyDown(e, 'opacity', stop)}
                      onFocus={() => setActiveStop({ type: 'opacity', id: stop.id })}
                      onPointerDown={(e) => handlePointerDown(e, 'opacity', stop.id)}
                      className="absolute top-[5px] -translate-x-1/2 cursor-pointer z-10 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                      style={{ left: `${stop.position}%` }}
                    >
                      <svg width="14" height="19" viewBox="0 0 14 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M1 1h12v11h-3.5L7 17.5 4.5 12H1V1z" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinejoin="round" />
                        <path d="M1 1h12v11h-3.5L7 17.5 4.5 12H1V1z" fill={handleColor} stroke={strokeColor} strokeWidth="1.5" strokeLinejoin="round" />
                        <rect x="3" y="3" width="8" height="7" fill={swatchColor} stroke="#000000" strokeWidth="1" />
                      </svg>
                    </div>
                  )
                })}
              </div>

              {/* Gradient Bar */}
              <div
                ref={barRef}
                className="h-12 w-full rounded-lg border border-zinc-600 shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)] relative overflow-hidden bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAADFJREFUOE9jZGBgEGHAA8CH/zMwMDKgCxijizMwMDAwMCGbgFE1jGoIRgwQo2E4EAQAcbMT8G9Vn7QAAAAASUVORK5CYII=')] bg-repeat"
              >
                <div className="absolute inset-0" style={{ background: previewGradient }} />
              </div>

              {/* Color Stops (Bottom) */}
              <div
                className="absolute bottom-0 left-0 right-0 h-7 cursor-pointer"
                onPointerDown={(e) => handlePointerDown(e, 'color')}
              >
                {colorStops.map(stop => {
                  const isActive = activeStop?.id === stop.id
                  const strokeColor = isActive ? '#34d399' : '#000000'
                  const handleColor = '#7f7f7f'

                  return (
                    <div
                      key={stop.id}
                      role="slider"
                      tabIndex={0}
                      aria-label={`Color stop at ${Math.round(stop.position)}% (${stop.color}). Press Enter to pick color`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(stop.position)}
                      onKeyDown={(e) => handleStopKeyDown(e, 'color', stop)}
                      onFocus={() => setActiveStop({ type: 'color', id: stop.id })}
                      onPointerDown={(e) => handlePointerDown(e, 'color', stop.id)}
                      onDoubleClick={() => {
                        if (activeStop?.id === stop.id) {
                          setPickerInitialColor(stop.color)
                          setIsColorPickerOpen(true)
                        }
                      }}
                      className="absolute bottom-[5px] -translate-x-1/2 cursor-pointer z-10 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                      style={{ left: `${stop.position}%` }}
                    >
                      <svg width="14" height="19" viewBox="0 0 14 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M1 18h12V7H9.5L7 1.5 4.5 7H1v11z" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinejoin="round" />
                        <path d="M1 18h12V7H9.5L7 1.5 4.5 7H1v11z" fill={handleColor} stroke={strokeColor} strokeWidth="1.5" strokeLinejoin="round" />
                        <rect x="3" y="9" width="8" height="7" fill={stop.color} stroke="#000000" strokeWidth="1" />
                      </svg>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Stops Settings */}
            <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-700">
              <div className="text-sm font-semibold mb-3 pb-2 border-b border-zinc-800 text-zinc-200">Stops</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Opacity Settings */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="gradient-opacity-val" className="w-16 text-right text-xs text-zinc-300">
                      Opacity:
                    </Label>
                    <Input
                      id="gradient-opacity-val"
                      type="number"
                      min="0"
                      max="100"
                      disabled={!activeOpacityStop}
                      value={activeOpacityStop ? Math.round(activeOpacityStop.opacity * 100) : ''}
                      onChange={(e) => {
                        const val = Math.min(100, Math.max(0, parseInt(e.target.value) || 0)) / 100
                        setOpacityStops(prev => prev.map(s => s.id === activeStop?.id ? { ...s, opacity: val } : s))
                      }}
                      className="h-11 w-20 bg-zinc-950 border-zinc-500 text-sm text-center text-white focus-visible:ring-2 focus-visible:ring-emerald-400"
                    />
                    <span className="text-xs text-zinc-300">%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Label htmlFor="gradient-opacity-loc" className="w-16 text-right text-xs text-zinc-300">
                      Location:
                    </Label>
                    <Input
                      id="gradient-opacity-loc"
                      type="number"
                      min="0"
                      max="100"
                      disabled={!activeOpacityStop}
                      value={activeOpacityStop ? Math.round(activeOpacityStop.position) : ''}
                      onChange={(e) => {
                        const val = Math.min(100, Math.max(0, parseInt(e.target.value) || 0))
                        setOpacityStops(prev => prev.map(s => s.id === activeStop?.id ? { ...s, position: val } : s))
                      }}
                      className="h-11 w-20 bg-zinc-950 border-zinc-500 text-sm text-center text-white focus-visible:ring-2 focus-visible:ring-emerald-400"
                    />
                    <span className="text-xs text-zinc-300">%</span>
                  </div>
                </div>

                {/* Color Settings */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="gradient-color-swatch" className="w-16 text-right text-xs text-zinc-300">
                      Color:
                    </Label>
                    <button
                      id="gradient-color-swatch"
                      type="button"
                      disabled={!activeColorStop}
                      aria-label={activeColorStop ? `Pick stop color (${activeColorStop.color})` : 'Select a color stop first'}
                      className="h-11 w-20 rounded-lg border border-zinc-500 cursor-pointer shadow-inner disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                      style={{ backgroundColor: activeColorStop ? activeColorStop.color : '#09090b' }}
                      onClick={() => {
                        if (activeColorStop) {
                          setPickerInitialColor(activeColorStop.color)
                          setIsColorPickerOpen(true)
                        }
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Label htmlFor="gradient-color-loc" className="w-16 text-right text-xs text-zinc-300">
                      Location:
                    </Label>
                    <Input
                      id="gradient-color-loc"
                      type="number"
                      min="0"
                      max="100"
                      disabled={!activeColorStop}
                      value={activeColorStop ? Math.round(activeColorStop.position) : ''}
                      onChange={(e) => {
                        const val = Math.min(100, Math.max(0, parseInt(e.target.value) || 0))
                        setColorStops(prev => prev.map(s => s.id === activeStop?.id ? { ...s, position: val } : s))
                      }}
                      className="h-11 w-20 bg-zinc-950 border-zinc-500 text-sm text-center text-white focus-visible:ring-2 focus-visible:ring-emerald-400"
                    />
                    <span className="text-xs text-zinc-300">%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Global Settings */}
            <div className="flex items-center gap-4">
              <Label htmlFor="gradient-angle" className="text-sm text-zinc-200 w-16">
                Angle:
              </Label>
              <div className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-500 rounded-lg px-3 h-11 w-24 focus-within:ring-2 focus-within:ring-emerald-400">
                <input
                  id="gradient-angle"
                  type="number"
                  value={angle}
                  onChange={(e) => {
                    let val = parseInt(e.target.value) || 0
                    if (val > 180) val = 180
                    if (val < -180) val = -180
                    setAngle(val)
                  }}
                  className="bg-transparent border-0 outline-none w-full text-sm text-white text-right font-mono"
                />
                <span aria-hidden="true" className="text-xs text-zinc-300 select-none">°</span>
              </div>

              {/* Dial Component */}
              <div
                ref={dialRef}
                role="slider"
                tabIndex={0}
                aria-label="Gradient angle dial"
                aria-valuemin={-180}
                aria-valuemax={180}
                aria-valuenow={angle}
                onKeyDown={handleDialKeyDown}
                onPointerDown={handleDialPointerDown}
                className="w-11 h-11 rounded-full border border-zinc-500 relative cursor-crosshair select-none bg-zinc-900 flex items-center justify-center shadow-inner focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <div className="w-[5px] h-[5px] bg-zinc-300 rounded-full z-10" />
                <div
                  className="w-[1.5px] h-4 bg-emerald-400 absolute bottom-1/2 left-1/2 origin-bottom transition-transform duration-75 pointer-events-none"
                  style={{
                    transform: `translateX(-50%) rotate(${90 - angle}deg)`
                  }}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="h-11 px-5 bg-zinc-900 border-zinc-500 hover:bg-zinc-800 text-zinc-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={() => {
                  onSelectGradient(finalGradient)
                  onClose()
                }}
                className="h-11 px-6 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
              >
                OK
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ColorPickerDialog
        isOpen={isColorPickerOpen}
        onClose={() => setIsColorPickerOpen(false)}
        initialColor={pickerInitialColor}
        onSelectColor={(color) => {
          if (activeStop?.type === 'color') {
            setColorStops(prev => prev.map(s => s.id === activeStop.id ? { ...s, color } : s))
          }
        }}
      />
    </>
  )
}
