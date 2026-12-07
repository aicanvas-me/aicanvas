'use client'

import { useEffect, useState } from 'react'
import { weightStroke, type IconWeight } from '../_lib/icon-utils'
import { isPreview, previewSrc } from '../_lib/preview'

// A preview is an image: swapping it (new weight or style) would blank the icon until it loads.
// Keep drawing the last icon until the new image is decoded, then swap in one frame.
function useShown(markup: string, weight: IconWeight, large: boolean) {
  const next = { markup, weight }
  const [shown, setShown] = useState(next)
  const src = isPreview(markup) ? previewSrc(markup, large, weight) : null
  const same = shown.markup === markup && shown.weight === weight
  // a vector draws at once: take it during render, so a later preview swaps from it
  if (!same && !src) setShown(next)
  useEffect(() => {
    if (same || !src) return
    let alive = true
    const img = new Image()
    img.src = src
    img.decode().catch(() => undefined).then(() => alive && setShown({ markup, weight }))
    return () => {
      alive = false
    }
  }, [same, src, markup, weight])
  return same || !src ? next : shown
}


export function IconSvg({
  markup,
  size,
  weight,
  colour = 'currentColor',
  className = '',
  label,
  large = false,
}: {
  markup: string
  // pixels, or any CSS length when the box decides the size
  size: number | string
  weight: IconWeight
  colour?: string
  className?: string
  label?: string
  // a paid preview drawn big takes the sharp large raster
  large?: boolean
}) {
  const shown = useShown(markup, weight, large)
  markup = shown.markup
  weight = shown.weight
  if (isPreview(markup)) {
    const mask = `url(${previewSrc(markup, large, weight)}) center / contain no-repeat`
    return (
      <span
        className={`inline-block shrink-0 ${className}`}
        style={{ width: size, height: size, backgroundColor: colour, mask, WebkitMask: mask }}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
      />
    )
  }
  return (
    <svg
      viewBox="0 0 24 24"
      width={typeof size === 'number' ? size : undefined}
      height={typeof size === 'number' ? size : undefined}
      fill="none"
      stroke="currentColor"
      strokeWidth={weightStroke(weight)}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={typeof size === 'number' ? { color: colour } : { color: colour, width: size, height: size }}
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  )
}
