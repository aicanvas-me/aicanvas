'use client'

import { useInView } from 'framer-motion'
import { useRef, type ReactNode } from 'react'
import { StageLight } from '../../../components/StageLight'
import { useMedia } from '../../../home/useMedia'

export const MONO = 'font-mono text-[12px] leading-relaxed'
export const DIM = 'text-sand-600 dark:text-sand-400'
export const INK = 'text-sand-900 dark:text-sand-50'
export const EASE = [0.16, 1, 0.3, 1] as const
export const SURFACE = 'border border-sand-200 bg-sand-50 dark:border-sand-800 dark:bg-sand-950'

// In view (and staying so) plus the reduced-motion answer, the gate every moving part uses.
export function useStage<T extends Element>() {
  const ref = useRef<T>(null)
  const seen = useInView(ref, { once: true, margin: '-20% 0px' })
  const live = useInView(ref, { margin: '-20% 0px' })
  const still = useMedia('(prefers-reduced-motion: reduce)', false)
  return { ref, seen, live, still }
}

export function Lit({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-section ${className}`}>
      <StageLight />
      <div className="relative">{children}</div>
    </div>
  )
}

export function Tile({ children, on = false, className = 'h-12 w-12' }: { children: ReactNode; on?: boolean; className?: string }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-[12px] border transition-colors duration-300 ${className} ${
        on
          ? 'border-sand-300 bg-sand-50 text-sand-900 shadow-sm dark:border-sand-600 dark:bg-sand-800 dark:text-sand-50'
          : 'border-sand-200 bg-sand-50 text-sand-700 dark:border-sand-800 dark:bg-sand-950 dark:text-sand-300'
      }`}
    >
      {children}
    </span>
  )
}

// The 24 unit grid as a background: a hairline per unit, a firmer one every 4.
export function gridBackground(cell: number) {
  const thin = 'color-mix(in srgb, currentColor 7%, transparent)'
  const firm = 'color-mix(in srgb, currentColor 14%, transparent)'
  return {
    backgroundImage: [
      `linear-gradient(to right, ${firm} 1px, transparent 1px)`,
      `linear-gradient(to bottom, ${firm} 1px, transparent 1px)`,
      `linear-gradient(to right, ${thin} 1px, transparent 1px)`,
      `linear-gradient(to bottom, ${thin} 1px, transparent 1px)`,
    ].join(', '),
    backgroundSize: `${cell * 4}px ${cell * 4}px, ${cell * 4}px ${cell * 4}px, ${cell}px ${cell}px, ${cell}px ${cell}px`,
  }
}
