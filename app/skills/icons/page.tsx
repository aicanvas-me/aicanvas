import type { Metadata } from 'next'
import { ArrowRight } from '@/app/_icons/icons/arrow-right'
import { Puzzle } from '@/app/_icons/icons/puzzle'
import { buttonClasses } from '../../components/buttonClasses'
import { FaqRows, type FaqRow } from '../../components/FaqRows'
import { CtaBand, PageHero, PageShell, SectionHead } from '../../components/PageKit'
import { StageLight } from '../../components/StageLight'
import { Reveal } from '../../home/Reveal'
import { SITE_URL } from '../../lib/config'
import { buildBreadcrumbJsonLd, pageMetadata } from '../../lib/page-metadata'
import { MONTHLY_PRICE } from '../../lib/offer'
import { faqJsonLd } from '../../lib/faq'
import { ICONS } from '../_lib/entries'
import { FilmStage, type StageFilm } from '../FilmStage'
import { ICONS_FILM } from '../_lib/media'
import { InstallPanel } from '../InstallPanel'
import { KindPill, WorksWith } from '../EntryCard'
import { PremiumBadge } from '../../components/billing/PremiumBadge'

const PAGE_URL = `${SITE_URL}${ICONS.path}`
const INSTALL = `${ICONS.slug}-install`
const DESCRIPTION =
  'AI Canvas Icons is an agent skill for Claude Code and Codex. Your agent finds icons in our library of 1,009, builds or draws the missing ones in the same style, and adds only the ones you pick, as React or SVG.'

export const metadata: Metadata = pageMetadata({
  title: 'AI Canvas Icons: an Icon Skill for Claude Code and Codex',
  social: 'AI Canvas Icons: your agent adds icons that belong',
  description: DESCRIPTION,
  url: PAGE_URL,
})

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: ICONS.name,
    applicationCategory: 'DeveloperApplication',
    applicationSubCategory: 'AI agent skill',
    operatingSystem: 'macOS',
    softwareRequirements: 'Node 20.3 or newer',
    description: ICONS.body,
    url: PAGE_URL,
    offers: {
      '@type': 'Offer',
      price: MONTHLY_PRICE,
      priceCurrency: 'USD',
      description: 'Included with AI Canvas Premium',
      url: `${SITE_URL}/pricing`,
    },
    publisher: { '@type': 'Organization', name: 'AI Canvas', url: SITE_URL },
  },
  buildBreadcrumbJsonLd([
    { name: 'AI Canvas', item: SITE_URL },
    { name: 'Skills', item: `${SITE_URL}/skills` },
    { name: ICONS.name, item: PAGE_URL },
  ]),
]

const FILM: StageFilm = {
  ...ICONS_FILM,
  title: 'the AI Canvas Icons film',
  alt: 'AI Canvas Icons film: the skill searches the library, builds a missing icon from a file and a clock, and the wall changes through four styles',
  chapters: [
    { label: 'Search', at: 0 },
    { label: 'Build', at: 4.8 },
    { label: 'Four styles', at: 10.2 },
    { label: 'Install', at: 14.6 },
  ],
  length: 20,
  sound: false,
}

const SPECS = [
  { n: '1,009', label: 'icons in the library' },
  { n: '4', label: 'styles for each' },
  { n: '2', label: 'options per new icon' },
  { n: '16', label: 'px, checked before you see it' },
]

// What the skill folder holds (SKILL.md, references/, library/).
const INSIDE = [
  { title: 'The library', count: '1,009 icons', body: 'Every icon in line, duotone, solid and solid duotone, with its name, its meanings and the parts it is made of.' },
  { title: 'The parts', count: 'Our kit', body: 'The file sheets, folders, clocks, locks and marks our icons are built from, and the helpers that size and cut them.' },
  { title: 'Proven builds', count: '4 recipes', body: 'A mark on a folder, inside a folder, on a file or beside a person, each one rebuilding a library icon exactly. A mark that would not stay clear at 16 px is drawn instead.' },
  { title: 'Our style', count: 'The rules', body: 'Line, corners, proportion and what keeps an icon readable at 16 px, written down for your agent.' },
  { title: 'React or SVG', count: 'Export', body: 'React components that mix with the icons you install from aicanvas.me, or plain SVG files.' },
  { title: 'Your project record', count: 'One file', body: 'What each icon means in your app, so a new state never repeats an old picture.' },
]

const FAQ: FaqRow[] = [
  {
    q: 'What is an agent skill?',
    a: 'A skill is a folder with a SKILL.md file that teaches an AI agent how to do one job. AI Canvas Icons follows the open Agent Skills format, so Claude Code, Codex and other agents that read SKILL.md can load it. The install command sets it up for Claude Code and Codex.',
  },
  {
    q: 'Who can install AI Canvas Icons?',
    a: 'It comes with AI Canvas Premium and Lifetime, at no extra price. Sign in, copy the install command with your token in it, and run it in any terminal or paste it to your agent.',
    links: [{ label: 'Premium', href: '/pricing' }],
  },
  {
    q: 'Does it need the internet?',
    a: 'Finding icons and adding them to your project work offline. The first time you ask for a new icon, your agent installs three drawing packages and what they need into a per-user cache, once. When the network is allowed, it also looks at how open-source icon sets draw a concept, to find the picture people expect.',
  },
  {
    q: 'Does it copy other icon sets?',
    a: 'No. It may look at open-source sets to learn the common picture of a concept. Their drawings are never copied, traced or kept. Every new icon is built from our parts, in our style.',
  },
  {
    q: 'Will it change files in my project?',
    a: 'Nothing goes into your project before you pick. The drawing happens in a temporary folder. When it adds icons, it shows the plan first and never overwrites an icon file you changed.',
  },
  {
    q: 'Can I use the icons commercially?',
    a: 'Yes. A new icon you make with the skill is yours to use, publish and sell, for yourself or for clients, and it stays yours after your subscription ends. Icons from our library are licensed as on aicanvas.me: Line is free, the other three styles come with Premium, and you may ship all of them in your products but not resell them as a set. The skill itself may not be shared or resold.',
    links: [{ label: 'Premium License, Section 12', href: '/premium-license' }],
  },
  {
    q: 'How do I update it?',
    a: 'Run the install command again. It updates the skill in place.',
  },
  {
    q: 'What happens if I cancel Premium?',
    a: 'The version you installed keeps working, and every icon you made stays yours. You stop receiving updates and new skills.',
    links: [{ label: 'Premium License', href: '/premium-license' }],
  },
]

export default function IconsSkillPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQ)) }} />
      <style>{`
        @keyframes skillsStage { from { opacity: 0; transform: translateY(24px) scale(.97) } to { opacity: 1; transform: none } }
        .skills-stage { animation: skillsStage .7s cubic-bezier(.22,1,.36,1) .4s both }
        @media (prefers-reduced-motion: reduce) { .skills-stage { animation: none } }
      `}</style>
      <PageShell>
        <PageHero
          pill="Skills & plugins"
          pillIcon={<Puzzle size={12} className="text-accent" aria-hidden />}
          title="Every icon your app needs."
          accent="Found, built or drawn to match."
          sub="AI Canvas Icons gives your agent our whole icon library and the parts it is made from. Ask for the icons a feature needs: it finds the ones we have, makes the missing ones in our style, and adds only the ones you pick."
        >
          <a href={`#${INSTALL}`} className={buttonClasses({ variant: 'primary', size: 'lg' })}>
            Install AI Canvas Icons
            <ArrowRight size={14} />
          </a>
          <a href="#how" className={buttonClasses({ variant: 'outline', size: 'lg' })}>
            See how it works
          </a>
        </PageHero>

        {/* Not in a Reveal: a resting transform would pin the fixed copy toast inside the panel. */}
        <section
          id={ICONS.slug}
          aria-labelledby="icons-name"
          className="skills-stage relative mx-auto mt-12 max-w-6xl overflow-hidden rounded-section p-3 sm:mt-16 sm:p-5"
        >
          <StageLight />
          <div className="relative">
            <FilmStage film={FILM} />

            <Reveal y={12} className="mt-8 grid grid-cols-2 gap-y-6 sm:mt-10 sm:grid-cols-4">
              {SPECS.map((s) => (
                <div key={s.label} className="text-center">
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
                    id="icons-name"
                    className="text-5xl font-extrabold tracking-tight text-sand-900 sm:text-7xl dark:text-sand-50"
                  >
                    {ICONS.name}<span aria-hidden className="text-new">.</span>
                  </h2>
                  {/* Baseline to x-height; below lg the chips wrap under the name, so it is dropped. */}
                  <span aria-hidden className="hidden h-10 w-px bg-sand-200 lg:block dark:bg-sand-800" />
                  <span className="inline-flex flex-wrap items-center gap-2">
                    <KindPill kind={ICONS.kind} />
                    <PremiumBadge className="py-1 text-xs" />
                  </span>
                </div>
                <p className="mt-3 text-xl font-bold tracking-tight text-sand-900 sm:text-2xl dark:text-sand-50">
                  {ICONS.hook}
                </p>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-sand-600 dark:text-sand-400">{ICONS.body}</p>
                <div className="mt-8">
                  <WorksWith entry={ICONS} />
                </div>
              </div>
              <div>
                <InstallPanel entry={ICONS} id={INSTALL} />
              </div>
            </div>
          </div>
        </section>

        <section id="how" aria-labelledby="icons-how" className="mx-auto mt-20 max-w-6xl scroll-mt-24 sm:mt-32">
          <SectionHead
            id="icons-how"
            eyebrow="How it works"
            title="Find first, make only what is missing"
            sub="The same order on every request. Your agent asks for nothing it can find, and nothing new reaches your project before you choose it."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ICONS.points.map((p, i) => (
              <Reveal key={p.title} delay={(i % 3) * 0.06} className="h-full">
                <article className="h-full rounded-card border border-sand-200 bg-sand-100 p-5 dark:border-sand-800 dark:bg-sand-900">
                  <span className="font-mono text-[11px] tracking-wide text-sand-600 dark:text-sand-400">
                    Step {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-sand-900 dark:text-sand-50">{p.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-sand-600 dark:text-sand-400">{p.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section aria-labelledby="icons-inside" className="mx-auto mt-20 max-w-6xl sm:mt-32">
          <SectionHead
            id="icons-inside"
            eyebrow="Inside the skill"
            title="Your agent gets the whole set, and how it was made"
            sub="Not a folder of SVGs. The icons, the parts they are built from and the rules they follow, so a new icon sits beside ours as if it was always there."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {INSIDE.map((c, i) => (
              <Reveal key={c.title} delay={(i % 3) * 0.06} className="h-full">
                <article className="h-full rounded-card border border-sand-200 bg-sand-100 p-5 dark:border-sand-800 dark:bg-sand-900">
                  <span className="font-mono text-[11px] tracking-wide text-sand-600 dark:text-sand-400">{c.count}</span>
                  <h3 className="mt-2 text-base font-bold text-sand-900 dark:text-sand-50">{c.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-sand-600 dark:text-sand-400">{c.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <CtaBand eyebrow="Ready when you are" title="Your next icon is one sentence away.">
          <a href={`#${INSTALL}`} className={buttonClasses({ variant: 'primary', size: 'lg' })}>
            Install AI Canvas Icons
            <ArrowRight size={14} />
          </a>
        </CtaBand>

        <section aria-labelledby="icons-faq" className="mx-auto mt-20 max-w-4xl sm:mt-32">
          <SectionHead id="icons-faq" eyebrow="Questions" title="AI Canvas Icons, explained" />
          <div className="mt-8">
            <FaqRows items={FAQ} idPrefix="icons-faq-row" />
          </div>
        </section>
      </PageShell>
    </>
  )
}
