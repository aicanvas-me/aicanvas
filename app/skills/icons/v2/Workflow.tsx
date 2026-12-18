'use client'

import { motion } from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'
import { Browser } from '@/app/_icons/icons/browser'
import { Clock } from '@/app/_icons/icons/clock'
import { Download } from '@/app/_icons/icons/download'
import { File } from '@/app/_icons/icons/file'
import { FileCheck } from '@/app/_icons/icons/file-check'
import { MessageCircleText } from '@/app/_icons/icons/message-circle-text'
import { PenTool } from '@/app/_icons/icons/pen-tool'
import { Search } from '@/app/_icons/icons/search'
import { SectionHead } from '../../../components/PageKit'
import { FileClock } from '../FileClock'
import { DIM, EASE, INK, MONO, SURFACE, Tile, gridBackground, useStage } from './kit'

const CYCLE_MS = 3200
const NODE = `flex w-full max-w-sm flex-col gap-3 rounded-card p-4 xl:h-40 xl:max-w-none ${SURFACE}`

const LANES: { meaning: string; title: string; note: string; pic: ReactNode }[] = [
  {
    meaning: 'approved',
    title: 'In the library',
    note: 'file-check, used as it is',
    pic: (
      <Tile on className="h-11 w-11">
        <FileCheck size={22} />
      </Tile>
    ),
  },
  {
    meaning: 'pending',
    title: 'Built from library parts',
    note: 'file + clock, joined the library way',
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
  },
  {
    meaning: 'sealed',
    title: 'Drawn from scratch',
    note: 'a wax seal, not in the library: two new options',
    pic: (
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-sand-300 bg-sand-50 text-sand-900 shadow-sm dark:border-sand-600 dark:bg-sand-800 dark:text-sand-50"
        style={gridBackground(44 / 12)}
      >
        <PenTool size={22} />
      </span>
    ),
  },
]

// Ask for a size and a weight and the icons arrive that way: three of the five weights, at two sizes.
const WEIGHTS = [
  { weight: 'thin', size: 18 },
  { weight: 'regular', size: 22 },
  { weight: 'bold', size: 26 },
] as const

function Node({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className={NODE}>
      <Tile on className="h-10 w-10">
        {icon}
      </Tile>
      <div className="min-w-0">
        <p className={`text-sm font-semibold ${INK}`}>{title}</p>
        <div className={`mt-1 ${MONO} ${DIM}`}>{children}</div>
      </div>
    </div>
  )
}

// A hairline that grows from its start: always down inside a column, and across
// between the columns on wide screens (`across`).
function Link({ on, still, delay, across = false }: { on: boolean; still: boolean; delay: number; across?: boolean }) {
  return (
    <span aria-hidden className="flex shrink-0 items-center justify-center self-center">
      <motion.span
        className={`block origin-top bg-sand-300 dark:bg-sand-700 ${across ? 'h-7 w-px xl:h-px xl:w-full xl:origin-left' : 'h-7 w-px'}`}
        initial={still ? false : { scale: 0 }}
        animate={on || still ? { scale: 1 } : { scale: 0 }}
        transition={{ duration: 0.35, delay, ease: EASE }}
      />
    </span>
  )
}

const COLUMN = 'flex w-full flex-col items-center xl:w-auto'

export function Workflow() {
  const { ref, seen, live, still } = useStage<HTMLDivElement>()
  const [lane, setLane] = useState(0)
  const cycling = live && !still

  useEffect(() => {
    if (!cycling) return
    const id = setInterval(() => setLane((n) => (n + 1) % LANES.length), CYCLE_MS)
    return () => clearInterval(id)
  }, [cycling])

  const lit = (i: number) => still || i === lane

  return (
    <section id="how" aria-labelledby="icons-how" className="mx-auto mt-20 max-w-6xl scroll-mt-24 sm:mt-32">
      <SectionHead
        id="icons-how"
        eyebrow="How it works"
        title="Find it, build it, or draw it."
        sub="Every request takes the same path. Your agent uses a library icon when one exists, builds from library parts when the pieces are there, and draws from scratch when the picture is new. Nothing reaches your project before you pick."
      />
      <div ref={ref} className="mt-12">
        {/* Two steps in, the three paths, two steps out; a single column below xl. */}
        <div className="flex flex-col items-center xl:grid xl:grid-cols-[208px_40px_minmax(0,460px)_40px_208px] xl:items-center xl:justify-center">
          <div className={COLUMN}>
            <Node icon={<MessageCircleText size={20} />} title="You ask">
              <p className={`rounded-card rounded-bl-sm bg-sand-100 px-3 py-2 text-[13px] leading-snug dark:bg-sand-900 ${INK}`}>
                Add status icons to my contracts page.
              </p>
            </Node>
            <Link on={seen} still={still} delay={0.1} />
            <Node icon={<Search size={20} />} title="Searches the library">
              1,000+ icons, by name, meaning and parts
            </Node>
          </div>
          <Link on={seen} still={still} delay={0.22} across />

          <div className="w-full max-w-sm xl:max-w-none">
            <div className="rounded-section border border-dashed border-sand-300 p-2 dark:border-sand-700">
              <p className={`px-2 pb-2 pt-1 ${MONO} ${DIM}`}>each icon takes one path</p>
              <ul className="space-y-2">
                {LANES.map((l, i) => (
                  <li
                    key={l.title}
                    className={`flex items-center gap-3 rounded-card p-2.5 transition-opacity duration-300 ${SURFACE} ${
                      lit(i) ? 'opacity-100' : 'opacity-45'
                    }`}
                  >
                    <span className="flex w-[150px] shrink-0 justify-start">{l.pic}</span>
                    <span className="min-w-0">
                      <span className={`block ${MONO} ${DIM}`}>{l.meaning}</span>
                      <span className={`block text-sm font-semibold ${INK}`}>{l.title}</span>
                      <span className={`block ${MONO} ${DIM}`}>{l.note}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex items-center gap-3 rounded-card px-2.5 py-2">
                <span className={`flex w-[150px] shrink-0 items-end gap-3 ${INK}`}>
                  {WEIGHTS.map((w) => (
                    <FileCheck key={w.weight} size={w.size} weight={w.weight} />
                  ))}
                </span>
                <span className="min-w-0">
                  <span className={`block text-sm font-semibold ${INK}`}>Any size, five weights</span>
                  <span className={`block ${MONO} ${DIM}`}>&ldquo;20 px, a bit bolder&rdquo; is one sentence</span>
                </span>
              </div>
            </div>
          </div>

          <Link on={seen} still={still} delay={0.34} across />
          <div className={COLUMN}>
            <Node icon={<Browser size={20} />} title="You pick on one page">
              every option at 16, 24 and 48 px, light and dark
            </Node>
            <Link on={seen} still={still} delay={0.46} />
            <Node icon={<Download size={20} />} title="Ready in your project">
              React components or SVG files, in your icons folder
            </Node>
          </div>
        </div>
      </div>
    </section>
  )
}
