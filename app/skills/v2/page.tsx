import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowDown } from '@/app/_icons/icons/arrow-down'
import { ArrowRight } from '@/app/_icons/icons/arrow-right'
import { Puzzle } from '@/app/_icons/icons/puzzle'
import { PremiumBadge } from '../../components/billing/PremiumBadge'
import { buttonClasses } from '../../components/buttonClasses'
import { CARD, EYEBROW, H2, PageHero, PageShell, SUB } from '../../components/PageKit'
import { Reveal } from '../../home/Reveal'
import { SITE_URL } from '../../lib/config'
import { buildBreadcrumbJsonLd, pageMetadata } from '../../lib/page-metadata'
import { ICONS, WHOOSH, type SkillEntry } from '../_lib/entries'
import { HERO_FILM, ICONS_FILM } from '../_lib/media'
import { AgentChips, KindPill } from '../EntryCard'
import { SkillFilm, type Film } from './SkillFilm'
import { SkillIndex } from './SkillIndex'

const PAGE_URL = `${SITE_URL}/skills`
const DESCRIPTION =
  'Agent skills for Claude Code and Codex from AI Canvas. Each one teaches your AI agent one job, from motion-graphics videos to icons that match the library. Install it with one command, then ask.'

export const metadata: Metadata = pageMetadata({
  title: 'Agent Skills for Claude Code and Codex',
  social: 'AI Canvas skills: teach your agent a new job',
  description: DESCRIPTION,
  url: PAGE_URL,
  image: { url: HERO_FILM.poster, width: 960, height: 540 },
  imageAlt: 'A frame from the whoosh showreel, a motion-graphics video rendered from code',
})

// The list, in page order. A new skill is one more line here.
const SKILLS: { entry: SkillEntry; film: Film; filmLabel: string }[] = [
  { entry: WHOOSH, film: HERO_FILM, filmLabel: 'whoosh showreel' },
  { entry: ICONS, film: ICONS_FILM, filmLabel: 'AI Canvas Icons film' },
]

const href = (e: SkillEntry) => e.path ?? `/skills/${e.slug}`
const num = (i: number) => String(i + 1).padStart(2, '0')

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'AI Canvas agent skills',
    itemListElement: SKILLS.map(({ entry }, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: entry.name,
      url: `${SITE_URL}${href(entry)}`,
    })),
  },
  buildBreadcrumbJsonLd([
    { name: 'AI Canvas', item: SITE_URL },
    { name: 'Skills', item: PAGE_URL },
  ]),
]

function SkillArticle({ entry, film, filmLabel, i }: (typeof SKILLS)[number] & { i: number }) {
  const page = href(entry)
  const steps = entry.points.filter((p) => p.title)
  return (
    <article id={entry.slug} aria-labelledby={`${entry.slug}-name`} className="scroll-mt-8">
      <Reveal>
        <div className="mb-4 flex items-center gap-3">
          <span className="font-mono text-xs text-sand-600 dark:text-sand-400">{num(i)}</span>
          <span aria-hidden className="h-px flex-1 bg-sand-200 dark:bg-sand-800" />
          <KindPill kind={entry.kind} />
          <PremiumBadge className="py-1 text-xs" />
        </div>
        <div className={`${CARD} p-2 sm:p-2.5`}>
          {entry.tryPrompt && (
            <p className="flex flex-col gap-1 px-2 pb-3 pt-1.5 sm:flex-row sm:items-baseline sm:gap-3 sm:px-3">
              <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-sand-600 dark:text-sand-400">
                Try asking
              </span>
              <span className="text-sm leading-relaxed text-sand-900 dark:text-sand-50">“{entry.tryPrompt}”</span>
            </p>
          )}
          <SkillFilm film={film} label={filmLabel} />
        </div>
      </Reveal>

      <div className="mt-8 grid gap-10 sm:mt-10 md:grid-cols-[1.1fr_1fr] md:gap-12">
        <Reveal delay={0.06}>
          <h2 id={`${entry.slug}-name`} className="text-4xl font-bold tracking-tight text-sand-900 sm:text-5xl dark:text-sand-50">
            <Link href={page} className="rounded-control hover:text-sand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 dark:hover:text-sand-300">
              {entry.name}
              <span aria-hidden className="text-new">.</span>
            </Link>
          </h2>
          <p className="mt-3 text-xl font-bold tracking-tight text-sand-900 dark:text-sand-50">{entry.hook}</p>
          <p className={`mt-4 ${SUB}`}>{entry.body}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
            <AgentChips entry={entry} />
            {entry.worksWithNote && (
              <span className="text-xs font-semibold text-sand-600 dark:text-sand-400">{entry.worksWithNote}</span>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.12}>
          <p className={EYEBROW}>How a request runs</p>
          <ol className="mt-3 border-t border-sand-200 dark:border-sand-800">
            {steps.map((p, s) => (
              <li
                key={p.title}
                className="flex items-baseline gap-4 border-b border-sand-200 py-2.5 text-[15px] font-semibold text-sand-900 dark:border-sand-800 dark:text-sand-50"
              >
                <span className="w-5 shrink-0 font-mono text-xs font-normal text-sand-600 dark:text-sand-400">{num(s)}</span>
                {p.title}
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={page} className={buttonClasses({ variant: 'primary', size: 'lg' })}>
              Open {entry.name}
              <ArrowRight size={14} />
            </Link>
            <Link href={`${page}#${entry.slug}-install`} className={buttonClasses({ variant: 'outline', size: 'lg' })}>
              Install
            </Link>
          </div>
        </Reveal>
      </div>
    </article>
  )
}

export default function SkillsIndexPage() {
  const index = SKILLS.map(({ entry, film }, i) => ({ slug: entry.slug, n: num(i), name: entry.name, poster: film.poster }))
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageShell>
        <PageHero
          pill="Skills & plugins"
          pillIcon={<Puzzle size={12} className="text-accent" aria-hidden />}
          title="Teach your agent a new job."
          accent="Then ask for it in one sentence."
          sub="Each skill teaches Claude Code, Codex and other agents one job, start to finish. Install it with one command, then ask in plain words."
        >
          <a href="#skills" className={buttonClasses({ variant: 'primary', size: 'lg' })}>
            See the skills
            <ArrowDown size={14} />
          </a>
          <Link href="/pricing" className={buttonClasses({ variant: 'outline', size: 'lg' })}>
            See Premium
          </Link>
        </PageHero>

        <div
          id="skills"
          className="mx-auto mt-16 max-w-6xl scroll-mt-8 sm:mt-24 lg:grid lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-12"
        >
          <aside aria-label="Skills on this page" className="hidden lg:block">
            <div className="sticky top-8">
              <p className={`${EYEBROW} mb-3 px-2`}>
                {SKILLS.length} skills
              </p>
              <SkillIndex items={index} />
            </div>
          </aside>

          <nav aria-label="Skills on this page" className="-mx-4 mb-10 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:hidden">
            {index.map((item) => (
              <a
                key={item.slug}
                href={`#${item.slug}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-sand-200 bg-sand-100 px-3 py-1.5 text-xs font-semibold text-sand-700 hover:border-sand-300 hover:text-sand-900 dark:border-sand-800 dark:bg-sand-900 dark:text-sand-300 dark:hover:border-sand-700 dark:hover:text-sand-50"
              >
                <span className="font-mono font-normal text-sand-600 dark:text-sand-400">{item.n}</span>
                {item.name}
              </a>
            ))}
          </nav>

          <div className="min-w-0 space-y-24 sm:space-y-32">
            {SKILLS.map((s, i) => (
              <SkillArticle key={s.entry.slug} {...s} i={i} />
            ))}
          </div>
        </div>

        <section aria-labelledby="skills-premium" className="mx-auto mt-24 max-w-4xl sm:mt-32">
          <Reveal className={`${CARD} px-6 py-12 text-center sm:py-14`}>
            <p className={EYEBROW}>Included</p>
            <h2 id="skills-premium" className={`mt-2 ${H2}`}>
              Every skill here comes with Premium.
            </h2>
            <p className={`mx-auto mt-3 max-w-xl text-pretty ${SUB}`}>
              Premium and Lifetime members install each one at no extra price, and new skills join as they land.
            </p>
            <div className="mt-7 flex justify-center">
              <Link href="/pricing" className={buttonClasses({ variant: 'primary', size: 'lg' })}>
                See Premium
                <ArrowRight size={14} />
              </Link>
            </div>
          </Reveal>
        </section>
      </PageShell>
    </>
  )
}
