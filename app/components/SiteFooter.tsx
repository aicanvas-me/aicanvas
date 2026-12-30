import Link from '@/app/components/SiteLink'
import { CookiesCredit } from './CookiesCredit'
import { GITHUB_URL } from '../lib/config'

// ─── SiteFooter ───────────────────────────────────────────────────────────────
// Shared page footer: every section of the site in four columns, then the
// copyright line. Internal links on every page help SEO. Impressum and "Verträge
// hier kündigen" must stay easily and directly available (§ 5 DDG, § 312k BGB).
// Text only, no logo but the mark on the credit; the flag dots are CSS. External
// links open in a new tab.
const COLUMNS: { title: string; links: [string, string][] }[] = [
  {
    title: 'Library',
    links: [
      ['Components', '/components'],
      ['AI Agent UI', '/components/category/ai-agent-ui'],
      ['Andromeda Pro', '/design-systems/andromeda-pro'],
      ['Andromeda Legacy', '/design-systems/andromeda'],
      ['Icons', '/icons'],
      ['Skills', '/skills'],
      ['Pricing', '/pricing'],
    ],
  },
  {
    title: 'Developers',
    links: [
      ['Docs', '/docs'],
      ['MCP', '/mcp'],
      ['GitHub', GITHUB_URL],
      ['shadcn registry', 'https://ui.shadcn.com/docs/directory'],
      ['@aicanvas/mcp', 'https://www.npmjs.com/package/@aicanvas/mcp'],
    ],
  },
  {
    title: 'Help',
    links: [
      ['About', '/about'],
      ['FAQ', '/faq'],
      ['Contact', '/contact'],
      ['Feedback', '/feedback'],
    ],
  },
  {
    title: 'Legal',
    links: [
      ['Privacy Policy', '/privacy'],
      ['Terms', '/terms'],
      ['Refund', '/refund'],
      ['Premium License', '/premium-license'],
      ['Impressum', '/impressum'],
      ['Verträge hier kündigen', '/kuendigen'],
      ['Credits', '/credits'],
    ],
  },
]

const linkCls = 'transition-colors hover:text-sand-900 dark:hover:text-sand-50'

export function SiteFooter() {
  return (
    <footer className="mt-8 border-t border-sand-200 pt-10 text-xs text-sand-600 dark:border-sand-800 dark:text-sand-400">
      <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
        {COLUMNS.map(({ title, links }) => (
          <div key={title}>
            <p id={`footer-${title}`} className="font-semibold text-sand-900 dark:text-sand-50">{title}</p>
            <ul aria-labelledby={`footer-${title}`} className="mt-3 space-y-2.5">
              {links.map(([label, href]) => (
                <li key={href}>
                  {href.startsWith('/') ? (
                    <Link href={href} className={linkCls}>{label}</Link>
                  ) : (
                    <a href={href} target="_blank" rel="noopener noreferrer" className={linkCls}>{label}</a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="mt-10 flex flex-col gap-3 border-t border-sand-200 pt-6 sm:flex-row sm:justify-between sm:gap-8 dark:border-sand-800">
        <p className="flex items-start gap-3">
          {/* The German flag as three dots; the black one keeps a ring so it shows on dark. */}
          <span aria-hidden className="mt-[3px] flex shrink-0 gap-1.5">
            <span className="size-2.5 rounded-full bg-black ring-1 ring-sand-300 dark:ring-sand-700" />
            <span className="size-2.5 rounded-full bg-[#DD0000]" />
            <span className="size-2.5 rounded-full bg-[#FFCE00]" />
          </span>
          <span>
            © 2026 AI Canvas, the design layer for AI coding agents. Designed and built in{' '}
            <Link href="/impressum" className={`underline decoration-sand-300 underline-offset-2 dark:decoration-sand-700 ${linkCls}`}>Germany</Link>.
          </span>
        </p>
        <CookiesCredit />
      </div>
    </footer>
  )
}
