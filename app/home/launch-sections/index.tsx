import Link from '@/app/components/SiteLink'
import type { SectionProps } from '../section-types'
import { Reveal } from '../Reveal'
import { StageLight } from '@/app/components/StageLight'
import { PremiumBadge } from '@/app/components/billing/PremiumBadge'
import { buttonClasses } from '@/app/components/buttonClasses'
import { ArrowRight } from '@/app/_icons/icons/arrow-right'
import { CircleCheck } from '@/app/_icons/icons/circle-check'
import { ICONS } from '@/app/skills/_lib/entries'
import { ICONS_FILM } from '@/app/skills/_lib/media'
import { ICON_CATEGORIES } from '@/app/icons/_lib/categories'
import { IconWorkbench } from './IconWorkbench'
import { SkillFilm } from './SkillFilm'
import styles from './sections.module.css'
import { PAID_STYLES, STYLE_COUNT } from '../../icons/_lib/icon-utils'

const EYEBROW = 'text-xs font-semibold uppercase tracking-wider text-sand-600 dark:text-sand-400'
const H2 = 'text-balance text-3xl font-bold tracking-tight text-sand-900 sm:text-4xl dark:text-sand-50'
const SUB = 'text-base leading-relaxed text-sand-600 dark:text-sand-400'
const CTA = `${buttonClasses({ variant: 'primary', size: 'lg' })} motion-reduce:transition-none motion-reduce:active:scale-100`

function NewMark() {
  return <span className="inline-flex items-center gap-1.5 text-xs font-semibold normal-case tracking-normal text-sand-900 dark:text-sand-50"><span aria-hidden className="size-1.5 rounded-full bg-new" />New</span>
}

export function IconsSkillSection() {
  return (
    <section id="home-icons-skill-section" aria-labelledby="home-icons-skill" className="mx-auto mt-20 max-w-6xl scroll-mt-24 sm:mt-32">
      <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.25fr] lg:gap-12">
        <Reveal>
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span className="text-2xl font-bold tracking-tight text-sand-900 dark:text-sand-50">{ICONS.name}<span aria-hidden className="text-new">.</span></span>
            <span aria-hidden className="h-4 w-px bg-sand-200 dark:bg-sand-800" />
            <NewMark />
            <PremiumBadge />
          </div>
          <p className={EYEBROW}>The icon skill for Claude Code and Codex</p>
          <h2 id="home-icons-skill" className={`mt-3 ${H2}`}>Every icon your app needs. Found, built or drawn to match.</h2>
          <p className={`mt-5 ${SUB}`}>Tell your agent what the icons are for. It finds them in the library, or makes the missing ones in the same style.</p>
          <ul className="mt-6 space-y-3 text-sm leading-relaxed text-sand-700 dark:text-sand-300">
            {['Searches the 1,000+ library icons first.', 'Builds or draws a missing icon on the same 24-unit grid.', 'Adds only the icons you pick, as React or SVG.'].map(point => (
              <li key={point} className="flex items-start gap-3"><CircleCheck size={18} className="mt-0.5 shrink-0 text-accent" />{point}</li>
            ))}
          </ul>
          <div className="mt-7"><Link href={ICONS.path!} aria-label={`Discover the skill: ${ICONS.name}`} className={CTA}>Discover the skill<ArrowRight size={16} /></Link></div>
        </Reveal>
        <Reveal delay={0.08} className="min-w-0">
          <div className={`relative overflow-hidden rounded-section bg-sand-100 p-2.5 sm:p-3 dark:bg-sand-900 ${styles.filmStage}`}>
            <StageLight />
            <div className="relative">
              <div className="px-3 pb-4 pt-3 sm:px-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-sand-600 dark:text-sand-400">Start with a sentence</p>
                <blockquote className="mt-2 text-sm leading-relaxed text-sand-900 sm:text-base dark:text-sand-50">“{ICONS.tryPrompt}”</blockquote>
              </div>
              {/* The 540p file: the 1080p one is 10 MB, too heavy for this page. */}
              <SkillFilm film={{ src: ICONS_FILM.mobile, poster: ICONS_FILM.poster }} label="the AI Canvas Icons film" />
              <div className="flex flex-wrap justify-between gap-2 px-2 pb-1 pt-3 text-[11px] text-sand-600 dark:text-sand-400"><span>1,000+ icons</span><span>4 styles</span><span>React or SVG</span></div>
            </div>
          </div>
        </Reveal>
      </div>
      <Reveal className="mt-10 flex justify-center">
        <Link href="/skills/video" className="group inline-flex min-h-11 items-center justify-center gap-x-2 rounded-control text-center text-sm text-sand-600 transition-colors hover:text-sand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 dark:text-sand-400 dark:hover:text-sand-50">
          <span>Also in Premium: <strong className="font-semibold text-sand-900 dark:text-sand-50">AI Canvas Video</strong>, your agent makes the video</span>
          <ArrowRight size={14} className="shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </Link>
      </Reveal>
    </section>
  )
}

export function IconsSection(props: SectionProps) {
  return (
    <section id="home-icons-section" aria-labelledby="home-icons" className="mx-auto mt-20 max-w-6xl scroll-mt-24 sm:mt-32">
      <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_0.85fr] lg:gap-12">
        <Reveal className="min-w-0" delay={0.04}>
          <IconWorkbench icons={props.lineIcons} />
        </Reveal>
        <Reveal>
          <p className={EYEBROW}>The AI Canvas icon set</p>
          <h2 id="home-icons" className={`mt-3 ${H2}`}>Small details.<br />Entirely your style.</h2>
          <p className={`mt-5 ${SUB}`}>{props.iconCount > 0 ? `${props.iconCount.toLocaleString('en-US')} icons. ` : 'A complete icon family. '}{ICON_CATEGORIES.length} categories. One precise 24 px grid. Tune the size, weight and colour until every icon feels at home in your interface.</p>
          <div className="mt-6 space-y-4 text-sm">
            <p className="flex items-start gap-3 text-sand-700 dark:text-sand-300"><span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-free" /><span><strong className="font-semibold text-sand-900 dark:text-sand-50">Start with Line. It’s free.</strong><br />Every icon, five weights, any size and colour.</span></p>
            <div className="flex items-start gap-3 text-sand-700 dark:text-sand-300"><span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-premium" /><div><p className="flex flex-wrap items-center gap-2 font-semibold text-sand-900 dark:text-sand-50">Go further with {STYLE_COUNT} styles.<PremiumBadge /></p><p>Line, {PAID_STYLES}.</p></div></div>
          </div>
          <div className="mt-7"><Link href="/icons" className={CTA}>Find your icons<ArrowRight size={16} /></Link></div>
        </Reveal>
      </div>
    </section>
  )
}
