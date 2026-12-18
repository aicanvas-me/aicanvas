'use client'

import { useStage } from './kit'

const TILE = 'flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] border border-sand-200 bg-sand-100 text-sand-700 sm:h-14 sm:w-14 dark:border-sand-800 dark:bg-sand-900/60 dark:text-sand-300'

// Rows drift sideways in turn, transform only, and stop while off screen or under reduced motion.
export function Marquee({ rows }: { rows: { name: string; markup: string }[][] }) {
  const { ref, live, still } = useStage<HTMLDivElement>()
  return (
    <div
      ref={ref}
      aria-label={`Library icons: ${rows.flat().slice(0, 12).map((i) => i.name).join(', ')} and more`}
      role="img"
      className="space-y-2 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
    >
      <style>{`
        @keyframes iconsDrift { from { transform: translateX(0) } to { transform: translateX(-50%) } }
        .icons-drift { animation: iconsDrift 80s linear infinite }
        .icons-drift[data-back] { animation-direction: reverse }
        .icons-drift[data-paused] { animation-play-state: paused }
        @media (prefers-reduced-motion: reduce) { .icons-drift { animation: none } }
      `}</style>
      {rows.map((row, r) => (
        <div key={r} className={`overflow-hidden ${r > 2 ? 'hidden sm:block' : ''}`}>
          <div
            className="icons-drift flex w-max gap-2"
            data-back={r % 2 ? '' : undefined}
            data-paused={!live || still ? '' : undefined}
          >
            {[...row, ...row].map((icon, i) => (
              <span key={i} className={TILE}>
                <svg
                  viewBox="0 0 24 24"
                  width={22}
                  height={22}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.515}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                  dangerouslySetInnerHTML={{ __html: icon.markup }}
                />
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
