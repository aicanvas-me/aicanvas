import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from '@/app/_icons/icons/arrow-right'
import { CircleCheck } from '@/app/_icons/icons/circle-check'
import { Puzzle } from '@/app/_icons/icons/puzzle'
import { buttonClasses } from '../components/buttonClasses'
import { CtaBand, EYEBROW, PageHero, PageShell, SUB } from '../components/PageKit'
import { PremiumBadge } from '../components/billing/PremiumBadge'
import { Reveal } from '../home/Reveal'
import { SITE_URL } from '../lib/config'
import { buildBreadcrumbJsonLd, pageMetadata } from '../lib/page-metadata'
import { AgentChips, KindPill } from './EntryCard'
import { SkillLoop } from './SkillLoop'
import { ICONS, WHOOSH, type SkillEntry } from './_lib/entries'
import { HERO_FILM, ICONS_FILM } from './_lib/media'

const PAGE_URL = `${SITE_URL}/skills`
const DESCRIPTION =
  'Agent skills for Claude Code and Codex: whoosh makes motion-graphics videos, AI Canvas Icons adds icons from a library of 1,000+ and draws the missing ones to match. Included with AI Canvas Premium.'

export const metadata: Metadata = pageMetadata({
  title: 'Agent Skills for Claude Code and Codex',
  social: 'AI Canvas skills: new jobs for your AI agent',
  description: DESCRIPTION,
  url: PAGE_URL,
})

type Skill = {
  entry: SkillEntry
  href: string
  job: string
  film: { desktop: string; mobile: string; poster: string }
  points: string[]
}

// In page order; a new skill is one more row here.
const SKILLS: Skill[] = [
  {
    entry: WHOOSH,
    href: '/skills/whoosh',
    job: 'Motion video',
    film: HERO_FILM,
    points: [
      'Real motion blur, physics and 3D.',
      'Up to 4K at 60 fps, with sound effects.',
      'A draft to check first, then the final render.',
    ],
  },
  {
    entry: ICONS,
    href: ICONS.path ?? '/skills/icons',
    job: 'Icons',
    film: ICONS_FILM,
    points: [
      'Searches the 1,000+ library icons first.',
      'Builds or draws a missing icon on the same 24-unit grid.',
      'Adds only the icons you pick, as React or SVG.',
    ],
  },
]

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'AI Canvas agent skills',
    itemListElement: SKILLS.map((s, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: s.entry.name,
      url: `${SITE_URL}${s.href}`,
    })),
  },
  buildBreadcrumbJsonLd([
    { name: 'AI Canvas', item: SITE_URL },
    { name: 'Skills', item: PAGE_URL },
  ]),
]

const num = (i: number) => String(i + 1).padStart(2, '0')

function SkillChapter({ skill, i }: { skill: Skill; i: number }) {
  const { entry, href, job, film, points } = skill
  const nameId = `${entry.slug}-name`
  return (
    <article
      id={entry.slug}
      aria-labelledby={nameId}
      className="scroll-mt-24 border-t border-sand-200 pt-10 sm:pt-14 dark:border-sand-800"
    >
      <Reveal className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <p className={EYEBROW}>
            <span className="font-mono">{num(i)}</span>
            <span aria-hidden className="mx-2">·</span>
            {job}
          </p>
          <h2
            id={nameId}
            className="mt-3 text-4xl font-extrabold tracking-tight text-sand-900 sm:text-6xl dark:text-sand-50"
          >
            {entry.name}
            <span aria-hidden className="text-new">.</span>
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:pb-2">
          <KindPill kind={entry.kind} />
          <PremiumBadge />
        </div>
      </Reveal>

      <div className="mt-8 grid items-start gap-8 lg:mt-10 lg:grid-cols-[1.4fr_1fr] lg:gap-12">
        <Reveal delay={0.06} y={16} className="min-w-0">
          <Link
            href={href}
            aria-label={`Open ${entry.name}`}
            className="group block rounded-section border border-sand-200 bg-sand-100 p-2 transition-colors hover:border-sand-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 sm:p-2.5 dark:border-sand-800 dark:bg-sand-900 dark:hover:border-sand-700"
          >
            <div className="aspect-video overflow-hidden rounded-card bg-sand-950">
              <SkillLoop film={film} />
            </div>
          </Link>
          {entry.tryPrompt && (
            <p className="mt-4 text-sm leading-relaxed text-sand-600 dark:text-sand-400">
              <span className="font-semibold text-sand-900 dark:text-sand-50">Try it: </span>
              “{entry.tryPrompt}”
            </p>
          )}
        </Reveal>

        <Reveal delay={0.12}>
          <p className="text-balance text-2xl font-bold tracking-tight text-sand-900 sm:text-3xl dark:text-sand-50">
            {entry.hook}
          </p>
          <p className={`mt-4 ${SUB}`}>{entry.body}</p>
          <ul className="mt-6 space-y-3 text-sm leading-relaxed text-sand-700 dark:text-sand-300">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3">
                <CircleCheck size={18} className="mt-0.5 shrink-0 text-accent" />
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <AgentChips entry={entry} />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={href} className={buttonClasses({ variant: 'primary', size: 'lg' })}>
              Explore {entry.name}
              <ArrowRight size={14} />
            </Link>
          </div>
        </Reveal>
      </div>
    </article>
  )
}

export default function SkillsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageShell>
        <PageHero
          pill="Skills"
          pillIcon={<Puzzle size={12} className="text-accent" aria-hidden />}
          title="New jobs for your AI agent."
          accent="Install once. Ask in plain words."
          sub="A skill teaches Claude Code or Codex one job. Install it with one command, then ask for what you need. Every skill comes with AI Canvas Premium."
        >
          {SKILLS.map((s) => (
            <a key={s.entry.slug} href={`#${s.entry.slug}`} className={buttonClasses({ variant: 'outline', size: 'lg' })}>
              {s.entry.name}
            </a>
          ))}
        </PageHero>

        <div className="mx-auto mt-16 max-w-6xl space-y-20 sm:mt-24 sm:space-y-28">
          {SKILLS.map((s, i) => (
            <SkillChapter key={s.entry.slug} skill={s} i={i} />
          ))}
        </div>

        <CtaBand
          eyebrow="One plan"
          title="Every skill comes with Premium."
          sub="Premium and Lifetime include every skill at no extra price, with updates and new skills as they come."
        >
          <Link href="/pricing" className={buttonClasses({ variant: 'primary', size: 'lg' })}>
            See Premium
            <ArrowRight size={14} />
          </Link>
        </CtaBand>
      </PageShell>
    </>
  )
}
