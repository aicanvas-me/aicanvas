'use client'

import { useEffect, useRef, useState } from 'react'
import { Play } from '@/app/_icons/icons/play'
import { Pause } from '@/app/_icons/icons/pause'
import { buttonClasses } from '@/app/components/buttonClasses'
import styles from './sections.module.css'

type Film = { src: string; poster: string }

// A skill's film as a silent loop, with a pause control every visitor can reach.
export function SkillFilm({ film, label }: { film: Film; label: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  // The visitor's choice, kept out of state so a tap never re-runs the effect and pauses its own play().
  const requested = useRef<boolean | null>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    const sync = () => {
      if (visible && !document.hidden && (requested.current ?? !reduced.matches)) void video.play().catch(() => {})
      else video.pause()
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() }, { threshold: 0.15 })
    observer.observe(video)
    reduced.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      reduced.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      video.pause()
    }
  }, [])

  // Play inside the tap itself: Safari in Low Power Mode refuses a play() started later.
  const toggle = () => {
    const video = ref.current
    if (!video) return
    requested.current = !playing
    if (playing) video.pause()
    else void video.play().catch(() => {})
  }

  return (
    <div className="relative aspect-video overflow-hidden rounded-card bg-sand-950">
      <video ref={ref} src={film.src} poster={film.poster} muted loop playsInline preload="none" aria-label={label} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} className="absolute inset-0 h-full w-full object-cover" />
      <button type="button" aria-label={`${playing ? 'Pause' : 'Play'} ${label}`} onClick={toggle} className={`${buttonClasses({ variant: 'icon', size: 'sm' })} ${styles.filmControl} absolute right-1.5 bottom-1.5 motion-reduce:active:scale-100`}>
        {playing ? <Pause size={14} /> : <Play size={14} />}
      </button>
    </div>
  )
}
