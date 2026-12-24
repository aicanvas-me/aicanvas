'use client'

import { createContext, startTransition, useLayoutEffect, useState, useSyncExternalStore, type RefObject } from 'react'

// In screens: far enough ahead for a hard flick, few enough icons for a slider to redraw.
const AHEAD = 1.5
const callbacks = new WeakMap<Element, (near: boolean) => void>()
const observers = new Map<Element | null, IntersectionObserver>()

/** Whether the tiles below are near the screen. */
export const NearContext = createContext(true)

function observerFor(root: Element | null) {
  let observer = observers.get(root)
  if (!observer) {
    observer = new IntersectionObserver(
      // a transition, so sixty icons that come near do not hold up a scroll
      (entries) => startTransition(() => entries.forEach((entry) => callbacks.get(entry.target)?.(entry.isIntersecting))),
      // rootMargin grows the root only, so the root is the page's own scroller
      { root, rootMargin: `${AHEAD * 100}% 0px` },
    )
    observers.set(root, observer)
  }
  return observer
}

const never = () => () => {}

export function useNearView(ref: RefObject<Element | null>) {
  // Near in the server's page, which holds every icon; a page opened later starts empty.
  const fromServer = useSyncExternalStore(never, () => false, () => true)
  const [near, setNear] = useState(fromServer || typeof IntersectionObserver === 'undefined')
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const root = el.closest('.app-scroll-column')
    const box = el.getBoundingClientRect()
    if (box.top < innerHeight * (1 + AHEAD) && box.bottom > -innerHeight * AHEAD) setNear(true)
    const observer = observerFor(root)
    callbacks.set(el, setNear)
    observer.observe(el)
    return () => {
      observer.unobserve(el)
      callbacks.delete(el)
    }
  }, [ref])
  return near
}
