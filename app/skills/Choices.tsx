import { STYLES } from './_lib/entries'
import type { IDEAS_TALLYROOM } from './_lib/media'

type Idea = (typeof IDEAS_TALLYROOM)[number]
const MONO = 'font-mono text-[11px] leading-snug'
const DIM = 'text-sand-600 dark:text-sand-400'
const INK = 'text-sand-900 dark:text-sand-50'

// The style sheet as it lands in the chat: four numbered pictures.
export function StyleSheet() {
  return (
    <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
      {STYLES.map((s, i) => (
        <div key={s.name} className="min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- a ready-sized picture from R2 */}
          <img src={s.picture} alt="" loading="lazy" className="aspect-square w-full rounded-inset object-cover" />
          <p className={`mt-1 text-[11px] leading-snug ${INK}`}>
            <span className={`block font-mono sm:mr-1 sm:inline ${DIM}`}>{i + 1}</span>
            {s.name}
          </p>
        </div>
      ))}
    </div>
  )
}

// The two pictures of step 3, with the sentence each one carries.
export function TwoPictures({ ideas }: { ideas: readonly Idea[] }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {ideas.map((p, i) => (
        <div key={p.name} className="min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- a ready-sized picture from R2 */}
          <img src={p.picture} alt="" loading="lazy" className="aspect-video w-full rounded-inset object-cover" />
          <p className={`mt-1.5 ${MONO} ${DIM}`}>
            {i + 1} <span className={INK}>{p.name}.</span> {p.line}
          </p>
        </div>
      ))}
    </div>
  )
}
