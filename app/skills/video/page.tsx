import type { Metadata } from 'next'
import { ArrowRight } from '@/app/_icons/icons/arrow-right'
import { Puzzle } from '@/app/_icons/icons/puzzle'
import { buttonClasses } from '../../components/buttonClasses'
import { FaqRows } from '../../components/FaqRows'
import { CtaBand, PageHero, PageShell, SectionHead } from '../../components/PageKit'
import { StageLight } from '../../components/StageLight'
import { Reveal } from '../../home/Reveal'
import { SITE_URL } from '../../lib/config'
import { buildBreadcrumbJsonLd, pageMetadata } from '../../lib/page-metadata'
import { MONTHLY_PRICE } from '../../lib/offer'
import { faqJsonLd } from '../../lib/faq'
import { CRAFTS, ENTRIES, REEL_LENGTH, SKILLS_FAQ, STYLES } from '../_lib/entries'
import { HERO_FILM, TILE_FILMS } from '../_lib/media'
import { FilmStage } from '../FilmStage'
import { FilmTile } from '../FilmTile'
import { InstallPanel } from '../InstallPanel'
import { Process } from '../Process'
import { Conversation } from '../Conversation'
import { WorkWays } from '../WorkWays'
import { EntryCard, KindPill, WorksWith } from '../EntryCard'
import { PremiumBadge } from '../../components/billing/PremiumBadge'

const PAGE_URL = `${SITE_URL}/skills/video`
const DESCRIPTION =
  'AI Canvas Video is an agent skill for Claude Code and Codex. Your agent writes a motion-graphics video in code and renders an mp4 on your machine, up to 4K at 60 fps.'

export const metadata: Metadata = pageMetadata({
  title: 'AI Canvas Video: Motion Graphics for Claude Code and Codex',
  social: 'AI Canvas Video: your AI agent makes the video',
  description: DESCRIPTION,
  url: PAGE_URL,
  image: { url: HERO_FILM.poster, width: 960, height: 540 },
  imageAlt: 'A frame from the AI Canvas Video showreel, a motion-graphics video rendered from code',
})

const FEATURED = ENTRIES.find((e) => e.featured)!
const OTHERS = ENTRIES.filter((e) => !e.featured)
// With one entry coming, its hook and body head the section instead of a generic line.
const SOLO = OTHERS.length === 1 ? OTHERS[0] : null

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: FEATURED.name,
    alternateName: 'whoosh',
    applicationCategory: 'DeveloperApplication',
    applicationSubCategory: 'AI agent skill',
    operatingSystem: 'macOS, Windows, Linux',
    softwareRequirements: 'Node 20 or newer, ffmpeg',
    description: FEATURED.body,
    url: PAGE_URL,
    image: HERO_FILM.poster,
    offers: {
      '@type': 'Offer',
      price: MONTHLY_PRICE,
      priceCurrency: 'USD',
      description: 'Included with AI Canvas Premium',
      url: `${SITE_URL}/pricing`,
    },
    publisher: { '@type': 'Organization', name: 'AI Canvas', url: SITE_URL },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: 'AI Canvas Video showreel',
    description: 'A motion-graphics video an AI agent wrote in code with AI Canvas Video and rendered to mp4: type, physics, 3D and camera moves.',
    thumbnailUrl: HERO_FILM.poster,
    contentUrl: HERO_FILM.desktop,
    uploadDate: '2026-12-21T09:00:00Z',
    duration: `PT${REEL_LENGTH}S`,
  },
  buildBreadcrumbJsonLd([
    { name: 'AI Canvas', item: SITE_URL },
    { name: 'Skills', item: `${SITE_URL}/skills` },
    { name: FEATURED.name, item: PAGE_URL },
  ]),
]

const SPECS = [
  { n: '3D', label: 'three.js and physics built in' },
  { n: String(TILE_FILMS.length), label: 'example films inside' },
  { n: '4K', label: 'max resolution' },
  { n: '60', label: 'frames per second' },
]

const film = (id: string) => TILE_FILMS.find((f) => f.id === id)!
// One brief, two styles: the pair ships inside the skill.
const PAIR = [
  { film: film('hero-loop'), style: 'Cinematic 3D', title: 'The tally', body: 'A crumpled receipt snaps straight and becomes a tally mark. The camera pulls back to 1,200 of them, one for each restaurant.' },
  { film: film('website-loop'), style: 'Poster', title: 'The endless receipt', body: 'A month of loose paper gets sorted and added up on one long strip. When the total lands, the next month is already falling.' },
]

export default function SkillsPage() {
  // Each 9:16 film stands beside two wide ones, sides alternating; the rest run below.
  const talls = TILE_FILMS.filter((f) => f.tall)
  const wide = TILE_FILMS.filter((f) => !f.tall)
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(SKILLS_FAQ)) }} />
      <style>{`
        @keyframes skillsStage { from { opacity: 0; transform: translateY(24px) scale(.97) } to { opacity: 1; transform: none } }
        .skills-stage { animation: skillsStage .7s cubic-bezier(.22,1,.36,1) .4s both }
        @media (prefers-reduced-motion: reduce) { .skills-stage { animation: none } }
      `}</style>
      <PageShell>
        <PageHero
          pill="Skills & plugins"
          pillIcon={<Puzzle size={12} className="text-accent" aria-hidden />}
          title="You don't need to have an idea."
          accent={<><span className="inline-block">You bring the product.</span> <span className="inline-block">Your agent brings the ideas.</span></>}
          sub="AI Canvas Video is a skill for Claude Code and Codex. Pick a style. Your agent makes two pictures for your product and turns the one you choose into a finished video."
        >
          <a href={`#${FEATURED.slug}-install`} className={buttonClasses({ variant: 'primary', size: 'lg' })}>
            Install the skill
            <ArrowRight size={14} />
          </a>
          <a href="#skills-ways" className={buttonClasses({ variant: 'outline', size: 'lg' })}>
            See how it works
          </a>
        </PageHero>

        {/* Not in a Reveal: a resting transform would pin the fixed copy toast inside the panel. */}
        <section
          id={FEATURED.slug}
          aria-labelledby="video-name"
          className="skills-stage relative mx-auto mt-12 max-w-6xl overflow-hidden rounded-section p-3 sm:mt-16 sm:p-5"
        >
          <StageLight />
          <div className="relative">
            <FilmStage />

            <Reveal y={12} className="mt-8 grid grid-cols-2 gap-y-6 sm:mt-10 sm:grid-cols-4">
              {SPECS.map((s) => (
                <div key={s.n} className="text-center">
                  <p className="text-4xl font-extrabold tracking-tight text-sand-900 sm:text-5xl dark:text-sand-50">{s.n}</p>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-sand-600 dark:text-sand-400">
                    {s.label}
                  </p>
                </div>
              ))}
            </Reveal>

            <div className="mt-10 grid gap-10 px-2 pb-4 sm:mt-14 sm:px-5 sm:pb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-sand-900 dark:text-sand-50">
                  <span aria-hidden className="size-1.5 rounded-full bg-new" />
                  New
                </span>
                <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-3">
                  <h2
                    id="video-name"
                    className="text-5xl font-extrabold tracking-tight text-sand-900 sm:text-7xl dark:text-sand-50"
                  >
                    {FEATURED.name}<span aria-hidden className="text-new">.</span>
                  </h2>
                  {/* Baseline to x-height; below lg the chips wrap under the name, so it is dropped. */}
                  <span aria-hidden className="hidden h-10 w-px bg-sand-200 lg:block dark:bg-sand-800" />
                  <span className="inline-flex flex-wrap items-center gap-2">
                    <KindPill kind={FEATURED.kind} />
                    <PremiumBadge className="py-1 text-xs" />
                  </span>
                </div>
                <p className="mt-2 text-sm text-sand-600 dark:text-sand-400">Formerly whoosh</p>
                <p className="mt-3 text-xl font-bold tracking-tight text-sand-900 sm:text-2xl dark:text-sand-50">
                  {FEATURED.hook}
                </p>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-sand-600 dark:text-sand-400">{FEATURED.body}</p>
                <div className="mt-8">
                  <WorksWith entry={FEATURED} />
                </div>
              </div>
              <div>
                <InstallPanel entry={FEATURED} id={`${FEATURED.slug}-install`} />
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="skills-styles" className="mx-auto mt-20 max-w-6xl sm:mt-32">
          <SectionHead
            id="skills-styles"
            eyebrow="Four styles"
            title="Which style feels right?"
            sub="It is the first thing your agent asks, with four pictures. Answer with a number. The style sets the look, and the idea is always new."
          />
          <ol className="mt-10 grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {STYLES.map((s, i) => (
              <li key={s.name}>
                <Reveal delay={i * 0.08}>
                  <FilmTile src={s.film.src} poster={s.film.poster} label={s.name} chip={String(i + 1)} request={s.request} className="aspect-square" />
                  <h3 className="mt-4 text-lg font-bold text-sand-900 dark:text-sand-50">
                    {s.name}
                  </h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-sand-600 dark:text-sand-400">{s.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-center text-[15px] text-sand-600 dark:text-sand-400">
            Or say &quot;surprise me&quot;. Your own look works too: describe it, or hand over a video you like.
          </p>
        </section>

        <section aria-labelledby="skills-pair" className="mx-auto mt-20 max-w-6xl sm:mt-32">
          <SectionHead
            id="skills-pair"
            eyebrow="Same request, two styles"
            title="One product. Two very different films."
            sub="We asked for a video for the top of a website. The product is Tallyroom, a receipts app for restaurants that we made up."
          />
          <div className="mt-10 grid gap-x-4 gap-y-8 md:grid-cols-2">
            {PAIR.map((p, i) => (
              <Reveal key={p.film.id} delay={i * 0.08}>
                <FilmTile src={p.film.src} poster={p.film.poster} label={p.style} className="aspect-video" />
                <h3 className="mt-4 text-lg font-bold text-sand-900 dark:text-sand-50">{p.title}</h3>
                <p className="mt-1.5 max-w-lg text-[15px] leading-relaxed text-sand-600 dark:text-sand-400">{p.body}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <section aria-labelledby="skills-ways" className="mx-auto mt-20 max-w-6xl sm:mt-32">
          <SectionHead
            id="skills-ways"
            eyebrow="How to start"
            title="Start from whatever you have"
            sub="Copy a request, change the words, paste it to your agent."
          />
          <WorkWays />
        </section>

        <section aria-labelledby="skills-films" className="mx-auto mt-20 max-w-6xl sm:mt-32">
          <SectionHead
            id="skills-films"
            eyebrow="Made with the skill"
            title="See one you love? Use its style."
            sub={`An AI agent wrote every film here in code, and all ${TILE_FILMS.length} ship inside the skill with their code and their plan. Press Use this style on one to start from it.`}
          />
          {talls.map((tall, t) => (
            <div
              key={tall.id}
              className={`${t ? 'mt-4' : 'mt-10'} grid gap-4 ${t % 2 ? 'lg:grid-cols-[1fr_1.58fr]' : 'lg:grid-cols-[1.58fr_1fr]'}`}
            >
              <div className={`grid gap-4 ${t % 2 ? 'lg:order-2' : ''}`}>
                {wide.slice(t * 2, t * 2 + 2).map((f, i) => (
                  <Reveal key={f.id} delay={i * 0.08}>
                    <FilmTile src={f.src} poster={f.poster} label={f.label} request={f.request} className="aspect-video" />
                  </Reveal>
                ))}
              </div>
              <Reveal delay={0.16} className="mx-auto w-full max-w-xs lg:max-w-none">
                <FilmTile
                  src={tall.src}
                  poster={tall.poster}
                  label={tall.label}
                  request={tall.request}
                  className="aspect-[9/16] lg:aspect-auto lg:h-full"
                />
              </Reveal>
            </div>
          ))}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {wide.slice(talls.length * 2).map((f, i, all) => (
              <Reveal key={f.id} delay={(i % 2) * 0.08} className={i === all.length - 1 && all.length % 2 ? 'sm:col-span-2' : undefined}>
                <FilmTile src={f.src} poster={f.poster} label={f.label} request={f.request} className="aspect-video" />
              </Reveal>
            ))}
          </div>
        </section>

        <section aria-labelledby="skills-process" className="mx-auto mt-20 max-w-6xl sm:mt-32">
          <SectionHead
            id="skills-process"
            eyebrow="The process"
            title="Pick a style, pick a picture, get a draft"
            sub="Six steps, in the same order every time. You make three easy choices: the style, the picture, and whether the draft is good."
          />
          <Process />
        </section>

        <section aria-labelledby="skills-conversation" className="mx-auto mt-20 max-w-6xl sm:mt-32">
          <SectionHead
            id="skills-conversation"
            eyebrow="An example"
            title="From one sentence to a finished video"
            sub="One line about a made-up app. The two pictures and the film are from a real run: the film is SaaS launch, on this page."
          />
          <Conversation />
        </section>

        <section aria-labelledby="skills-craft" className="mx-auto mt-20 max-w-6xl sm:mt-32">
          <SectionHead
            id="skills-craft"
            eyebrow="Inside the skill"
            title="Your agent learns the craft"
            sub="A workshop of ready-made moves, plus how to find an idea and how to direct it. Your agent opens the ones a video needs, changes them and writes the scenes itself."
          />
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {CRAFTS.filter((c) => c.clip).map((c, i) => (
              <Reveal key={c.title} delay={(i % 2) * 0.08} className="h-full">
                <article className="flex h-full flex-col overflow-hidden rounded-card border border-sand-200 bg-sand-100 dark:border-sand-800 dark:bg-sand-900">
                  <FilmTile
                    src={HERO_FILM.mobile}
                    label={c.title}
                    chip="From the showreel"
                    clip={c.clip}
                    framed={false}
                    className="aspect-video"
                  />
                  <div className="p-5 sm:p-6">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-lg font-bold text-sand-900 dark:text-sand-50">{c.title}</h3>
                      <span className="shrink-0 font-mono text-[11px] tracking-wide text-sand-600 dark:text-sand-400">{c.count}</span>
                    </div>
                    <p className="mt-2 text-[15px] leading-relaxed text-sand-600 dark:text-sand-400">{c.body}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CRAFTS.filter((c) => !c.clip).map((c, i) => (
              <Reveal key={c.title} delay={(i % 4) * 0.06} className="h-full">
                <article className="h-full rounded-card border border-sand-200 bg-sand-100 p-5 dark:border-sand-800 dark:bg-sand-900">
                  <span className="font-mono text-[11px] tracking-wide text-sand-600 dark:text-sand-400">{c.count}</span>
                  <h3 className="mt-2 text-base font-bold text-sand-900 dark:text-sand-50">{c.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-sand-600 dark:text-sand-400">{c.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <CtaBand eyebrow="Ready when you are" title="Your next video is one sentence away.">
          <a href={`#${FEATURED.slug}-install`} className={buttonClasses({ variant: 'primary', size: 'lg' })}>
            Install the skill
            <ArrowRight size={14} />
          </a>
        </CtaBand>

        <section id="next" aria-labelledby="skills-next" className="mx-auto mt-20 max-w-6xl scroll-mt-24 sm:mt-32">
          <SectionHead
            id="skills-next"
            eyebrow="Coming next"
            title={SOLO ? SOLO.hook : 'More on the way'}
            sub={SOLO ? SOLO.body : 'Skills and plugins land here as they are released.'}
          />
          <div
            className={`mt-10 grid gap-4 ${
              OTHERS.length >= 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : OTHERS.length === 2 ? 'md:grid-cols-2' : 'mx-auto max-w-5xl'
            }`}
          >
            {OTHERS.map((e, i) => (
              <Reveal key={e.slug} delay={(i % 3) * 0.08} className="h-full">
                <EntryCard entry={e} intro={!SOLO} />
              </Reveal>
            ))}
          </div>
        </section>

        <section aria-labelledby="skills-faq" className="mx-auto mt-20 max-w-4xl sm:mt-32">
          <SectionHead id="skills-faq" eyebrow="Questions" title="AI Canvas Video, explained" />
          <div className="mt-8">
            <FaqRows items={SKILLS_FAQ} idPrefix="skills-faq-row" />
          </div>
        </section>

      </PageShell>
    </>
  )
}
