'use client'

import { useEffect, useRef, useState } from 'react'
import { Check } from '@/app/_icons/icons/check'
import { Copy } from '@/app/_icons/icons/copy'
import { useCopied } from '../components/useCopied'
import { useMedia } from '../home/useMedia'
import { useFilmRetry } from './retry'

// Over the film in both themes, so its colours are fixed.
function StyleButton({ request, label }: { request: string; label: string }) {
  const { copied, copy } = useCopied(request)
  const Icon = copied ? Check : Copy
  return (
    <button
      type="button"
      onClick={() => void copy()}
      title={request}
      aria-label={copied ? 'Copied. Paste it to your agent' : `Use this style: copy a request for ${label}`}
      className="absolute bottom-2 right-2 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-sand-950/80 px-3.5 text-xs font-semibold text-sand-50 ring-1 ring-sand-50/25 transition-colors hover:bg-sand-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-50"
    >
      <Icon size={13} aria-hidden />
      <span aria-live="polite">{copied ? 'Copied, paste it' : 'Use this style'}</span>
    </button>
  )
}

// An example video. Every tile plays silent and looping while it is on screen;
// only the hero has sound. Reduced motion keeps them still until a press plays one.
export function FilmTile({
  src,
  poster,
  label,
  chip = label,
  className = '',
  clip,
  framed = true,
  request,
}: {
  src: string
  poster?: string
  label: string
  // The words in the corner, when they are shorter than the label. null draws none.
  chip?: string | null
  className?: string
  // Loop only this stretch of the film, in seconds.
  clip?: { from: number; to: number }
  // false when a card around the tile already draws the frame.
  framed?: boolean
  // What the "Use this style" button copies. Without it the tile has no button.
  request?: string
}) {
  const video = useRef<HTMLVideoElement>(null)
  useFilmRetry(video, src)
  const still = useMedia('(prefers-reduced-motion: reduce)', false)
  // The poster waits until the tile is close, so a long wall of films does not load at once.
  const [near, setNear] = useState(false)
  useEffect(() => {
    const v = video.current
    if (!v) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '1000px' })
    io.observe(v)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const v = video.current
    if (!v || !clip) return
    const { from, to } = clip
    const wrap = () => { if (v.currentTime < from || v.currentTime >= to) v.currentTime = from }
    // Checked on every painted frame where the browser allows, so the loop never shows the next chapter.
    const rvfc = typeof v.requestVideoFrameCallback === 'function'
    const tick = () => { wrap(); frame = v.requestVideoFrameCallback(tick) }
    let frame = rvfc ? v.requestVideoFrameCallback(tick) : 0
    if (!rvfc) v.addEventListener('timeupdate', wrap)
    v.addEventListener('loadedmetadata', wrap)
    if (v.readyState >= 1) wrap()
    return () => {
      if (rvfc) v.cancelVideoFrameCallback(frame)
      else v.removeEventListener('timeupdate', wrap)
      v.removeEventListener('loadedmetadata', wrap)
    }
  }, [clip])

  useEffect(() => {
    const v = video.current
    if (!v) return
    if (still) { v.pause(); return }
    // Off-screen films stay paused, so the autoplaying tiles cost one screen's worth.
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() },
      { rootMargin: '200px' },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [still])

  const toggle = () => {
    const v = video.current
    if (!v) return
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }

  return (
    <div
      className={`relative overflow-hidden bg-sand-950 ${framed ? 'rounded-card ring-1 ring-sand-200 dark:ring-sand-800' : ''} ${className}`}
    >
      <video
        ref={video}
        data-film
        src={src}
        poster={near ? poster : undefined}
        muted
        playsInline
        loop
        preload={clip ? 'metadata' : 'none'}
        // A hair larger than its frame, so no dark line shows where the sizes round.
        className="h-full w-full scale-[1.006] object-cover"
        aria-hidden
      />
      {still && (
        <button
          type="button"
          aria-label={`Play or pause ${label}`}
          onClick={toggle}
          className="absolute inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sand-50/60"
        />
      )}
      {chip && (
        <span className="pointer-events-none absolute bottom-3 left-3 rounded-chip bg-sand-950/80 px-2 py-1 font-mono text-[11px] text-sand-50">
          {chip}
        </span>
      )}
      {request && <StyleButton request={request} label={label} />}
    </div>
  )
}
