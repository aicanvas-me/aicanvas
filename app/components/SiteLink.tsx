'use client'

// The site's own Link. Next's Link loads every link in view, and every page
// here is rendered per visitor, so each of those loads ran a function on the
// server and brought back nothing a click could use. This one waits until
// someone points at the link (mouse or keyboard), then loads the whole page,
// so the click waits for far less. A finger points and clicks in one move, so
// a tap just loads the page.
import NextLink from 'next/link'
import { useEffect, useRef, useState, type ComponentProps } from 'react'

// Long enough that a pointer crossing a list on its way elsewhere loads nothing.
export const DWELL = 80

// Personal pages are always read fresh on the click, never ahead of it.
const NEVER_AHEAD = /^\/(account|oauth|welcome|api)(?=[/?#]|$)/

export default function SiteLink({
  prefetch,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  onClick,
  ...props
}: ComponentProps<typeof NextLink>) {
  const [pointed, setPointed] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const path = typeof props.href === 'string' ? props.href : (props.href.pathname ?? '')
  const ahead = prefetch !== false && !NEVER_AHEAD.test(path)
  const point = () => {
    if (!ahead) return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setPointed(true), DWELL)
  }
  // Off again on the way out: a link left on is reloaded after every navigation.
  const leave = () => {
    clearTimeout(timer.current)
    setPointed(false)
  }

  return (
    <NextLink
      {...props}
      prefetch={ahead && pointed}
      onPointerEnter={(e) => {
        onPointerEnter?.(e)
        if (e.pointerType !== 'touch') point()
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e)
        leave()
      }}
      onFocus={(e) => {
        onFocus?.(e)
        point()
      }}
      onBlur={(e) => {
        onBlur?.(e)
        leave()
      }}
      // The click loads the page itself: a wait still running would load it twice.
      onClick={(e) => {
        clearTimeout(timer.current)
        onClick?.(e)
      }}
    />
  )
}
