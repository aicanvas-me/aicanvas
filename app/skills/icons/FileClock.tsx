import type { CSSProperties } from 'react'
import { Clock } from '@/app/_icons/icons/clock'
import { File } from '@/app/_icons/icons/file'

// The skill's file-clock: the file one unit left and cut round the corner, the clock at `s` on it.
export function FileClock({ size = 24, s = 0.5 }: { size?: number; s?: number }) {
  const u = size / 24
  const c = 21 - 9 * s
  const hole = (9 * s + 1.75) * u
  const mask = `radial-gradient(circle at ${(c + 1) * u}px ${c * u}px, transparent ${hole}px, #000 ${hole + 0.5}px)`
  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      <span className="absolute inset-0" style={{ transform: `translateX(${-u}px)`, maskImage: mask, WebkitMaskImage: mask }}>
        <File size={size} />
      </span>
      <span
        className="absolute"
        style={{ left: (c - 12 * s) * u, top: (c - 12 * s) * u, '--aic-icon-stroke': 1.515 / s } as CSSProperties}
      >
        <Clock size={size * s} />
      </span>
    </span>
  )
}
