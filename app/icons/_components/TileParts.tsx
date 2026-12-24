'use client'

import { useRef, type CSSProperties, type ReactNode } from 'react'
import { GRID_PART_CLASS, ICON_GRID_CLASS } from '../_lib/tile-grid'
import { NearContext, useNearView } from './useNearView'

// Whole rows of 3, 4, 5 and 6 columns, so the parts join into one grid.
export const PART_SIZE = 60

/** A long grid in parts: the browser and the page watch each part, not every tile. */
export function TileParts({ children }: { children: ReactNode[] }) {
  const parts = Array.from({ length: Math.ceil(children.length / PART_SIZE) }, (_, i) => children.slice(i * PART_SIZE, (i + 1) * PART_SIZE))
  return (
    <div className="space-y-3 [container-type:inline-size]">
      {parts.map((tiles, index) => (
        <TilePart key={index}>{tiles}</TilePart>
      ))}
    </div>
  )
}

function TilePart({ children }: { children: ReactNode[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const near = useNearView(ref)
  const rows = Object.fromEntries([3, 4, 5, 6].map((columns) => [`--rows-${columns}`, Math.ceil(children.length / columns)]))
  return (
    <NearContext.Provider value={near}>
      <div ref={ref} className={`${ICON_GRID_CLASS} ${GRID_PART_CLASS}`} style={rows as CSSProperties}>
        {children}
      </div>
    </NearContext.Provider>
  )
}
