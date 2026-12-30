'use client'

import { usePathname } from 'next/navigation'
import { track } from '../lib/analytics'
import { CookiesLogo } from './BrandLogos'

// The footer's credit to CookiesForAI, level with the copyright line. Only the
// name is the link, so its anchor text stays the brand; the link stretches over
// the whole line. noopener without noreferrer, so CookiesForAI can see the
// visit came from here.
export function CookiesCredit() {
  // The cancellation page (§ 312k BGB) carries nothing beside its own job.
  if (usePathname() === '/kuendigen') return null

  return (
    <p className="group relative flex shrink-0 items-center gap-2 self-start text-xs text-sand-600 dark:text-sand-400">
      <CookiesLogo size={18} className="-my-px shrink-0" />
      <span>
        AI visibility by{' '}
        <a
          href="https://cookiesforai.app"
          target="_blank"
          rel="noopener"
          onClick={() => track('Cookies Credit Click', {})}
          className="rounded-sm text-sand-900 underline decoration-transparent underline-offset-2 transition-colors after:absolute after:-inset-2 group-hover:decoration-sand-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 dark:text-sand-100 dark:group-hover:decoration-sand-500"
        >
          CookiesForAI
        </a>
      </span>
    </p>
  )
}
