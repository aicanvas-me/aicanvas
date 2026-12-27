import type { ReactNode } from 'react'
import Link from '@/app/components/SiteLink'
import type { SectionProps } from '../section-types'
import { Reveal } from '../Reveal'
import { StageLight } from '@/app/components/StageLight'
import { PremiumBadge } from '@/app/components/billing/PremiumBadge'
import { buttonClasses } from '@/app/components/buttonClasses'
import { ArrowRight } from '@/app/_icons/icons/arrow-right'
import { ICONS, VIDEO } from '@/app/skills/_lib/entries'
import { TILE_FILMS } from '@/app/skills/_lib/media'
import { ICON_CATEGORIES } from '@/app/icons/_lib/categories'
import { HAS_3D, PAID_STYLES, STYLE_COUNT } from '@/app/icons/_lib/icon-utils'
import { Explore3DLink, Icons3DStage } from './Icons3DStage'
import { StyleReel, type ReelFilm } from './StyleReel'

const EYEBROW = 'text-xs font-semibold uppercase tracking-wider text-sand-600 dark:text-sand-400'
const H2 = 'text-balance text-3xl font-bold tracking-tight text-sand-900 sm:text-5xl dark:text-sand-50'
const SUB = 'text-base leading-relaxed text-sand-600 dark:text-sand-400'
const CTA = `${buttonClasses({ variant: 'primary', size: 'lg' })} motion-reduce:transition-none motion-reduce:active:scale-100`

// One film for each of the skill's five styles. The posters and the 540p files are the skill page's own.
const film = (id: string, name: string, line: string, from: number, to: number, slice: number): ReelFilm => {
  const { src, poster } = TILE_FILMS.find((tile) => tile.id === id)!
  return { name, line, src: src.split('#')[0], poster, from, to, slice }
}
const REEL = [
  film('launch-film', 'Character', 'A 3D character built from scratch.', 10, 20, 0.35),
  film('brand-film', 'Cinematic 3D', 'Real objects, real materials, real light.', 4.5, 11.8, 0.46),
  film('showreel', 'Kinetic', 'Big words, bold colour, cut to a beat.', 2.6, 9.6, 0.5),
  film('product-loop', 'Studio', 'Your app up close, like a product shoot.', 2, 9, 0.88),
  film('saas-launch', 'Poster', 'A beautiful print that comes alive.', 6.8, 13.2, 0.36),
]

function NewMark() {
  return <span className="inline-flex items-center gap-1.5 text-xs font-semibold normal-case tracking-normal text-sand-900 dark:text-sand-50"><span aria-hidden className="size-1.5 rounded-full bg-new" />New</span>
}

function Point({ dot, title, children }: { dot: string; title: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 text-sand-700 dark:text-sand-300">
      <span aria-hidden className={`mt-1.5 size-1.5 shrink-0 rounded-full ${dot}`} />
      <div>
        <p className="flex flex-wrap items-center gap-2 font-semibold text-sand-900 dark:text-sand-50">{title}</p>
        <p>{children}</p>
      </div>
    </div>
  )
}

export function VideoSkillSection() {
  return (
    <section id="home-video-section" aria-labelledby="home-video" className="mx-auto mt-20 max-w-6xl scroll-mt-24 sm:mt-32">
      <Reveal className="grid items-end gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
        <div>
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span className="text-2xl font-bold tracking-tight text-sand-900 dark:text-sand-50">{VIDEO.name}<span aria-hidden className="text-new">.</span></span>
            <span aria-hidden className="h-4 w-px bg-sand-200 dark:bg-sand-800" />
            <NewMark />
            <PremiumBadge />
          </div>
          <p className={EYEBROW}>The video skill for Claude Code and Codex</p>
          <h2 id="home-video" className={`mt-3 ${H2}`}>No idea for a video? Your agent brings two.</h2>
        </div>
        <div>
          <p className={SUB}>Say what the video is for and pick a style. Your agent makes two pictures, you choose one, and it builds the film in code, up to 4K at 60 fps.</p>
          <div className="mt-6"><Link href={VIDEO.path!} aria-label={`Discover the skill: ${VIDEO.name}`} className={CTA}>Discover the skill<ArrowRight size={16} /></Link></div>
        </div>
      </Reveal>
      <Reveal delay={0.08} y={16} className="mt-10">
        <StyleReel films={REEL}>
          <p className="text-sm text-sand-600 dark:text-sand-400">Five styles to start from. Every film here was made with the skill.</p>
        </StyleReel>
      </Reveal>
      <Reveal className="mt-8 flex justify-center">
        <Link href={ICONS.path!} className="group inline-flex min-h-11 items-center justify-center gap-x-2 rounded-control text-center text-sm text-sand-600 transition-colors hover:text-sand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 dark:text-sand-400 dark:hover:text-sand-50">
          <span>Also in Premium: <strong className="font-semibold text-sand-900 dark:text-sand-50">{ICONS.name}</strong>, your agent finds or draws the icons</span>
          <ArrowRight size={14} className="shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </Link>
      </Reveal>
    </section>
  )
}

export function IconsSection({ iconCount, showIcons }: SectionProps) {
  const count = iconCount > 0 ? `${iconCount.toLocaleString('en-US')} icons` : 'A complete icon family'
  return (
    <section id="home-icons-section" aria-labelledby="home-icons" className="mx-auto mt-20 max-w-6xl scroll-mt-24 sm:mt-32">
      <Reveal y={16}>
        <div className="relative overflow-hidden rounded-section bg-sand-100 dark:bg-sand-900">
          <StageLight />
          <div className={`relative grid items-center gap-10 px-5 py-10 sm:p-12 lg:gap-14 ${showIcons.length ? 'lg:grid-cols-[0.8fr_1fr]' : ''}`}>
            <div>
              <div className="flex flex-wrap items-center gap-3"><p className={EYEBROW}>The AI Canvas icon set</p>{HAS_3D && <NewMark />}</div>
              <h2 id="home-icons" className={`mt-3 ${H2}`}>{count}.<br />{HAS_3D ? 'Now in 3D.' : 'Entirely your style.'}</h2>
              <p className={`mt-5 ${SUB}`}>
                {HAS_3D
                  ? 'They catch the light, turn to your cursor and draw themselves, live in your React app, with no image or video to load. Six gradients, or any colour you like.'
                  : `${ICON_CATEGORIES.length} categories. One precise 24 px grid. Any size, weight and colour.`}
              </p>
              <div className="mt-6 space-y-4 text-sm">
                <Point dot="bg-free" title="Start with Line. It’s free.">Every icon, five weights, any size and colour.</Point>
                <Point dot="bg-premium" title={<>Go further with {STYLE_COUNT} styles.<PremiumBadge /></>}>Line, {PAID_STYLES}.</Point>
              </div>
              <div className="mt-7"><Explore3DLink className={CTA} /></div>
            </div>
            {showIcons.length > 0 && <div className="mx-auto w-full min-w-0 max-w-[600px]"><Icons3DStage icons={showIcons} /></div>}
          </div>
        </div>
      </Reveal>
    </section>
  )
}
