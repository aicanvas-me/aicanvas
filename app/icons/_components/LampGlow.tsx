'use client'

import { useCallback } from 'react'
import type { Lamp } from '../_lib/lamp'

/** A faint light under the cursor, about one tile wide; its parent is the box the lamp measures from. */
export function GridGlow({ lamp }: { lamp: Lamp }) {
  const glowRef = useCallback((glow: HTMLElement | null) => lamp.setGlow(glow), [lamp])
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden mix-blend-soft-light dark:mix-blend-normal">
      <div
        ref={glowRef}
        className="absolute -left-32 -top-32 size-64 rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.5),transparent)] opacity-0 dark:bg-[radial-gradient(closest-side,rgba(244,244,250,0.08),transparent)]"
      />
    </div>
  )
}
