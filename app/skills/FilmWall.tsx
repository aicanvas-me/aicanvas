'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from '@/app/_icons/icons/chevron-down'
import { buttonClasses } from '../components/buttonClasses'
import { Reveal } from '../home/Reveal'
import { TILE_FILMS } from './_lib/media'
import { FilmTile } from './FilmTile'

const TALLS = TILE_FILMS.filter((f) => f.tall)
const WIDE = TILE_FILMS.filter((f) => !f.tall)
// Rows on the page before the button: one 9:16 film beside two wide ones each.
const FIRST_ROWS = 3

function Row({ t }: { t: number }) {
  const tall = TALLS[t]
  const flip = t % 2 === 1
  return (
    <div className={`grid gap-4 ${flip ? 'lg:grid-cols-[1fr_1.58fr]' : 'lg:grid-cols-[1.58fr_1fr]'}`}>
      <div className={`grid gap-4 ${flip ? 'lg:order-2' : ''}`}>
        {WIDE.slice(t * 2, t * 2 + 2).map((f, i) => (
          <Reveal key={f.id} delay={i * 0.08}>
            <FilmTile src={f.src} poster={f.poster} label={f.label} request={f.request} className="aspect-video" />
          </Reveal>
        ))}
      </div>
      <Reveal delay={0.16} className="mx-auto w-full max-w-sm lg:max-w-none">
        <FilmTile
          src={tall.src}
          poster={tall.poster}
          label={tall.label}
          request={tall.request}
          className="aspect-[9/16] lg:aspect-auto lg:h-full"
        />
      </Reveal>
    </div>
  )
}

// The films in the skill: nine at first, the rest on request, so the page stays short and light.
export function FilmWall() {
  const [all, setAll] = useState(false)
  const more = useRef<HTMLDivElement>(null)
  // The button is gone once pressed, so focus moves to the films it opened.
  useEffect(() => { if (all) more.current?.focus({ preventScroll: true }) }, [all])
  const rest = WIDE.slice(TALLS.length * 2)
  // Two or four films go in pairs first, so the last row of three is always full.
  const pairs = [0, 4, 2][rest.length % 3]
  return (
    <div className="mt-10 grid gap-4">
      {TALLS.slice(0, FIRST_ROWS).map((f, t) => <Row key={f.id} t={t} />)}
      {all ? (
        <div ref={more} tabIndex={-1} className="grid gap-4 focus:outline-none">
          {TALLS.slice(FIRST_ROWS).map((f, i) => <Row key={f.id} t={i + FIRST_ROWS} />)}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {rest.map((f, i) => (
              <Reveal
                key={f.id}
                delay={(i % 3) * 0.08}
                className={`${i < pairs ? 'lg:col-span-3' : 'lg:col-span-2'} ${i === rest.length - 1 && rest.length % 2 ? 'sm:col-span-2' : ''}`}
              >
                <FilmTile src={f.src} poster={f.poster} label={f.label} request={f.request} className="aspect-video" />
              </Reveal>
            ))}
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setAll(true)} className={`${buttonClasses({ variant: 'outline', size: 'lg' })} mx-auto mt-4`}>
          Show all {TILE_FILMS.length} films
          <ChevronDown size={14} aria-hidden />
        </button>
      )}
    </div>
  )
}
