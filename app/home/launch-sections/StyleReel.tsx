'use client'

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { Pause } from '@/app/_icons/icons/pause'
import { Play } from '@/app/_icons/icons/play'
import { buttonClasses } from '@/app/components/buttonClasses'
import { RetryImg, useFilmRetry } from '@/app/skills/retry'
import { useMedia } from '../useMedia'
import styles from './sections.module.css'

export type ReelFilm = {
  name: string
  line: string
  src: string
  poster: string
  /** The moment the reel shows by itself, in seconds. A picked film plays on from there. */
  from: number
  to: number
  /** What a closed panel shows of its picture: 0 is the left edge, 1 the right. */
  slice: number
}

const never = () => () => {}
const saveData = () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData

function Panel({ film, open, play, own, onOpen, onEnd, onPlaying }: {
  film: ReelFilm
  open: boolean
  play: boolean
  /** The reel moves on by itself when this film's moment is over. */
  own: boolean
  onOpen: () => void
  onEnd: () => void
  onPlaying: (playing: boolean) => void
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  // A film loads the first time its panel opens, so a visitor pays only for what plays.
  const [used, setUsed] = useState(open && play)
  if (open && play && !used) setUsed(true)
  // Whether the film shows over its poster. A closed panel forgets it, so a film opened
  // again stays hidden until it is back at its own moment.
  const [started, setStarted] = useState(false)
  if (!open && started) setStarted(false)
  useFilmRetry(ref, used ? film.src : null)

  // Each opening starts at the film's own moment again.
  useEffect(() => {
    const video = ref.current
    if (open && video && video.readyState > 0) video.currentTime = film.from
  }, [open, film.from])

  useEffect(() => {
    const video = ref.current
    if (!video || !used) return
    // The browser may refuse a film that no tap started; the button then has to offer Play.
    if (open && play) void video.play().catch((error: Error) => { if (error.name === 'NotAllowedError') onPlaying(false) })
    else video.pause()
  }, [open, play, used, onPlaying])

  const onTime = () => {
    const video = ref.current
    if (!video || !open || !own) return
    const done = (video.currentTime - film.from) / (film.to - film.from)
    if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, Math.max(0, done))})`
    if (done >= 1) onEnd()
  }

  return (
    <div className={styles.panel} data-open={open ? '' : undefined} style={{ '--slice': film.slice } as CSSProperties}>
      <div className={styles.film}>
        <RetryImg src={film.poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        {used && (
          <video
            ref={ref}
            src={`${film.src}#t=${film.from}`}
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
            onPlaying={(event) => { if (open && !event.currentTarget.seeking) setStarted(true) }}
            onSeeked={() => { if (open) setStarted(true) }}
            onPlay={() => open && onPlaying(true)}
            onPause={() => open && onPlaying(false)}
            onTimeUpdate={onTime}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ease-out ${started ? 'opacity-100' : 'opacity-0'}`}
          />
        )}
      </div>
      <span aria-hidden className={styles.shade} />
      <span aria-hidden className={styles.closedName}>{film.name}</span>
      <span aria-hidden className={styles.openName}>
        <strong className="block text-base font-bold sm:text-xl">{film.name}</strong>
        <span className="mt-0.5 block text-xs sm:text-sm">{film.line}</span>
      </span>
      <button type="button" aria-pressed={open} aria-label={`${film.name}. ${film.line}`} onClick={onOpen} className={styles.panelButton} />
      {open && own && <span aria-hidden className={styles.progress}><span ref={bar} /></span>}
    </div>
  )
}

/** Films made with the video skill. One is open and playing, the others wait as slices of colour. */
export function StyleReel({ films, children }: { films: ReelFilm[]; children?: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(0)
  const [seen, setSeen] = useState(false)
  // A pick stays open; until then the reel moves on by itself.
  const [picked, setPicked] = useState(false)
  // What the visitor asked for with the pause control, null before that.
  const [wanted, setWanted] = useState<boolean | null>(null)
  const [playing, setPlaying] = useState(false)
  const reduced = useMedia('(prefers-reduced-motion: reduce)', true)
  const lowData = useSyncExternalStore(never, saveData, () => true)
  const play = seen && (wanted ?? !(reduced || lowData))

  useEffect(() => {
    let inView = false
    const sync = () => setSeen(inView && !document.hidden)
    const observer = new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1].isIntersecting
      sync()
    }, { threshold: 0.35 })
    observer.observe(root.current!)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  // Play inside the tap itself: Safari in Low Power Mode refuses a play() started later.
  const toggle = () => {
    const video = root.current?.querySelector<HTMLVideoElement>('[data-open] video')
    const go = !video || video.paused
    setWanted(go)
    if (go) void video?.play().catch(() => {})
    else video.pause()
  }

  return (
    <div ref={root} className={styles.reel}>
      <div role="group" aria-label="Five video styles" className={styles.track}>
        {films.map((film, index) => (
          <Panel
            key={film.name}
            film={film}
            open={index === open}
            play={play}
            own={!picked}
            onOpen={() => {
              setPicked(true)
              setWanted(true)
              setOpen(index)
            }}
            onEnd={() => setOpen((index + 1) % films.length)}
            onPlaying={setPlaying}
          />
        ))}
      </div>
      <div className="mt-4 flex items-center gap-4">
        <button
          type="button"
          aria-label={playing ? 'Pause the films' : 'Play the films'}
          onClick={toggle}
          className={`${buttonClasses({ variant: 'outline', size: 'xs' })} min-h-9 shrink-0 motion-reduce:active:scale-100`}
        >
          {playing ? <Pause size={13} aria-hidden /> : <Play size={13} aria-hidden />}
          {playing ? 'Pause' : 'Play'}
        </button>
        {children}
      </div>
    </div>
  )
}
