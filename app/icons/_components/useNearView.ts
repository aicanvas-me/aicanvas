'use client'

import { useEffect, useState, type RefObject } from 'react'

// One observer for every tile: a tile draws its icon only while it is within a
// screen of the viewport, so a slider change redraws dozens of icons, not a thousand.
const callbacks = new WeakMap<Element, (near: boolean) => void>()
let observer: IntersectionObserver | null = null

function shared() {
  observer ??= new IntersectionObserver(
    (entries) => entries.forEach((entry) => callbacks.get(entry.target)?.(entry.isIntersecting)),
    { rootMargin: '100% 0px' },
  )
  return observer
}

export function useNearView(ref: RefObject<Element | null>) {
  // no observer (server, old browser): draw everything, as before
  const [near, setNear] = useState(() => typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    callbacks.set(el, setNear)
    shared().observe(el)
    return () => {
      shared().unobserve(el)
      callbacks.delete(el)
    }
  }, [ref])
  return near
}
