import Link from 'next/link'
import { cookies } from 'next/headers'
import { ArrowRight } from '@/app/_icons/icons/arrow-right'
import { lifetimeEnabled, premiumEnabled } from '@/lib/flags'
import { NEW_YEAR, newYearLive } from '../lib/offer'
import { Firework } from './billing/Firework'
import { punch } from './billing/punch'
import { RibbonReveal } from './RibbonReveal'

// The New Year gift, a strip of the card's stamp paper above the top bar on
// every page, with the punched edge it was torn along. It leads to
// the note on /pricing that holds the code. Its X sets a week-long cookie read
// here, so a closed ribbon never flashes back on load.

const CLOSED_COOKIE = 'ribbon-ny-2027-closed'

export async function NewYearRibbon() {
  if (!premiumEnabled() || !lifetimeEnabled() || !newYearLive()) return null
  if ((await cookies()).has(CLOSED_COOKIE)) return null

  return (
    <RibbonReveal closeCookie={CLOSED_COOKIE}>
      <Link
        href="/pricing#new-year"
        style={{ mask: punch('50% 100%', '20px 100%') }}
        className="flex shrink-0 items-center justify-center gap-2 bg-sand-200 pb-3.5 pl-4 pr-10 pt-2 text-center text-xs font-medium leading-4 text-sand-900 transition-colors hover:bg-sand-300 focus-visible:underline focus-visible:outline-none sm:px-10 dark:bg-sand-50 dark:hover:bg-sand-200"
      >
        <Firework burst className="-my-1 size-6" />
        <span>
          Happy New Year! <span className="hidden sm:inline">A little gift for you: </span>
          <strong className="font-extrabold">{NEW_YEAR.percent}% off Lifetime</strong>
          <span className="hidden sm:inline">, until {NEW_YEAR.untilLabel}</span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 font-semibold">
          <span className="hidden sm:inline">Open it</span>
          <ArrowRight size={14} aria-hidden />
        </span>
      </Link>
    </RibbonReveal>
  )
}
