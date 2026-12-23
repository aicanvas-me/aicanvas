'use client'

import { useEffect, useState, type RefObject } from 'react'

// A tile draws only within two screens of its scroller: far enough ahead for a hard
// flick, few enough that a slider redraws a hundred icons and not a thousand.
const callbacks = new WeakMap<Element, (near: boolean) => void>()
const observers = new Map<Element | null, IntersectionObserver>()

function observerFor(root: Element | null) {
  let observer = observers.get(root)
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => callbacks.get(entry.target)?.(entry.isIntersecting)),
      // rootMargin grows the root only, so the root is the page's own scroller
      { root, rootMargin: '200% 0px' },
    )
    observers.set(root, observer)
  }
  return observer
}

export function useNearView(ref: RefObject<Element | null>) {
  // Near on server and first client render alike; the first callback turns far tiles off.
  const [near, setNear] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = observerFor(el.closest('.app-scroll-column'))
    callbacks.set(el, setNear)
    observer.observe(el)
    return () => {
      observer.unobserve(el)
      callbacks.delete(el)
    }
  }, [ref])
  return near
}
