'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'
import { useMedia } from '../home/useMedia'
import { useFilmRetry } from './retry'

const noop = () => () => {}

// A skill's main film as a silent loop. It plays only on screen; reduced motion keeps the poster.
export function SkillLoop({ film }: { film: { desktop: string; mobile: string; poster: string } }) {
  const video = useRef<HTMLVideoElement>(null)
  const client = useSyncExternalStore(noop, () => true, () => false)
  const wide = useMedia('(min-width: 640px)', false)
  const still = useMedia('(prefers-reduced-motion: reduce)', false)
  const src = client ? (wide ? film.desktop : film.mobile) : undefined
  useFilmRetry(video, src)

  useEffect(() => {
    const v = video.current
    if (!v || !src) return
    if (still) { v.pause(); return }
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() },
      { rootMargin: '200px' },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [src, still])

  return (
    <video
      ref={video}
      src={src}
      poster={film.poster}
      muted
      playsInline
      loop
      preload="metadata"
      aria-hidden
      className="h-full w-full object-cover"
    />
  )
}
