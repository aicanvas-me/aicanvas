'use client'

import type { CSSProperties, ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Check } from '@/app/_icons/icons/check'
import { Copy } from '@/app/_icons/icons/copy'
import { lifetimeEnabled } from '../../../lib/flags'
import { track } from '../../lib/analytics'
import { LIFETIME_PRICE, NEW_YEAR, newYearLive, usd } from '../../lib/offer'
import { buttonClasses } from '../buttonClasses'
import { useCopied } from '../useCopied'
import { usePremiumDetails } from './usePremiumStatus'

function useCodeCopy(place: 'note' | 'lifetime-card' | 'checkout') {
  const { copied, copy } = useCopied(NEW_YEAR.code, 4000)
  return {
    copied,
    onCopy: async () => track('Offer Code Copy', { place, ok: await copy() }),
  }
}

// Half holes along all four edges. Each layer punches one edge and the browser
// rounds the count, so the holes stay even and the corners whole at any size.
const punch = (at: string, tile: string) =>
  `radial-gradient(circle 6px at ${at}, transparent 5.5px, #000 6px) 0 0 / ${tile} round intersect`
const PERFORATION: CSSProperties = {
  mask: [
    punch('50% 0', '20px 100%'),
    punch('50% 100%', '20px 100%'),
    punch('0 50%', '100% 20px'),
    punch('100% 50%', '100% 20px'),
  ].join(', '),
}

// Light paper on both site themes, so the ink and the Premium cyan stay fixed.
// Two stamps side by side share an edge, so their half holes meet as the full
// holes of a tear line; stacked on a phone, they meet along the bottom instead.
function Stamp({ children, className }: { children: ReactNode; className: string }) {
  return (
    <div className="flex bg-sand-200 p-3.5 dark:bg-sand-50" style={PERFORATION}>
      <div className={`flex w-full flex-col rounded-lg border-2 border-sand-400 p-4 ${className}`}>{children}</div>
    </div>
  )
}

const RAYS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * Math.PI) / 6
  const at = (r: number) => [(24 + r * Math.cos(angle)).toFixed(2), (24 + r * Math.sin(angle)).toFixed(2)]
  return { from: at(7), to: at(i % 2 ? 12 : 16), dot: at(i % 2 ? 17 : 21.5) }
})

function Firework() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className="size-12 shrink-0 text-cyan-700">
      {RAYS.map(({ from, to, dot }, i) => (
        <g key={i}>
          <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" />
          <circle cx={dot[0]} cy={dot[1]} r={1.5} fill="currentColor" />
        </g>
      ))}
    </svg>
  )
}

function Postmark() {
  return (
    <svg viewBox="0 0 124 64" aria-hidden className="h-16 shrink-0 -rotate-6 text-sand-900 opacity-70">
      <g fill="none" stroke="currentColor" strokeWidth={1.25}>
        {[17, 27, 37, 47].map((y) => (
          <path key={y} d={`M2 ${y}q7-5 14 0t14 0 14 0 14 0`} strokeLinecap="round" />
        ))}
        <circle cx={92} cy={32} r={30} />
        <circle cx={92} cy={32} r={18} />
      </g>
      <path id="new-year-postmark" d="M92 54.5a22.5 22.5 0 1 1 .01 0" fill="none" />
      <g fill="currentColor" className="font-sans font-bold">
        <text fontSize={7}>
          <textPath href="#new-year-postmark" textLength={138}>
            HAPPY NEW YEAR · AI CANVAS ·
          </textPath>
        </text>
        <text x={92} y={31} fontSize={8} textAnchor="middle">1 JAN</text>
        <text x={92} y={40} fontSize={8} textAnchor="middle">2027</text>
      </g>
    </svg>
  )
}

// The New Year card on /pricing: the signed note is one stamp, the gift and its
// code the next, still joined at the tear line.
export function NewYearNote() {
  const { lifetime } = usePremiumDetails()
  const reduceMotion = useReducedMotion()
  const { copied, onCopy } = useCodeCopy('note')
  if (!lifetimeEnabled() || lifetime || !newYearLive()) return null

  return (
    <motion.section
      id="new-year"
      aria-labelledby="new-year-title"
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
      className="mx-auto grid max-w-md scroll-mt-10 text-sand-900 md:max-w-3xl md:grid-cols-[minmax(0,1fr)_236px]"
    >
      <Stamp className="md:px-5">
        <h2 id="new-year-title" className="text-lg font-bold leading-6 tracking-tight">
          Happy New Year, and welcome.
        </h2>
        <p className="mt-2 text-sm leading-relaxed">
          Whatever you make in 2027, I hope you love making it. Here is a small gift to start the year:{' '}
          {NEW_YEAR.percent}% off Lifetime. Pay once, and everything we release next is yours too.
        </p>
        <div className="mt-auto flex items-end justify-between gap-4 pt-3">
          <p className="text-xs">
            <span className="block text-sm font-bold">Alex</span>
            AI Canvas
          </p>
          <Postmark />
        </div>
      </Stamp>

      <Stamp className="justify-between">
        <div className="flex items-center justify-between gap-2">
          <p>
            <span className="block text-sm leading-4 text-sand-600">
              Lifetime <span className="sr-only">was</span> <s>{usd(LIFETIME_PRICE)}</s>
            </span>
            <span className="sr-only">now </span>
            <span className="block text-3xl font-extrabold leading-8 tracking-tight">
              {usd(LIFETIME_PRICE * (1 - NEW_YEAR.percent / 100))}
            </span>
          </p>
          <Firework />
        </div>
        <p className="mt-1 text-xs font-semibold">{NEW_YEAR.percent}% off, until {NEW_YEAR.untilLabel}</p>
        <p className="text-xs text-sand-600">+ VAT where applicable</p>
        <p className="mt-3 text-xs font-semibold">Add this code at checkout:</p>
        <p className="select-all font-mono text-base font-bold tracking-wider">{NEW_YEAR.code}</p>
        <button
          type="button"
          onClick={onCopy}
          className="mt-2 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-control bg-sand-900 text-sm font-semibold text-sand-50 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-900"
        >
          {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
          <span aria-live="polite">{copied ? 'Paste it at checkout' : 'Copy code'}</span>
        </button>
      </Stamp>
    </motion.section>
  )
}

// The same code, one line under the Lifetime button.
export function NewYearCodeLine() {
  const { copied, onCopy } = useCodeCopy('lifetime-card')
  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={`Copy ${NEW_YEAR.code}, then add it at checkout for ${NEW_YEAR.percent}% off Lifetime`}
      className="flex h-11 w-full items-end justify-center gap-1.5 rounded-control pb-2 text-xs text-sand-600 transition-colors hover:text-sand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 dark:text-sand-400 dark:hover:text-sand-50"
    >
      {copied ? (
        <span aria-live="polite" className="inline-flex items-center gap-1.5 font-semibold text-success">
          <Check size={14} aria-hidden />
          Copied, now add it at checkout
        </span>
      ) : (
        <>
          <span>
            Add <span className="font-mono font-semibold text-sand-900 dark:text-sand-50">{NEW_YEAR.code}</span> at
            checkout for {NEW_YEAR.percent}% off
          </span>
          <Copy size={14} aria-hidden />
        </>
      )}
    </button>
  )
}

// The reminder in the checkout summary, where the full price would otherwise
// look like a broken promise. It turns into a confirmation once a code is in.
export function NewYearCheckoutHint({ applied }: { applied: boolean }) {
  const { copied, onCopy } = useCodeCopy('checkout')
  if (!newYearLive()) return null
  return (
    <div className="mt-5 rounded-card border border-sand-300 bg-sand-50 p-4 text-sm dark:border-sand-700 dark:bg-sand-950">
      {applied ? (
        <p role="status" className="flex items-center gap-2 font-semibold text-success">
          <Check size={16} aria-hidden />
          Your discount is in. Happy New Year!
        </p>
      ) : (
        <>
          <p className="font-semibold">Your {NEW_YEAR.percent}% New Year gift is not in yet</p>
          <p className="mt-1 leading-relaxed text-sand-600 dark:text-sand-400">
            Add this code as a discount in the payment form, and the total updates here.
          </p>
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="select-all font-mono text-base font-bold tracking-wider">{NEW_YEAR.code}</span>
            <button type="button" onClick={onCopy} className={buttonClasses({ variant: 'outline', size: 'sm' })}>
              {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
              <span aria-live="polite">{copied ? 'Copied' : 'Copy code'}</span>
            </button>
          </div>
        </>
      )}
    </div>
  )
}
