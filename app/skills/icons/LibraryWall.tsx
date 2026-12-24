import Link from '@/app/components/SiteLink'
import { ArrowRight } from '@/app/_icons/icons/arrow-right'
import { buttonClasses } from '../../components/buttonClasses'
import { SectionHead } from '../../components/PageKit'
import { Reveal } from '../../home/Reveal'
import { ICON_CATEGORIES, ICON_CATEGORY_COUNTS } from '../../icons/_lib/categories'
import { icons, readLineIcons } from '../../icons/_lib/server-data'
import { Marquee } from './Marquee'

type Picked = { name: string; markup: string }

const ROWS = 5
const PER_ROW = 24
const CHIP =
  'inline-flex items-center gap-2 rounded-chip border border-sand-200 py-1.5 pl-2 pr-3 text-sm font-semibold text-sand-700 transition-colors hover:border-sand-300 hover:text-sand-900 dark:border-sand-800 dark:text-sand-300 dark:hover:border-sand-700 dark:hover:text-sand-50'
// The biggest categories, two rows of seven; the rest are one click away on /icons.
const SHOWN = [...ICON_CATEGORIES].sort((a, b) => ICON_CATEGORY_COUNTS[b[0]] - ICON_CATEGORY_COUNTS[a[0]]).slice(0, 14)

async function byCategory(): Promise<Picked[][]> {
  const markup = await readLineIcons().catch(() => ({}) as Record<string, string>)
  return ICON_CATEGORIES.map(([slug]) =>
    icons.filter((i) => i.category === slug && markup[i.name]).map((i) => ({ name: i.name, markup: markup[i.name] })),
  )
}

function Glyph({ markup, size }: { markup: string; size: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.515}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  )
}

// About 120 icons dealt round-robin across the categories, so every row mixes them.
function wall(cats: Picked[][]): Picked[][] {
  const picked: Picked[] = []
  for (let n = 0; picked.length < ROWS * PER_ROW && cats.some((c) => c[n]); n++) {
    for (const c of cats) if (c[n] && picked.length < ROWS * PER_ROW) picked.push(c[n])
  }
  return Array.from({ length: ROWS }, (_, r) => picked.filter((_, i) => i % ROWS === r))
}

export async function LibraryWall() {
  const cats = await byCategory()
  const sample = Object.fromEntries(ICON_CATEGORIES.map(([slug], i) => [slug, cats[i][0]]))
  return (
    <section aria-labelledby="icons-library" className="mx-auto mt-20 max-w-6xl sm:mt-32">
      <SectionHead
        id="icons-library"
        eyebrow="In the library"
        title="1,000+ icons come with it."
        sub="Every icon in four styles, with its name, meanings and parts, so your agent finds the right one before it makes anything."
      />
      <Reveal y={16} className="mt-10">
        <Marquee rows={wall(cats)} />
      </Reveal>
      <Reveal delay={0.1} className="mt-8 space-y-2 px-4 sm:mt-10">
        {[SHOWN.slice(0, 7), SHOWN.slice(7)].map((row, r) => (
          <div key={r} className="flex flex-wrap justify-center gap-2">
            {row.map(([slug, label]) => (
              <Link key={slug} href={`/icons?category=${slug}`} className={CHIP}>
                {sample[slug] && <Glyph markup={sample[slug].markup} size={16} />}
                {label} <span className="font-normal text-sand-600 dark:text-sand-400">{ICON_CATEGORY_COUNTS[slug]}</span>
              </Link>
            ))}
          </div>
        ))}
      </Reveal>
      <Reveal delay={0.2} className="mt-8 flex justify-center">
        <Link href="/icons" className={buttonClasses({ variant: 'primary', size: 'lg' })}>
          Browse all 1,000+ icons
          <ArrowRight size={14} />
        </Link>
      </Reveal>
    </section>
  )
}
