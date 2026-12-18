import Link from 'next/link'
import { ArrowRight } from '@/app/_icons/icons/arrow-right'
import { buttonClasses } from '../../../components/buttonClasses'
import { SectionHead } from '../../../components/PageKit'
import { ICON_CATEGORIES, ICON_CATEGORY_COUNTS } from '../../../icons/_lib/categories'
import { icons, readLineIcons } from '../../../icons/_lib/server-data'
import { Marquee } from './Marquee'

const ROWS = 5
const PER_ROW = 24
const CHIP =
  'rounded-chip border border-sand-200 px-2.5 py-1 text-xs font-semibold text-sand-700 transition-colors hover:border-sand-300 hover:text-sand-900 dark:border-sand-800 dark:text-sand-300 dark:hover:border-sand-700 dark:hover:text-sand-50'
// The biggest categories, two rows of seven; the rest are one click away on /icons.
const SHOWN = [...ICON_CATEGORIES].sort((a, b) => ICON_CATEGORY_COUNTS[b[0]] - ICON_CATEGORY_COUNTS[a[0]]).slice(0, 14)

// About 120 icons dealt round-robin across the categories, so every row mixes them.
async function pickRows(): Promise<{ name: string; markup: string }[][]> {
  const markup = await readLineIcons().catch(() => ({}) as Record<string, string>)
  const byCategory = ICON_CATEGORIES.map(([slug]) => icons.filter((i) => i.category === slug && markup[i.name]))
  const picked: { name: string; markup: string }[] = []
  for (let n = 0; picked.length < ROWS * PER_ROW && byCategory.some((c) => c[n]); n++) {
    for (const c of byCategory) if (c[n] && picked.length < ROWS * PER_ROW) picked.push({ name: c[n].name, markup: markup[c[n].name] })
  }
  return Array.from({ length: ROWS }, (_, r) => picked.filter((_, i) => i % ROWS === r))
}

export async function LibraryWall() {
  const rows = await pickRows()
  if (!rows[0].length) return null
  return (
    <section aria-labelledby="icons-library" className="mx-auto mt-20 max-w-6xl sm:mt-32">
      <SectionHead
        id="icons-library"
        eyebrow="In the library"
        title="1,000+ icons come with it."
        sub="Every icon in four styles, with its name, meanings and parts, so your agent finds the right one before it makes anything."
      />
      <div className="mt-10">
        <Marquee rows={rows} />
        <div className="mt-8 space-y-2 px-4 sm:mt-10">
          {[SHOWN.slice(0, 7), SHOWN.slice(7)].map((row, r) => (
            <div key={r} className="flex flex-wrap justify-center gap-2">
              {row.map(([slug, label]) => (
                <Link key={slug} href={`/icons?category=${slug}`} className={CHIP}>
                  {label} <span className="font-normal text-sand-600 dark:text-sand-400">{ICON_CATEGORY_COUNTS[slug]}</span>
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="mt-8 flex justify-center">
          <Link href="/icons" className={buttonClasses({ variant: 'primary', size: 'lg' })}>
            Browse all 1,000+ icons
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  )
}
