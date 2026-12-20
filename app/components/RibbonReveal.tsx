'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { X } from '@/app/_icons/icons/x'
import { isChromeless } from './TopBar'
import { usePremiumDetails } from './billing/usePremiumStatus'

const PAGE_SCROLLER = '.aic-page-scroll'
// A page with less to scroll keeps the ribbon, or collapsing it would bounce the scroll.
const MIN_OVERFLOW = 160

const setClosedCookie = (name: string) => {
  document.cookie = `${name}=1; path=/; max-age=604800; samesite=lax`
}

// Hides its child on scroll down, shows it on scroll up, and for a week after the X.
export function RibbonReveal({ children, closeCookie }: { children: ReactNode; closeCookie: string }) {
  const pathname = usePathname() ?? '/'
  const [shown, setShown] = useState(true)
  const [closed, setClosed] = useState(false)
  const { lifetime } = usePremiumDetails()
  const last = useRef(new WeakMap<Element, number>())
  const lockedUntil = useRef(0)
  const shownRef = useRef(true)

  // A new page starts at its top, so the ribbon comes back with it.
  const [pagePath, setPagePath] = useState(pathname)
  if (pagePath !== pathname) {
    setPagePath(pathname)
    setShown(true)
  }
  // Lifetime owners get the closed cookie, so their next page load has no ribbon.
  useEffect(() => {
    if (lifetime) setClosedCookie(closeCookie)
  }, [lifetime, closeCookie])
  useEffect(() => {
    shownRef.current = shown
  }, [shown])

  useEffect(() => {
    const onScroll = (e: Event) => {
      const el = e.target === document ? document.scrollingElement : (e.target as Element)
      if (!el || !(el === document.scrollingElement || el.matches(PAGE_SCROLLER))) return
      const top = el.scrollTop
      const prev = last.current.get(el) ?? 0
      if (top === prev) return
      last.current.set(el, top)
      if (performance.now() < lockedUntil.current) return
      const next = top < 8 || el.scrollHeight - el.clientHeight < MIN_OVERFLOW ? true : top < prev
      if (Math.abs(top - prev) < 4 && next !== true) return
      if (next !== shownRef.current) {
        shownRef.current = next
        lockedUntil.current = performance.now() + 300
        setShown(next)
      }
    }
    document.addEventListener('scroll', onScroll, { capture: true, passive: true })
    return () => document.removeEventListener('scroll', onScroll, { capture: true })
  }, [])

  if (isChromeless(pathname)) return null

  const close = () => {
    setClosedCookie(closeCookie)
    setClosed(true)
    document.getElementById('page-content')?.focus({ preventScroll: true })
  }
  const open = shown && !closed && !lifetime

  return (
    <div
      className={`grid shrink-0 transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
    >
      <div className="relative overflow-hidden" inert={!open}>
        {children}
        <button
          type="button"
          aria-label="Close the offer"
          onClick={close}
          className="absolute right-2 top-0.5 flex size-7 items-center justify-center rounded-full text-sand-900/70 transition-colors hover:bg-sand-900/10 hover:text-sand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-900"
        >
          <X size={14} aria-hidden />
        </button>
      </div>
    </div>
  )
}
