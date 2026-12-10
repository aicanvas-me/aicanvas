'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

// The frame's min-h-40 in px; an example that never outgrows it stays centred.
const BASE_MIN = 160

export function ExampleFrame({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  // Tallest height seen at this width: the frame never shrinks below it and the
  // example sits at its top, so a live example grows down and the page stays put.
  const [floor, setFloor] = useState(0)

  useLayoutEffect(() => {
    const frame = ref.current
    if (!frame) return
    let width = frame.clientWidth
    let max = 0
    const measure = () => {
      if (frame.clientWidth !== width) {
        width = frame.clientWidth
        max = 0
      }
      const cs = getComputedStyle(frame)
      const chrome =
        parseFloat(cs.paddingTop) +
        parseFloat(cs.paddingBottom) +
        parseFloat(cs.borderTopWidth) +
        parseFloat(cs.borderBottomWidth)
      let content = 0
      for (const child of Array.from(frame.children)) {
        content = Math.max(content, (child as HTMLElement).offsetHeight)
      }
      max = Math.max(max, Math.ceil(content + chrome))
      setFloor(max > BASE_MIN ? max : 0)
    }
    const ro = new ResizeObserver(measure)
    const watch = () => {
      ro.observe(frame)
      for (const child of Array.from(frame.children)) ro.observe(child)
    }
    const mo = new MutationObserver(() => {
      watch()
      measure()
    })
    watch()
    mo.observe(frame, { childList: true })
    measure()
    return () => {
      ro.disconnect()
      mo.disconnect()
    }
  }, [])

  return (
    <figure className="min-w-0">
      <figcaption className="mb-2 text-sm font-semibold text-sand-900 dark:text-sand-50">{title}</figcaption>
      <div
        ref={ref}
        data-preview-fullscreen
        style={floor ? { minHeight: floor } : undefined}
        className={`flex min-h-40 justify-center overflow-hidden rounded-card border border-sand-200 bg-sand-50 p-4 sm:p-8 dark:border-sand-800 dark:bg-sand-950 ${
          floor ? 'items-start' : 'items-center'
        }`}
      >
        {children}
      </div>
    </figure>
  )
}
