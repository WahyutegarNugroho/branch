import { hexToRgb, rgbToHex } from '@/lib/color-utils'

export interface Stop {
  id: string
  position: number
}

export interface ColorStop extends Stop {
  color: string
}

export interface OpacityStop extends Stop {
  opacity: number
}

export function parseGradient(gradientStr: string) {
  let colorStops: ColorStop[] = [
    { id: 'c1', color: '#000000', position: 0 },
    { id: 'c2', color: '#ffffff', position: 100 }
  ]
  let opacityStops: OpacityStop[] = [
    { id: 'o1', opacity: 1, position: 0 },
    { id: 'o2', opacity: 1, position: 100 }
  ]
  let angle = 90 // Photoshop 90deg is straight UP

  if (!gradientStr || !gradientStr.includes('gradient')) {
    return { colorStops, opacityStops, angle }
  }

  try {
    const angleMatch = gradientStr.match(/linear-gradient\(([\d.-]+)deg/)
    if (angleMatch) {
      const cssAngle = parseFloat(angleMatch[1])
      let psAngle = (90 - cssAngle) % 360
      if (psAngle < -180) psAngle += 360
      if (psAngle > 180) psAngle -= 360
      angle = psAngle
    }

    const stopRegex = /(rgba?\([^)]+\)|#[a-fA-F0-9]+)\s+(\d+)%/g
    let match
    const extractedColorStops: ColorStop[] = []
    const extractedOpacityStops: OpacityStop[] = []
    let idCounter = 0

    while ((match = stopRegex.exec(gradientStr)) !== null) {
      const colorPart = match[1]
      const pos = parseFloat(match[2])
      idCounter++

      let hex = '#000000'
      let op = 1

      if (colorPart.startsWith('#')) {
        hex = colorPart
      } else if (colorPart.startsWith('rgba')) {
        const rgbaMatch = colorPart.match(/rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)/)
        if (rgbaMatch) {
          hex = rgbToHex(parseInt(rgbaMatch[1]), parseInt(rgbaMatch[2]), parseInt(rgbaMatch[3]))
          op = parseFloat(rgbaMatch[4])
        }
      } else if (colorPart.startsWith('rgb')) {
        const rgbMatch = colorPart.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/)
        if (rgbMatch) {
          hex = rgbToHex(parseInt(rgbMatch[1]), parseInt(rgbMatch[2]), parseInt(rgbMatch[3]))
        }
      }

      extractedColorStops.push({ id: `c_${idCounter}`, color: hex, position: pos })
      extractedOpacityStops.push({ id: `o_${idCounter}`, opacity: op, position: pos })
    }

    if (extractedColorStops.length > 0) {
      colorStops = extractedColorStops
      opacityStops = extractedOpacityStops
    }
  } catch {
    // Ignore, use defaults
  }

  return { colorStops, opacityStops, angle }
}

export function generateGradient(colorStops: ColorStop[], opacityStops: OpacityStop[], angle: number) {
  const cStops = [...colorStops].sort((a, b) => a.position - b.position)
  const oStops = [...opacityStops].sort((a, b) => a.position - b.position)

  const positions = Array.from(new Set([...cStops.map(s => s.position), ...oStops.map(s => s.position)])).sort((a, b) => a - b)

  const getColorAt = (pos: number) => {
    if (cStops.length === 0) return { r: 0, g: 0, b: 0 }
    if (pos <= cStops[0].position) return hexToRgb(cStops[0].color)
    if (pos >= cStops[cStops.length - 1].position) return hexToRgb(cStops[cStops.length - 1].color)

    let left = cStops[0], right = cStops[cStops.length - 1]
    for (let i = 0; i < cStops.length - 1; i++) {
      if (pos >= cStops[i].position && pos <= cStops[i + 1].position) {
        left = cStops[i]
        right = cStops[i + 1]
        break
      }
    }
    const ratio = right.position === left.position ? 0 : (pos - left.position) / (right.position - left.position)
    const rgbL = hexToRgb(left.color)
    const rgbR = hexToRgb(right.color)
    return {
      r: Math.round(rgbL.r + (rgbR.r - rgbL.r) * ratio),
      g: Math.round(rgbL.g + (rgbR.g - rgbL.g) * ratio),
      b: Math.round(rgbL.b + (rgbR.b - rgbL.b) * ratio)
    }
  }

  const getOpacityAt = (pos: number) => {
    if (oStops.length === 0) return 1
    if (pos <= oStops[0].position) return oStops[0].opacity
    if (pos >= oStops[oStops.length - 1].position) return oStops[oStops.length - 1].opacity

    let left = oStops[0], right = oStops[oStops.length - 1]
    for (let i = 0; i < oStops.length - 1; i++) {
      if (pos >= oStops[i].position && pos <= oStops[i + 1].position) {
        left = oStops[i]
        right = oStops[i + 1]
        break
      }
    }
    const ratio = right.position === left.position ? 0 : (pos - left.position) / (right.position - left.position)
    return left.opacity + (right.opacity - left.opacity) * ratio
  }

  const cssStops = positions.map(pos => {
    const c = getColorAt(pos)
    const o = getOpacityAt(pos)
    return `rgba(${c.r}, ${c.g}, ${c.b}, ${o}) ${pos}%`
  })

  const cssAngle = (90 - angle) % 360
  return `linear-gradient(${cssAngle}deg, ${cssStops.join(', ')})`
}
