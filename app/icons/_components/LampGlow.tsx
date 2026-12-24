'use client'

import { useEffect, useRef } from 'react'
import type { Lamp } from '../_lib/lamp'

/** A faint light under the cursor, about one tile wide, which the lamp draws. */
export function GridGlow({ lamp, dark }: { lamp: Lamp; dark: boolean }) {
  const glowRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    lamp.setGlow(glowRef.current, dark)
    return () => lamp.setGlow(null)
  }, [lamp, dark])
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-clip mix-blend-soft-light dark:mix-blend-normal">
      <canvas ref={glowRef} className="invisible sticky top-0 block h-screen w-full" />
    </div>
  )
}
