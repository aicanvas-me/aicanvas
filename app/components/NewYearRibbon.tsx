import Link from 'next/link'
import { cookies } from 'next/headers'
import { ArrowRight } from '@/app/_icons/icons/arrow-right'
import { Gift } from '@/app/_icons/icons/gift'
import { lifetimeEnabled, premiumEnabled } from '@/lib/flags'
import { NEW_YEAR, newYearLive } from '../lib/offer'
import { RibbonReveal } from './RibbonReveal'

// The New Year gift, a thin ribbon above the top bar on every page. It leads to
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
        className="flex shrink-0 items-center justify-center gap-2 bg-accent py-2 pl-4 pr-10 text-center text-xs font-semibold leading-4 text-accent-foreground transition-colors hover:bg-accent/90 sm:px-10"
      >
        <Gift size={16} aria-hidden className="shrink-0" />
        <span>Happy New Year! There&rsquo;s a little gift inside: {NEW_YEAR.percent}% off Lifetime.</span>
        <ArrowRight size={14} aria-hidden className="shrink-0" />
      </Link>
    </RibbonReveal>
  )
}
