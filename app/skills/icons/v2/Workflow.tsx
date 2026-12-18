'use client'

import { motion } from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'
import { Check } from '@/app/_icons/icons/check'
import { CircleCheck } from '@/app/_icons/icons/circle-check'
import { CircleX } from '@/app/_icons/icons/circle-x'
import { Clock } from '@/app/_icons/icons/clock'
import { File } from '@/app/_icons/icons/file'
import { PenTool } from '@/app/_icons/icons/pen-tool'
import { Search } from '@/app/_icons/icons/search'
import { SectionHead } from '../../../components/PageKit'
import { Reveal } from '../../../home/Reveal'
import { FileClock } from '../FileClock'
import { DIM, EASE, INK, MONO, SURFACE, Tile, gridBackground, useStage } from './kit'

const CYCLE_MS = 4200
const COLS = ['You ask', 'Your agent searches', 'Then it', 'You get'] as const

type Case = { ask: string; found: ReactNode; does: string; pic: ReactNode; get: string }

const OK = <Check size={14} className="shrink-0 text-success" />
const MISS = <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-dashed border-sand-400 dark:border-sand-600" />

const CASES: Case[] = [
  {
    ask: 'Add status icons to my landing page.',
    found: <>{OK} all three are in the library</>,
    does: 'uses them as they are',
    pic: (
      <span className="flex gap-1.5">
        {[CircleCheck, Clock, CircleX].map((I, i) => (
          <Tile key={i} on className="h-11 w-11">
            <I size={22} />
          </Tile>
        ))}
      </span>
    ),
    get: 'circle-check, clock and circle-x, added to your project',
  },
  {
    ask: 'I need a pending file icon.',
    found: <>{MISS} not in the library, but file and clock are</>,
    does: 'builds it from those library parts',
    pic: (
      <span className="flex items-center gap-1.5">
        <Tile className="h-9 w-9">
          <File size={18} />
        </Tile>
        <span className={`text-sm font-semibold ${DIM}`}>+</span>
        <Tile className="h-9 w-9">
          <Clock size={18} />
        </Tile>
        <span className={`text-sm font-semibold ${DIM}`}>=</span>
        <Tile on className="h-11 w-11">
          <FileClock size={22} />
        </Tile>
      </span>
    ),
    get: 'two options on one page; the one you pick is added',
  },
  {
    ask: 'I need a fountain pen icon.',
    found: <>{MISS} not in the library</>,
    does: 'draws it from scratch with the drawing tools in the skill',
    pic: (
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-sand-300 bg-sand-50 text-sand-900 shadow-sm dark:border-sand-600 dark:bg-sand-800 dark:text-sand-50"
        style={gridBackground(44 / 12)}
      >
        <PenTool size={22} />
      </span>
    ),
    get: 'two new options on one page; the one you pick is added',
  },
]

const CELL = `flex min-h-[112px] flex-col justify-center gap-2 rounded-card p-4 ${SURFACE}`
const ROW = 'lg:grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)_32px_minmax(0,1.25fr)_32px_minmax(0,1fr)]'

// The hairline between two steps of a case; across on wide screens, down on a phone.
function Link({ on, still, delay }: { on: boolean; still: boolean; delay: number }) {
  return (
    <span aria-hidden className="flex items-center justify-center">
      <motion.span
        className="block h-4 w-px origin-top bg-sand-300 lg:h-px lg:w-full lg:origin-left dark:bg-sand-700"
        initial={still ? false : { scale: 0 }}
        animate={on || still ? { scale: 1 } : { scale: 0 }}
        transition={{ duration: 0.35, delay, ease: EASE }}
      />
    </span>
  )
}

function Label({ i }: { i: number }) {
  return <span className={`${MONO} ${DIM} lg:hidden`}>{COLS[i]}</span>
}

export function Workflow() {
  const { ref, seen, live, still } = useStage<HTMLDivElement>()
  const [active, setActive] = useState(0)
  const [inside, setInside] = useState(false)
  // A mouse in the section stops the cycle; the row under it is the lit one.
  const cycling = live && !still && !inside

  useEffect(() => {
    if (!cycling) return
    const id = setInterval(() => setActive((n) => (n + 1) % CASES.length), CYCLE_MS)
    return () => clearInterval(id)
  }, [cycling])

  return (
    <section
      id="how"
      aria-labelledby="icons-how"
      className="mx-auto mt-20 max-w-6xl scroll-mt-24 sm:mt-32"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setInside(true)}
      onPointerLeave={() => setInside(false)}
    >
      <SectionHead
        id="icons-how"
        eyebrow="How it works"
        title="Find it, build it, or draw it."
        sub="Every request starts in the library. Your agent uses an icon when one exists, builds it from library parts when the pieces are there, and draws it from scratch when the picture is new. Nothing reaches your project before you pick."
      />
      <div ref={ref} className="mt-12">
        {/* Column heads on wide screens; a phone labels each step instead. */}
        <div className={`hidden px-7 pb-3 lg:grid ${ROW}`}>
          {COLS.map((c, i) => (
            <span key={c} className={`${MONO} ${DIM}`} style={{ gridColumn: i * 2 + 1 }}>
              {c}
            </span>
          ))}
        </div>
        <ol className="space-y-4">
          {CASES.map((c, n) => {
            const lit = still || n === active
            const delay = (step: number) => 0.1 + n * 0.15 + step * 0.1
            return (
              <li
                key={c.ask}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(n)}
                className={`rounded-section border border-dashed p-3 transition-[opacity,border-color] duration-300 ${
                  lit ? 'border-sand-300 opacity-100 dark:border-sand-700' : 'border-transparent opacity-50'
                }`}
              >
                <Reveal delay={n * 0.1}>
                  <p className={`px-1 pb-2 ${MONO} ${DIM}`}>Case {n + 1}</p>
                  <div className={`grid ${ROW}`}>
                    <div className={CELL}>
                      <Label i={0} />
                      <p className={`rounded-card rounded-bl-sm bg-sand-100 px-3 py-2 text-[14px] leading-snug dark:bg-sand-900 ${INK}`}>
                        {c.ask}
                      </p>
                    </div>
                    <Link on={seen} still={still} delay={delay(0)} />
                    <div className={CELL}>
                      <Label i={1} />
                      <p className={`flex items-center gap-2 text-sm font-semibold ${INK}`}>
                        <Search size={16} className={DIM} />
                        1,000+ icons
                      </p>
                      <p className={`flex items-center gap-2 ${MONO} ${DIM}`}>{c.found}</p>
                    </div>
                    <Link on={seen} still={still} delay={delay(1)} />
                    <div className={CELL}>
                      <Label i={2} />
                      <span className="shrink-0">{c.pic}</span>
                      <p className={`text-sm font-semibold ${INK}`}>{c.does}</p>
                    </div>
                    <Link on={seen} still={still} delay={delay(2)} />
                    <div className={CELL}>
                      <Label i={3} />
                      <p className={`flex items-start gap-2 text-sm ${INK}`}>
                        <Check size={16} className="mt-0.5 shrink-0 text-success" />
                        {c.get}
                      </p>
                    </div>
                  </div>
                </Reveal>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
