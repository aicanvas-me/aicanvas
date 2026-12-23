'use client'

import { useEffect, useMemo, useRef } from 'react'
import { weightStroke, type IconWeight } from '../_lib/icon-utils'
import type { Gradient } from '../_lib/gradients'
import type { Lamp, Look3D } from '../_lib/lamp'

export type Depth = { lamp: Lamp; padOf: (size: number) => number; gradient: Gradient | null; dark: boolean }

/** A grid's 3D icon. Its lamp draws it and fades it in; nothing flat shows before that. */
export function TileIcon3D({
  markup,
  size,
  weight,
  colour,
  depth: { lamp, padOf, gradient, dark },
}: {
  markup: string
  size: number
  weight: IconWeight
  colour: string
  depth: Depth
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const item = useRef<ReturnType<Lamp['add']> | null>(null)
  const look = useMemo<Look3D>(
    () => ({ markup, size, stroke: weightStroke(weight), color: colour, gradient, dark }),
    [markup, size, weight, colour, gradient, dark],
  )
  const latest = useRef(look)
  useEffect(() => {
    latest.current = look
    item.current?.update(look)
  }, [look])
  useEffect(() => {
    const canvas = canvasRef.current
    const tile = canvas?.closest('[data-icon-tile]')
    if (!canvas || !tile) return
    const added = lamp.add(tile, canvas, latest.current)
    item.current = added
    return () => {
      added.remove()
      item.current = null
    }
  }, [lamp])
  const box = size + 2 * padOf(size)
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 hidden max-w-none -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-200 ease-out data-[drawn]:opacity-100 motion-reduce:transition-none"
        style={{ width: box, height: box }}
      />
    </span>
  )
}
