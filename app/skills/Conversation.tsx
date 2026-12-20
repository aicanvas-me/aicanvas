'use client'

import { AnimatePresence, motion, useInView } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useMedia } from '../home/useMedia'
import { Bot } from '@/app/_icons/icons/bot'
import { Check } from '@/app/_icons/icons/check'
import { LoaderCircle } from '@/app/_icons/icons/loader-circle'
import { TILE_FILMS, YOU_AVATAR } from './_lib/media'

const EASE = [0.16, 1, 0.3, 1] as const
const HOLD_MS = 6000
const MONO = 'font-mono text-[12px] leading-relaxed'
const DIM = 'text-sand-600 dark:text-sand-400'
const INK = 'text-sand-900 dark:text-sand-50'
const AVATAR =
  'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-sand-200 bg-sand-100 text-sand-700 dark:border-sand-800 dark:bg-sand-900 dark:text-sand-300'
// The name behind the chat window, with the footer wordmark's grain.
// The word is under 3em wide, so 26cqw leaves it a margin inside its column. The window
// covers the top third of the letters; they fade in from that edge.
const MARK_SIZE = 'clamp(4rem, 26cqw, 22rem)'
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0.55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")"
const DRAFT = TILE_FILMS.find((f) => f.id === 'hero-loop')!

// A task row: a spinner while it works, a check once `after` seconds have passed.
function Task({ label, detail, after, still }: { label: string; detail?: ReactNode; after: number; still: boolean }) {
  const [done, setDone] = useState(still)
  useEffect(() => {
    if (still) return
    const id = setTimeout(() => setDone(true), after * 1000)
    return () => clearTimeout(id)
  }, [after, still])
  return (
    <div className="flex gap-2">
      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
        {done || still ? (
          <Check size={14} className="text-success" />
        ) : (
          <motion.span animate={{ rotate: 360 }} transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }} className="flex">
            <LoaderCircle size={14} className={DIM} />
          </motion.span>
        )}
      </span>
      <div className="min-w-0">
        <p className={`${MONO} ${INK}`}>{label}</p>
        {detail && <div className={`${MONO} ${DIM}`}>{detail}</div>}
      </div>
    </div>
  )
}

function Progress({ label, seconds, still }: { label: string; seconds: number; still: boolean }) {
  return (
    <div className="max-w-md space-y-1.5">
      <p className={`${MONO} ${DIM}`}>{label}</p>
      <div className="h-1.5 overflow-hidden rounded-full bg-sand-200 dark:bg-sand-800">
        <motion.span
          className="block h-full origin-left rounded-full bg-sand-900 dark:bg-sand-50"
          initial={still ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: seconds, ease: 'linear' }}
        />
      </div>
    </div>
  )
}

const Text = ({ children }: { children: ReactNode }) => <p className={`text-[14px] leading-relaxed ${INK}`}>{children}</p>

type Line = { at: number; who: 'you' | 'agent'; body: (still: boolean) => ReactNode }

// One conversation, timed in seconds from the first message.
const LINES: Line[] = [
  { at: 0.3, who: 'you', body: () => <>Use the AI Canvas Video skill. Make a video for this project.</> },
  {
    at: 1.4,
    who: 'agent',
    body: (still) => <Task still={still} after={1.4} label="Reading your project" detail="a receipts app for restaurants, 1,200 of them use it" />,
  },
  {
    at: 3.4,
    who: 'agent',
    body: () => (
      <div className="space-y-2">
        <Text>Three ideas. I would make the first.</Text>
        <ol className={`space-y-1.5 ${MONO} ${DIM}`}>
          <li>1. <span className={INK}>The tally.</span> A crumpled receipt snaps straight and becomes a tally mark. We pull back: 1,200 of them cover the kitchen wall.</li>
          <li>2. <span className={INK}>The rail.</span> Receipts race along the steel rail above the counter, and the month adds itself up.</li>
          <li>3. <span className={INK}>The journey.</span> One receipt, from the fish delivery to an apron pocket to the phone that saves it.</li>
        </ol>
        <Text>Say a number, mix them, or &quot;you pick&quot;.</Text>
      </div>
    ),
  },
  { at: 7.4, who: 'you', body: () => <>The first one.</> },
  { at: 8.4, who: 'agent', body: (still) => <Progress still={still} seconds={2.2} label="Building the video and checking its frames" /> },
  {
    at: 11,
    who: 'agent',
    body: (still) => (
      <div className="space-y-2.5">
        <Text>Your draft is ready. Take a look.</Text>
        <div className="relative max-w-sm overflow-hidden rounded-inset border border-sand-200 bg-sand-950 dark:border-sand-800">
          <video
            src={DRAFT.src}
            poster={DRAFT.poster}
            muted
            playsInline
            loop
            autoPlay={!still}
            preload="metadata"
            className="aspect-video w-full object-cover"
          />
          <span className="absolute bottom-2 left-2 rounded-chip bg-sand-950/60 px-2 py-0.5 font-mono text-[11px] text-sand-50/80">
            draft · half size · 30 fps
          </span>
        </div>
      </div>
    ),
  },
  { at: 14.6, who: 'you', body: () => <>Love it. Hold the 1,200 a little longer, then render it in 4K.</> },
  { at: 15.8, who: 'agent', body: (still) => <Progress still={still} seconds={2.4} label="Changing the ending, then rendering 4K at 60 fps" /> },
  {
    at: 18.6,
    who: 'agent',
    body: (still) => <Task still={still} after={0} label="the-tally-4k.mp4" detail="3840x2160 · 60 fps · on your computer" />,
  },
]
const END = LINES[LINES.length - 1].at

function Row({ line, first, still }: { line: Line; first: boolean; still: boolean }) {
  if (line.who === 'you')
    return (
      <div className="flex items-end justify-end gap-2.5">
        <div className="max-w-[85%] rounded-card rounded-br-sm bg-sand-900 px-3.5 py-2 text-[14px] font-semibold leading-relaxed text-sand-50 dark:bg-sand-200 dark:text-sand-900">
          {line.body(still)}
        </div>
        <span className={`${AVATAR} overflow-hidden`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a ready-sized 160px avatar from R2 */}
          <img src={YOU_AVATAR} alt="" width={28} height={28} className="h-full w-full object-cover" />
        </span>
      </div>
    )
  return (
    <div className="flex gap-2.5">
      <span className={`${AVATAR} ${first ? '' : 'invisible'}`}>
        <Bot size={14} />
      </span>
      <div className="min-w-0 max-w-[85%] flex-1 pt-1">{line.body(still)}</div>
    </div>
  )
}

export function Conversation() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '-20% 0px' })
  const still = useMedia('(prefers-reduced-motion: reduce)', false)
  const [shown, setShown] = useState(0)
  const [cycle, setCycle] = useState(0)

  useEffect(() => {
    if (!inView || still) return
    const ids = LINES.map((l, i) => setTimeout(() => setShown(i + 1), l.at * 1000))
    ids.push(setTimeout(() => { setShown(0); setCycle((c) => c + 1) }, END * 1000 + HOLD_MS))
    return () => ids.forEach(clearTimeout)
  }, [inView, still, cycle])

  const count = still ? LINES.length : shown
  return (
    <div aria-hidden className="mt-10 [container-type:inline-size]">
      <div className="relative" style={{ paddingBottom: `calc(${MARK_SIZE} * 0.555)` }}>
        <style>{`
          .name-mark {
            background-image: ${GRAIN}, linear-gradient(to bottom, rgb(23 23 26 / 0) 32%, rgb(23 23 26 / 0.28) 100%);
            -webkit-mask-image: linear-gradient(to bottom, transparent 32%, #000 78%);
            mask-image: linear-gradient(to bottom, transparent 32%, #000 78%);
          }
          .dark .name-mark {
            background-image: ${GRAIN}, linear-gradient(to bottom, rgb(255 255 255 / 0) 32%, rgb(255 255 255 / 0.4) 100%);
          }
        `}</style>
        <p
          className="name-mark pointer-events-none absolute inset-x-0 bottom-0 select-none whitespace-nowrap bg-clip-text text-center font-extrabold leading-[0.82] tracking-[-0.055em] text-transparent [-webkit-background-clip:text]"
          style={{ fontSize: MARK_SIZE }}
        >
          Video
        </p>
        <div
          ref={ref}
          className="relative mx-auto flex h-[36rem] max-w-3xl flex-col overflow-hidden rounded-card border border-sand-200 bg-sand-50 sm:h-[34rem] dark:border-sand-800 dark:bg-sand-950"
        >
          <div className="flex items-center justify-between border-b border-sand-200 px-4 py-2.5 dark:border-sand-800">
            <span className={`${MONO} ${DIM}`}>/aicanvas-video</span>
            <span className={`${MONO} ${DIM}`}>your agent</span>
          </div>
          {/* Anchored to the bottom: each new message pushes the older ones up and out of view. */}
          <div className="flex flex-1 flex-col justify-end gap-3.5 overflow-hidden p-4 sm:p-6">
            <AnimatePresence initial={false}>
              {LINES.slice(0, count).map((line, i) => (
                <motion.div
                  key={`${cycle}-${i}`}
                  layout={still ? false : 'position'}
                  initial={still ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.25 } }}
                  transition={{ duration: 0.4, ease: EASE }}
                >
                  <Row line={line} first={line.who === 'agent' && LINES[i - 1]?.who !== 'agent'} still={still} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
