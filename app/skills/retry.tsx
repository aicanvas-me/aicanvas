'use client'

import { useEffect, useState, type ComponentProps, type RefObject } from 'react'

const FIRST_WAIT = 2000
const LONGEST_WAIT = 30000

// A film that fails to load tries again by itself, so a dropped connection never leaves it empty.
export function useFilmRetry(video: RefObject<HTMLVideoElement | null>, src: string | null | undefined) {
  useEffect(() => {
    const v = video.current
    if (!v || !src) return
    let wait = FIRST_WAIT
    let timer: ReturnType<typeof setTimeout> | undefined
    const again = () => {
      // load() pauses the film, so a film that was meant to play is started again.
      const wanted = !v.paused
      v.load()
      if (wanted) v.play().catch(() => {})
    }
    const failed = () => {
      clearTimeout(timer)
      timer = setTimeout(again, wait)
      wait = Math.min(wait * 2, LONGEST_WAIT)
    }
    const loaded = () => { wait = FIRST_WAIT }
    v.addEventListener('error', failed)
    v.addEventListener('loadeddata', loaded)
    if (v.error) failed()
    return () => {
      clearTimeout(timer)
      v.removeEventListener('error', failed)
      v.removeEventListener('loadeddata', loaded)
    }
  }, [video, src])
}

// The same for a picture: a new element asks for the file again.
export function RetryImg({ alt, ...props }: ComponentProps<'img'>) {
  const [tries, setTries] = useState(0)
  return (
    // eslint-disable-next-line @next/next/no-img-element -- ready-sized pictures from R2
    <img
      key={tries}
      {...props}
      alt={alt}
      onError={() => setTimeout(() => setTries((n) => n + 1), Math.min(FIRST_WAIT * 2 ** tries, LONGEST_WAIT))}
    />
  )
}
