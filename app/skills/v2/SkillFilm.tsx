'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Play } from '@/app/_icons/icons/play'
import { useMedia } from '../../home/useMedia'

export type Film = { desktop: string; mobile: string; poster: string }

const never = () => () => {}

// A skill's main film: silent, looping, playing only while on screen, the 540 file on phones.
// Reduced motion keeps it still until a press plays it.
export function SkillFilm({ film, label }: { film: Film; label: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const client = useSyncExternalStore(never, () => true, () => false)
  const wide = useMedia('(min-width: 640px)', false)
  const still = useMedia('(prefers-reduced-motion: reduce)', false)
  const src = client ? (wide ? film.desktop : film.mobile) : undefined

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
  }, [still, src])

  const toggle = () => {
    const v = video.current
    if (!v) return
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }

  return (
    <div className="relative aspect-video overflow-hidden rounded-card bg-sand-950 ring-1 ring-sand-200 dark:ring-sand-800">
      <video
        ref={video}
        src={src}
        poster={film.poster}
        muted
        playsInline
        loop
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="h-full w-full object-cover"
        aria-hidden
      />
      {still && (
        <button
          type="button"
          aria-label={`${playing ? 'Pause' : 'Play'} ${label}`}
          onClick={toggle}
          className="group absolute inset-0 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sand-50/60"
        >
          {!playing && (
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sand-950/60 text-sand-50 ring-1 ring-sand-50/15 group-hover:bg-sand-950/80">
              <Play size={18} />
            </span>
          )}
        </button>
      )}
      <span className="pointer-events-none absolute bottom-3 left-3 rounded-chip bg-sand-950/60 px-2 py-1 font-mono text-[11px] text-sand-50/80">
        {label}
      </span>
    </div>
  )
}
