interface ClippedShapeBorderProps {
  shape: 'cut-corners' | 'hexagon' | 'diamond'
  strokeColor: string
  strokeWidth?: number
  className?: string
}

/**
 * Vector polygon border overlay for clip-path button shapes whose CSS borders
 * are otherwise sliced off by clip-path: polygon(...).
 */
export function ClippedShapeBorder({
  shape,
  strokeColor,
  strokeWidth = 1,
  className = '',
}: ClippedShapeBorderProps) {
  const doubledWidth = strokeWidth * 2

  if (shape === 'hexagon' || shape === 'diamond') {
    const points =
      shape === 'hexagon'
        ? '5,0 95,0 100,50 95,100 5,100 0,50'
        : '50,0 100,50 50,100 0,50'

    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        data-shape-border={shape}
        className={`pointer-events-none absolute inset-0 w-full h-full z-20 ${className}`}
      >
        <polygon
          points={points}
          fill="none"
          stroke={strokeColor}
          strokeWidth={doubledWidth}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    )
  }

  return (
    <span
      aria-hidden="true"
      data-shape-border="cut-corners"
      className={`pointer-events-none absolute inset-0 z-20 ${className}`}
    >
      <span
        className="absolute top-0 left-[10px] right-[10px]"
        style={{ height: strokeWidth, backgroundColor: strokeColor }}
      />
      <span
        className="absolute bottom-0 left-[10px] right-[10px]"
        style={{ height: strokeWidth, backgroundColor: strokeColor }}
      />
      <span
        className="absolute left-0 top-[10px] bottom-[10px]"
        style={{ width: strokeWidth, backgroundColor: strokeColor }}
      />
      <span
        className="absolute right-0 top-[10px] bottom-[10px]"
        style={{ width: strokeWidth, backgroundColor: strokeColor }}
      />

      <svg
        width="11"
        height="11"
        viewBox="0 0 11 11"
        className="absolute top-0 left-0"
      >
        <line x1="0" y1="10" x2="10" y2="0" stroke={strokeColor} strokeWidth={doubledWidth} />
      </svg>
      <svg
        width="11"
        height="11"
        viewBox="0 0 11 11"
        className="absolute top-0 right-0"
      >
        <line x1="1" y1="0" x2="11" y2="10" stroke={strokeColor} strokeWidth={doubledWidth} />
      </svg>
      <svg
        width="11"
        height="11"
        viewBox="0 0 11 11"
        className="absolute bottom-0 right-0"
      >
        <line x1="11" y1="1" x2="1" y2="11" stroke={strokeColor} strokeWidth={doubledWidth} />
      </svg>
      <svg
        width="11"
        height="11"
        viewBox="0 0 11 11"
        className="absolute bottom-0 left-0"
      >
        <line x1="0" y1="1" x2="10" y2="11" stroke={strokeColor} strokeWidth={doubledWidth} />
      </svg>
    </span>
  )
}
