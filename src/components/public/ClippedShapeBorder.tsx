import { useId } from 'react'

export type ClippedShapeType = 'cut-corners' | 'hexagon' | 'diamond'
export type ClippedBevelVariant = 'neumorphism' | 'claymorphism'

const CLIPPED_SHADOW_CUTOUT_PATHS: Record<ClippedShapeType, string> = {
  'cut-corners':
    'polygon(evenodd, 0% 0%, 66px 0%, 66px 56px, calc(100% - 66px) 56px, calc(100% - 56px) 66px, calc(100% - 56px) calc(100% - 66px), calc(100% - 66px) calc(100% - 56px), 66px calc(100% - 56px), 56px calc(100% - 66px), 56px 66px, 66px 56px, 66px 0%, 100% 0%, 100% 100%, 0% 100%)',
  hexagon:
    'polygon(evenodd, 0% 0%, 50% 0%, 50% 56px, calc(95% - 50.4px) 56px, calc(100% - 56px) 50%, calc(95% - 50.4px) calc(100% - 56px), calc(5% + 50.4px) calc(100% - 56px), 56px 50%, calc(5% + 50.4px) 56px, 50% 56px, 50% 0%, 100% 0%, 100% 100%, 0% 100%)',
  diamond:
    'polygon(evenodd, 0% 0%, 50% 0%, 50% 56px, calc(100% - 56px) 50%, 50% calc(100% - 56px), 56px 50%, 50% 56px, 50% 0%, 100% 0%, 100% 100%, 0% 100%)',
}

interface SolidOffsetShadow {
  x: number
  y: number
  color: string
}

interface ClippedShapeShadowProps {
  shape: ClippedShapeType
  filter?: string
  hoverFilter?: string
  casterColor?: string
  solidOffset?: SolidOffsetShadow
}

/**
 * Renders an exterior-only polygon drop shadow behind semi-transparent clipped
 * buttons without dimming the outer shadow or shadowing foreground icon/text.
 */
export function ClippedShapeShadow({
  shape,
  filter,
  hoverFilter,
  casterColor = '#000000',
  solidOffset,
}: ClippedShapeShadowProps) {
  const shapeClass = `shape-${shape}`

  if (solidOffset) {
    return (
      <span
        aria-hidden="true"
        data-shape-shadow={shape}
        data-shape-shadow-mode="solid-offset"
        className="pointer-events-none absolute -inset-[56px] z-0 transition-transform group-hover:translate-x-[2px] group-hover:translate-y-[2px]"
        style={{ clipPath: CLIPPED_SHADOW_CUTOUT_PATHS[shape] }}
      >
        <span
          className={`absolute inset-[56px] ${shapeClass} transition-transform group-hover:opacity-0`}
          style={{
            backgroundColor: solidOffset.color,
            transform: `translate(${solidOffset.x}px, ${solidOffset.y}px)`,
          }}
        />
        <span
          className={`absolute inset-[56px] ${shapeClass} opacity-0 group-hover:opacity-100 transition-transform`}
          style={{
            backgroundColor: solidOffset.color,
            transform: `translate(${solidOffset.x / 2}px, ${solidOffset.y / 2}px)`,
          }}
        />
      </span>
    )
  }

  return (
    <span
      aria-hidden="true"
      data-shape-shadow={shape}
      className="pointer-events-none absolute -inset-[56px] z-0"
      style={{ clipPath: CLIPPED_SHADOW_CUTOUT_PATHS[shape] }}
    >
      <span
        className={`absolute inset-[56px] transition-opacity duration-200 ${hoverFilter ? 'group-hover:opacity-0' : ''}`}
        style={{ filter }}
      >
        <span className={`block w-full h-full ${shapeClass}`} style={{ backgroundColor: casterColor }} />
      </span>

      {hoverFilter && (
        <span
          className="absolute inset-[56px] opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          style={{ filter: hoverFilter }}
        >
          <span className={`block w-full h-full ${shapeClass}`} style={{ backgroundColor: casterColor }} />
        </span>
      )}
    </span>
  )
}

interface ClippedShapeInsetGlowProps {
  shape: ClippedShapeType
  color: string
}

/**
 * Renders an interior-only polygon inset glow starting strictly inside the 2px border
 * so the translucent border ring separates the outer and inner neon halos cleanly.
 */
export function ClippedShapeInsetGlow({ shape, color }: ClippedShapeInsetGlowProps) {
  const cutoutClipPath = CLIPPED_SHADOW_CUTOUT_PATHS[shape]

  return (
    <span
      aria-hidden="true"
      data-shape-inset-glow={shape}
      className={`pointer-events-none absolute inset-[2px] z-0 shape-${shape}`}
    >
      <span className="pointer-events-none absolute -inset-[56px]">
        <span
          className="block w-full h-full transition-opacity duration-200 group-hover:opacity-0"
          style={{ filter: `drop-shadow(0 0 12px ${color})` }}
        >
          <span
            className="block w-full h-full"
            style={{ backgroundColor: color, clipPath: cutoutClipPath }}
          />
        </span>

        <span
          className="block w-full h-full absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          style={{ filter: `drop-shadow(0 0 22px ${color})` }}
        >
          <span
            className="block w-full h-full"
            style={{ backgroundColor: color, clipPath: cutoutClipPath }}
          />
        </span>
      </span>
    </span>
  )
}

interface ClippedShapeBorderProps {
  shape: ClippedShapeType
  strokeColor: string
  strokeColorEnd?: string
  strokeWidth?: number
  bevel?: ClippedBevelVariant
  className?: string
}

/**
 * Vector polygon border and inner bevel overlay for clip-path button shapes
 * whose CSS borders and inset box-shadows are sliced off by clip-path.
 */
export function ClippedShapeBorder({
  shape,
  strokeColor,
  strokeColorEnd,
  strokeWidth = 1,
  bevel,
  className = '',
}: ClippedShapeBorderProps) {
  const uid = useId().replace(/:/g, '')
  const doubledWidth = strokeWidth * 2

  const lightStop = bevel === 'claymorphism' ? 'rgba(255, 255, 255, 0.38)' : 'rgba(255, 255, 255, 0.28)'
  const darkStop = bevel === 'claymorphism' ? 'rgba(0, 0, 0, 0.68)' : 'rgba(0, 0, 0, 0.56)'

  if (shape === 'hexagon' || shape === 'diamond') {
    const points =
      shape === 'hexagon'
        ? '5,0 95,0 100,50 95,100 5,100 0,50'
        : '50,0 100,50 50,100 0,50'
    const gradId = `bevel-grad-${uid}`
    const strokeGradId = `stroke-grad-${uid}`

    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        data-shape-border={shape}
        data-shape-bevel={bevel || 'none'}
        className={`pointer-events-none absolute inset-0 w-full h-full z-0 ${className}`}
      >
        {(bevel || strokeColorEnd) && (
          <defs>
            {bevel && (
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={lightStop} />
                <stop offset="44%" stopColor="rgba(255, 255, 255, 0.03)" />
                <stop offset="56%" stopColor="rgba(0, 0, 0, 0.1)" />
                <stop offset="100%" stopColor={darkStop} />
              </linearGradient>
            )}
            {strokeColorEnd && (
              <linearGradient id={strokeGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={strokeColor} />
                <stop offset="50%" stopColor={strokeColor} />
                <stop offset="100%" stopColor={strokeColorEnd} />
              </linearGradient>
            )}
          </defs>
        )}

        {bevel && (
          <>
            <polygon
              points={points}
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth={bevel === 'claymorphism' ? 20 : 14}
              opacity={0.55}
              vectorEffect="non-scaling-stroke"
            />
            <polygon
              points={points}
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth={bevel === 'claymorphism' ? 11 : 7}
              opacity={0.75}
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}

        <polygon
          points={points}
          fill="none"
          stroke={strokeColorEnd ? `url(#${strokeGradId})` : strokeColor}
          strokeWidth={doubledWidth}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    )
  }

  // Cut-corners (10px chamfer at all 4 corners)
  const bevelThickness = bevel === 'claymorphism' ? 9 : 6
  const brStrokeColor = strokeColorEnd || strokeColor
  const midStrokeColor = strokeColorEnd
    ? `linear-gradient(to right, ${strokeColor}, ${strokeColorEnd})`
    : undefined
  const vertMidStrokeColor = strokeColorEnd
    ? `linear-gradient(to bottom, ${strokeColor}, ${strokeColorEnd})`
    : undefined

  return (
    <span
      aria-hidden="true"
      data-shape-border="cut-corners"
      data-shape-bevel={bevel || 'none'}
      className={`pointer-events-none absolute inset-0 z-0 ${className}`}
    >
      {bevel && (
        <>
          <span
            className="absolute top-0 left-[10px] right-[10px]"
            style={{
              height: bevelThickness,
              background: `linear-gradient(to bottom, ${lightStop}, transparent)`,
            }}
          />
          <span
            className="absolute left-0 top-[10px] bottom-[10px]"
            style={{
              width: bevelThickness,
              background: `linear-gradient(to right, ${lightStop}, transparent)`,
            }}
          />
          <span
            className="absolute bottom-0 left-[10px] right-[10px]"
            style={{
              height: bevelThickness + 1,
              background: `linear-gradient(to top, ${darkStop}, transparent)`,
            }}
          />
          <span
            className="absolute right-0 top-[10px] bottom-[10px]"
            style={{
              width: bevelThickness + 1,
              background: `linear-gradient(to left, ${darkStop}, transparent)`,
            }}
          />
          <svg width="11" height="11" viewBox="0 0 11 11" className="absolute top-0 left-0">
            <line x1="0" y1="10" x2="10" y2="0" stroke={lightStop} strokeWidth={8} />
          </svg>
          <svg width="11" height="11" viewBox="0 0 11 11" className="absolute bottom-0 right-0">
            <line x1="11" y1="1" x2="1" y2="11" stroke={darkStop} strokeWidth={9} />
          </svg>
        </>
      )}

      {/* Crisp 1px/2px outer polygon outline */}
      <span
        className="absolute top-0 left-[10px] right-[10px]"
        style={{
          height: strokeWidth,
          ...(midStrokeColor ? { background: midStrokeColor } : { backgroundColor: strokeColor }),
        }}
      />
      <span
        className="absolute bottom-0 left-[10px] right-[10px]"
        style={{
          height: strokeWidth,
          backgroundColor: brStrokeColor,
        }}
      />
      <span
        className="absolute left-0 top-[10px] bottom-[10px]"
        style={{
          width: strokeWidth,
          ...(vertMidStrokeColor ? { background: vertMidStrokeColor } : { backgroundColor: strokeColor }),
        }}
      />
      <span
        className="absolute right-0 top-[10px] bottom-[10px]"
        style={{
          width: strokeWidth,
          backgroundColor: brStrokeColor,
        }}
      />

      <svg width="11" height="11" viewBox="0 0 11 11" className="absolute top-0 left-0">
        <line x1="0" y1="10" x2="10" y2="0" stroke={strokeColor} strokeWidth={doubledWidth} />
      </svg>
      <svg width="11" height="11" viewBox="0 0 11 11" className="absolute top-0 right-0">
        <line x1="1" y1="0" x2="11" y2="10" stroke={brStrokeColor} strokeWidth={doubledWidth} />
      </svg>
      <svg width="11" height="11" viewBox="0 0 11 11" className="absolute bottom-0 right-0">
        <line x1="11" y1="1" x2="1" y2="11" stroke={brStrokeColor} strokeWidth={doubledWidth} />
      </svg>
      <svg width="11" height="11" viewBox="0 0 11 11" className="absolute bottom-0 left-0">
        <line x1="0" y1="1" x2="10" y2="11" stroke={brStrokeColor} strokeWidth={doubledWidth} />
      </svg>
    </span>
  )
}
