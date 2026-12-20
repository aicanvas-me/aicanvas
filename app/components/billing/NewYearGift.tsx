'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { Check } from '@/app/_icons/icons/check'
import { Copy } from '@/app/_icons/icons/copy'
import { Gift } from '@/app/_icons/icons/gift'
import { lifetimeEnabled } from '../../../lib/flags'
import { track } from '../../lib/analytics'
import { NEW_YEAR, newYearLive } from '../../lib/offer'
import { buttonClasses } from '../buttonClasses'
import { StageLight } from '../StageLight'
import { useCopied } from '../useCopied'
import { usePremiumDetails } from './usePremiumStatus'

function useCodeCopy(place: 'note' | 'lifetime-card') {
  const { copied, copy } = useCopied(NEW_YEAR.code, 4000)
  return {
    copied,
    onCopy: async () => track('Offer Code Copy', { place, ok: await copy() }),
  }
}

// The New Year card on /pricing, laid out like a postcard: the signed note on
// the left, the gift and its code on the right.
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
      className="relative mx-auto grid max-w-4xl scroll-mt-10 overflow-hidden rounded-section bg-sand-100 md:grid-cols-[1.5fr_1fr] dark:bg-sand-900"
    >
      <StageLight />
      <div className="relative flex flex-col px-6 py-8 sm:px-10 sm:py-10">
        <h2 id="new-year-title" className="text-balance text-2xl font-bold tracking-tight text-sand-900 sm:text-3xl dark:text-sand-50">
          Happy New Year, and welcome.
        </h2>
        <div className="mt-5 max-w-[46ch] space-y-4 text-base leading-relaxed text-sand-700 dark:text-sand-300">
          <p>Whatever you make in 2027, I hope you love making it.</p>
          <p>
            Here is a small gift to start the year: {NEW_YEAR.percent}% off Lifetime. Pay once, and everything we
            release next is yours too.
          </p>
        </div>
        <p className="mt-8 text-sm text-sand-600 md:mt-auto md:pt-8 dark:text-sand-400">
          <span className="block text-base font-semibold text-sand-900 dark:text-sand-50">Alex</span>
          AI Canvas
        </p>
      </div>

      <div className="relative flex flex-col items-center justify-center border-t border-dashed border-sand-300 px-6 py-8 text-center sm:px-8 md:border-l md:border-t-0 md:py-10 dark:border-sand-700">
        <Gift size={32} aria-hidden className="text-accent" />
        <p className="mt-4 text-4xl font-bold tracking-tight text-sand-900 dark:text-sand-50">{NEW_YEAR.percent}% off</p>
        <p className="mt-1 text-sm text-sand-600 dark:text-sand-400">Lifetime, until {NEW_YEAR.untilLabel}</p>
        <p className="mt-6 select-all font-mono text-lg font-semibold tracking-wider text-sand-900 dark:text-sand-50">
          {NEW_YEAR.code}
        </p>
        <button type="button" onClick={onCopy} className={`mt-3 min-w-36 ${buttonClasses({ variant: 'primary', size: 'lg' })}`}>
          {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
          <span aria-live="polite">{copied ? 'Copied' : 'Copy code'}</span>
        </button>
        <p className="mt-3 text-xs text-sand-600 dark:text-sand-400">Paste it at checkout</p>
      </div>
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
      aria-label={`Copy code ${NEW_YEAR.code} for ${NEW_YEAR.percent}% off Lifetime`}
      className="flex h-11 w-full items-end justify-center gap-1.5 rounded-control pb-2 text-xs text-sand-600 transition-colors hover:text-sand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 dark:text-sand-400 dark:hover:text-sand-50"
    >
      {copied ? (
        <span aria-live="polite" className="inline-flex items-center gap-1.5 font-semibold text-success">
          <Check size={14} aria-hidden />
          Copied, paste it at checkout
        </span>
      ) : (
        <>
          {NEW_YEAR.percent}% off with code
          <span className="font-mono font-semibold text-sand-900 dark:text-sand-50">{NEW_YEAR.code}</span>
          <Copy size={14} aria-hidden />
        </>
      )}
    </button>
  )
}
