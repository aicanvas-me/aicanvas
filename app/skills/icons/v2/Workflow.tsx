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
import { DIM, EASE, INK, Lit, MONO, SURFACE, Tile, gridBackground, useStage } from './kit'

const CYCLE_MS = 3200

const LANES: { word: string; title: string; note: string; pic: ReactNode }[] = [
  {
    word: 'approved',
    title: 'In the library',
    note: 'file-check, used as it is',
    pic: (
      <Tile on className="h-11 w-11">
        <FileCheck size={22} />
      </Tile>
    ),
  },
  {
    word: 'pending document',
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
    word: 'watering can',
    title: 'Drawn from scratch',
    note: 'not in the library, so two new options',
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

function Node({ icon, title, note, children }: { icon: ReactNode; title: string; note: string; children?: ReactNode }) {
  return (
    <li className={`w-full max-w-sm rounded-card p-4 xl:w-44 xl:max-w-none ${SURFACE}`}>
      <div className="flex items-center gap-3 xl:flex-col xl:items-start">
        <Tile on className="h-10 w-10">
          {icon}
        </Tile>
        <div className="min-w-0">
          <p className={`text-sm font-semibold ${INK}`}>{title}</p>
          <p className={`${MONO} ${DIM}`}>{note}</p>
        </div>
      </div>
      {children}
    </li>
  )
}

// A hairline that grows from its start, down on a phone and across on wide screens.
function Link({ on, still, delay }: { on: boolean; still: boolean; delay: number }) {
  return (
    <li aria-hidden className="flex shrink-0 items-center justify-center self-center">
      <motion.span
        className="block h-7 w-px origin-top bg-sand-300 xl:h-px xl:w-7 xl:origin-left dark:bg-sand-700"
        initial={still ? false : { scale: 0 }}
        animate={on || still ? { scale: 1 } : { scale: 0 }}
        transition={{ duration: 0.35, delay, ease: EASE }}
      />
    </li>
  )
}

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
      <Lit className="mt-10 p-4 sm:p-8">
        <div ref={ref}>
          <ol className="flex flex-col items-center xl:flex-row xl:items-center xl:justify-center">
            <Node icon={<MessageCircleText size={20} />} title="You ask" note="one sentence">
              <p className={`mt-3 rounded-card rounded-bl-sm bg-sand-100 px-3 py-2 dark:bg-sand-900 ${MONO} ${DIM}`}>
                Icons for{' '}
                {LANES.map((l, i) => (
                  <span key={l.word}>
                    <span className={`transition-colors duration-300 ${lit(i) && !still ? `${INK} underline decoration-sand-400 underline-offset-4` : ''}`}>
                      {l.word}
                    </span>
                    {i === 0 ? ', ' : i === 1 ? ' and a ' : '.'}
                  </span>
                ))}
              </p>
            </Node>
            <Link on={seen} still={still} delay={0.1} />
            <Node icon={<Search size={20} />} title="Searches the library" note="1,009 icons, by name, meaning and parts" />
            <Link on={seen} still={still} delay={0.22} />
            <li className="w-full max-w-sm xl:w-auto xl:max-w-none">
              <div className="rounded-card border border-dashed border-sand-300 p-2 dark:border-sand-700">
                <p className={`px-2 pb-2 pt-1 ${MONO} ${DIM}`}>each icon takes one path</p>
                <ul className="space-y-2">
                  {LANES.map((l, i) => (
                    <li
                      key={l.title}
                      className={`flex items-center gap-3 rounded-[14px] p-2.5 transition-opacity duration-300 ${SURFACE} ${
                        lit(i) ? 'opacity-100' : 'opacity-45'
                      }`}
                    >
                      <span className="flex w-[148px] shrink-0 justify-start">{l.pic}</span>
                      <span className="min-w-0">
                        <span className={`block text-sm font-semibold ${INK}`}>{l.title}</span>
                        <span className={`block ${MONO} ${DIM}`}>{l.note}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <p className={`px-2 pb-1 pt-2 ${MONO} ${DIM}`}>new icons are checked at 16 px first</p>
              </div>
            </li>
            <Link on={seen} still={still} delay={0.34} />
            <Node icon={<Browser size={20} />} title="One page, you pick" note="16, 24 and 48 px, light and dark" />
            <Link on={seen} still={still} delay={0.46} />
            <Node icon={<Download size={20} />} title="Added to your project" note="React or SVG, plan shown first" />
          </ol>
        </div>
      </Lit>
    </section>
  )
}
