'use client'

import { motion, useInView, type Transition } from 'framer-motion'
import { useMedia } from '../home/useMedia'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check } from '@/app/_icons/icons/check'
import { Copy } from '@/app/_icons/icons/copy'
import { useCopied } from '../components/useCopied'
import { WORK_WAYS, type WorkWay } from './_lib/entries'
import { TILE_FILMS } from './_lib/media'

const LOOP_MS = 6000
const EASE = [0.16, 1, 0.3, 1] as const
const SPRING: Transition = { type: 'spring', stiffness: 420, damping: 30 }
const CHIP =
  'rounded-chip border border-sand-200 bg-sand-100 px-2 py-1 font-mono text-[11px] text-sand-700 dark:border-sand-800 dark:bg-sand-900 dark:text-sand-300'

// Each loop replays from a new key while on screen; reduced motion shows its last frame, still.
function useLoop() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '-15% 0px' })
  const still = useMedia('(prefers-reduced-motion: reduce)', false)
  const [cycle, setCycle] = useState(0)
  useEffect(() => {
    if (!inView || still) return
    const id = setInterval(() => setCycle((c) => c + 1), LOOP_MS)
    return () => clearInterval(id)
  }, [inView, still])
  return { ref, run: inView && !still, still, cycle }
}

type Scene = { still: boolean; at: (delay: number, t?: Transition) => Transition }

function Stage({ children }: { children: (s: Scene) => ReactNode }) {
  const { ref, run, still, cycle } = useLoop()
  const at = (delay: number, t: Transition = { duration: 0.3, ease: EASE }) =>
    still ? { duration: 0 } : { ...t, delay }
  return (
    <div
      ref={ref}
      aria-hidden
      className="relative aspect-[16/10] overflow-hidden rounded-inset border border-sand-200 bg-sand-50 dark:border-sand-800 dark:bg-sand-950"
    >
      {(run || still) && (
        <motion.div
          key={cycle}
          className="absolute inset-0 p-4 sm:p-5"
          initial={{ opacity: 1 }}
          animate={still ? { opacity: 1 } : { opacity: [1, 1, 0] }}
          transition={still ? { duration: 0 } : { duration: LOOP_MS / 1000, times: [0, 0.92, 1] }}
        >
          {children({ still, at })}
        </motion.div>
      )}
    </div>
  )
}

function Ideas({ still, at }: Scene) {
  const text = 'Make a video for this project.'
  const ideas = ['A receipt snaps straight and becomes a tally', 'Receipts race along the kitchen rail', 'One receipt, from the delivery to the phone']
  return (
    <div className="flex h-full flex-col justify-center gap-4">
      <div className="rounded-inset border border-sand-200 bg-sand-100 px-3 py-2.5 font-mono text-[12px] text-sand-900 dark:border-sand-800 dark:bg-sand-900 dark:text-sand-50">
        <span className="mr-2 text-sand-600 dark:text-sand-400">&gt;</span>
        {text.split('').map((ch, i) => (
          <motion.span key={i} initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={at(i * 0.035, { duration: 0 })}>
            {ch}
          </motion.span>
        ))}
      </div>
      <ol className="space-y-1.5">
        {ideas.map((idea, i) => (
          <motion.li
            key={idea}
            className="flex gap-2.5 rounded-chip border border-sand-200 bg-sand-100 px-2.5 py-1.5 text-[12px] leading-snug text-sand-900 sm:py-2 dark:border-sand-800 dark:bg-sand-900 dark:text-sand-50"
            initial={still ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={at(1.7 + i * 0.35, SPRING)}
          >
            <span className="font-mono text-sand-600 dark:text-sand-400">{i + 1}</span>
            {idea}
          </motion.li>
        ))}
      </ol>
    </div>
  )
}

const LOVED = TILE_FILMS.find((f) => f.id === 'product-loop')!

function Loved({ still, at }: Scene) {
  return (
    <div className="flex h-full flex-col justify-center gap-3">
      <div className="relative mx-auto aspect-video w-[78%] overflow-hidden rounded-inset bg-sand-950">
        {/* eslint-disable-next-line @next/next/no-img-element -- a ready-sized film still from R2 */}
        <img src={LOVED.poster} alt="" loading="lazy" className="h-full w-full object-cover" />
        <motion.span
          className="absolute bottom-2 right-2 rounded-full bg-sand-950/80 px-2.5 py-1 text-[11px] font-semibold text-sand-50 ring-1 ring-sand-50/25"
          initial={still ? false : { scale: 1 }}
          animate={{ scale: [1, 0.9, 1] }}
          transition={at(1.1, { duration: 0.24 })}
        >
          Use this style
        </motion.span>
      </div>
      <motion.p
        className="truncate rounded-inset border border-sand-200 bg-sand-100 px-3 py-2 font-mono text-[12px] text-sand-900 dark:border-sand-800 dark:bg-sand-900 dark:text-sand-50"
        initial={still ? false : { opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={at(1.5, SPRING)}
      >
        <span className="mr-2 text-sand-600 dark:text-sand-400">&gt;</span>
        I love the red theatre and the warm light...
      </motion.p>
    </div>
  )
}

function Reference({ still, at }: Scene) {
  const labels = ['colours', 'type', 'camera', 'pace']
  return (
    <div className="flex h-full flex-col justify-center gap-3">
      <div className="relative flex h-7 gap-0.5 overflow-hidden rounded-sm">
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i} className={`flex-1 ${i % 3 === 0 ? 'bg-sand-300 dark:bg-sand-700' : 'bg-sand-200 dark:bg-sand-800'}`} />
        ))}
        <motion.div
          className="absolute inset-y-0 left-0 w-full"
          initial={still ? false : { x: '0%' }}
          animate={{ x: '100%' }}
          transition={at(0.3, { duration: 2, ease: 'linear' })}
        >
          <span className="absolute inset-y-0 left-0 w-0.5 bg-sand-900 dark:bg-sand-50" />
        </motion.div>
      </div>
      <div className="grid grid-cols-6 gap-1.5">
        {Array.from({ length: 12 }, (_, i) => (
          <motion.span
            key={i}
            className="relative aspect-video overflow-hidden rounded-sm bg-sand-200 dark:bg-sand-800"
            initial={still ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={at(0.3 + ((i + 0.5) / 12) * 2, { duration: 0.25, ease: EASE })}
          >
            <span
              className="absolute bottom-1 left-1 h-0.5 rounded-full bg-sand-900/70 dark:bg-sand-50/70"
              style={{ width: `${25 + ((i * 37) % 55)}%` }}
            />
          </motion.span>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {labels.map((l, i) => (
          <motion.span
            key={l}
            className={CHIP}
            initial={still ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={at(2.6 + i * 0.15, SPRING)}
          >
            {l}
          </motion.span>
        ))}
      </div>
    </div>
  )
}

function Own({ still, at }: Scene) {
  const files = ['your idea', 'logo.svg', 'Brand.woff2']
  return (
    <div className="grid h-full grid-cols-[1fr_1.4fr] items-center gap-4">
      <div className="space-y-2">
        {files.map((f, i) => (
          <motion.span
            key={f}
            className={`${CHIP} block w-fit`}
            initial={still ? false : { opacity: 1, x: 0 }}
            animate={still ? { opacity: 0.45 } : { x: [0, 18], opacity: [1, 0.45] }}
            transition={at(0.4 + i * 0.25, { duration: 0.5, ease: EASE })}
          >
            {f}
          </motion.span>
        ))}
      </div>
      <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-inset border border-sand-200 bg-sand-100 dark:border-sand-800 dark:bg-sand-900">
        <motion.span
          className="h-6 w-6 rounded-md bg-sand-900 dark:bg-sand-50"
          initial={still ? false : { scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={at(0.9, SPRING)}
        />
        <motion.span
          className="h-2.5 w-3/5 origin-left rounded-full bg-sand-900 dark:bg-sand-50"
          initial={still ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={at(1.15, { duration: 0.4, ease: EASE })}
        />
        <motion.span
          className="h-0.5 w-1/4 origin-left rounded-full bg-sand-600"
          initial={still ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={at(1.4, { duration: 0.4, ease: EASE })}
        />
      </div>
    </div>
  )
}

const LOOPS: Record<WorkWay['id'], (s: Scene) => ReactNode> = {
  ideas: (s) => <Ideas {...s} />,
  loved: (s) => <Loved {...s} />,
  reference: (s) => <Reference {...s} />,
  own: (s) => <Own {...s} />,
}

function Example({ text, title }: { text: string; title: string }) {
  const { copied, copy } = useCopied(text)
  const Icon = copied ? Check : Copy
  return (
    <div className="mt-4 flex items-start gap-2 rounded-inset border border-sand-200 bg-sand-50 py-1.5 pl-3 pr-1.5 dark:border-sand-800 dark:bg-sand-950">
      <p className="min-w-0 flex-1 py-1 font-mono text-[12.5px] leading-relaxed text-sand-800 dark:text-sand-200">{text}</p>
      <button
        type="button"
        onClick={() => void copy()}
        aria-label={copied ? 'Copied' : `Copy the request: ${title}`}
        className="flex size-9 shrink-0 items-center justify-center rounded-chip text-sand-600 transition-colors hover:bg-sand-200 hover:text-sand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 dark:text-sand-400 dark:hover:bg-sand-800 dark:hover:text-sand-50"
      >
        <Icon size={15} className={copied ? 'text-success' : ''} aria-hidden />
      </button>
    </div>
  )
}

export function WorkWays() {
  return (
    <>
      <ol className="mt-10 grid gap-4 md:grid-cols-2">
        {WORK_WAYS.map((w, i) => (
          <li
            key={w.id}
            className="flex flex-col rounded-card border border-sand-200 bg-sand-100 p-3 sm:p-4 dark:border-sand-800 dark:bg-sand-900"
          >
            <Stage>{LOOPS[w.id]}</Stage>
            <div className="flex flex-1 flex-col px-2 pt-5 pb-2">
              <p className="text-lg font-bold text-sand-900 dark:text-sand-50">
                <span className="mr-2 font-mono text-xs font-normal text-sand-600 dark:text-sand-400">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {w.title}
              </p>
              <p className="mt-1.5 flex-1 text-[15px] leading-relaxed text-sand-600 dark:text-sand-400">{w.body}</p>
              <Example text={w.example} title={w.title} />
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-center text-[15px] text-sand-600 dark:text-sand-400">
        You can mix them. After that it is the same for everyone: a draft, your changes, the final video.
      </p>
    </>
  )
}
