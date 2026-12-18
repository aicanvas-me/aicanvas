'use client'

import { animate, motion } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check } from '@/app/_icons/icons/check'
import { Lightbulb } from '@/app/_icons/icons/lightbulb'
import { SectionHead } from '../../../components/PageKit'
import { buttonClasses } from '../../../components/buttonClasses'
import { DIM, EASE, INK, Lit, MONO, gridBackground, useStage } from './kit'

const SPECS = [
  '24 × 24 grid, every point on it',
  'One 1.5 line with round ends',
  'Smooth corners, never sharp',
  'Library parts imported, never redrawn',
  'Checked at 16 px, light and dark',
]

// The design area (2 to 22) and the key shapes, in grid units, under the drawing.
function Guides() {
  return (
    <svg viewBox="0 0 24 24" className="absolute inset-0 h-full w-full" fill="none" aria-hidden>
      <rect x="2" y="2" width="20" height="20" rx="0.5" stroke="currentColor" strokeOpacity="0.28" strokeWidth="0.06" strokeDasharray="0.3 0.3" />
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.16" strokeWidth="0.06" />
      <rect x="4" y="4" width="16" height="16" rx="1" stroke="currentColor" strokeOpacity="0.16" strokeWidth="0.06" />
    </svg>
  )
}

function Pane({ dark, children }: { dark?: boolean; children: ReactNode }) {
  return (
    <div
      className={`flex items-end gap-4 rounded-[12px] px-4 py-3 ${
        dark ? 'bg-sand-950 text-sand-50 ring-1 ring-sand-800' : 'bg-sand-50 text-sand-900 ring-1 ring-sand-200'
      }`}
    >
      {children}
    </div>
  )
}

export function GridDraw() {
  const { ref, seen, still } = useStage<HTMLDivElement>()
  const icon = useRef<SVGSVGElement>(null)
  const [run, setRun] = useState(0)
  const [done, setDone] = useState(false)

  // Each stroke draws itself in turn. stroke-dashoffset is a paint property, which is fine
  // for one small SVG that plays once.
  useEffect(() => {
    const svg = icon.current
    if (!svg || !seen) return
    const parts = Array.from(svg.querySelectorAll<SVGGeometryElement>('path, circle'))
    if (still) return
    parts.forEach((p) => {
      p.setAttribute('pathLength', '1')
      p.style.strokeDasharray = '1'
      p.style.strokeDashoffset = '1'
    })
    const runs = parts.map((p, i) =>
      animate(1, 0, {
        duration: 0.7,
        delay: 0.45 + i * 0.45,
        ease: [0.65, 0, 0.35, 1],
        onUpdate: (v) => (p.style.strokeDashoffset = String(v)),
      }),
    )
    const end = setTimeout(() => setDone(true), (0.45 + parts.length * 0.45 + 0.4) * 1000)
    return () => {
      runs.forEach((r) => r.stop())
      clearTimeout(end)
    }
  }, [seen, still, run])
  const shown = still || done

  return (
    <section aria-labelledby="icons-draw" className="mx-auto mt-20 max-w-6xl sm:mt-32">
      <SectionHead
        id="icons-draw"
        eyebrow="Drawn from scratch"
        title="No picture in the library? Your agent draws one."
        sub="It draws on the same 24-unit grid as every library icon, with the same line and corners, and imports any part the library already has. Then it looks at the result at 16 px, fixes what it sees, and gives you two options."
      />
      <Lit className="mt-10 p-5 sm:p-10">
        <div ref={ref} className="grid items-center gap-10 lg:grid-cols-[auto_1fr] lg:gap-16">
          <div className="mx-auto flex flex-col items-center">
            <motion.div
              className={`relative h-[288px] w-[288px] rounded-[14px] border border-sand-200 bg-sand-50 dark:border-sand-800 dark:bg-sand-950 ${INK}`}
              style={gridBackground(12)}
              initial={still ? false : { opacity: 0 }}
              animate={seen || still ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <Guides />
              <Lightbulb ref={icon} size="100%" className="absolute inset-0" />
            </motion.div>
            <p className={`mt-3 ${MONO} ${DIM}`}>Shown with the library&apos;s lightbulb</p>
          </div>

          <div>
            <ul className="space-y-3">
              {SPECS.map((s) => (
                <li key={s} className={`flex items-center gap-3 text-[15px] ${INK}`}>
                  <Check size={16} className="shrink-0 text-success" />
                  {s}
                </li>
              ))}
            </ul>
            <motion.div
              className="mt-8 flex flex-wrap gap-2"
              initial={still ? false : { opacity: 0, y: 8 }}
              animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: 0.45, ease: EASE }}
              aria-hidden={!shown}
            >
              {[false, true].map((dark) => (
                <Pane key={String(dark)} dark={dark}>
                  {[16, 24, 48].map((px) => (
                    <span key={px} className="flex flex-col items-center gap-1.5">
                      <span className="flex h-12 items-end">
                        <Lightbulb size={px} />
                      </span>
                      <span className="font-mono text-[11px] opacity-60">{px}</span>
                    </span>
                  ))}
                </Pane>
              ))}
            </motion.div>
            {!still && (
              <button
                type="button"
                onClick={() => {
                  setDone(false)
                  setRun((n) => n + 1)
                }}
                disabled={!done}
                className={`mt-6 ${buttonClasses({ variant: 'outline', size: 'sm' })}`}
              >
                Draw again
              </button>
            )}
          </div>
        </div>
      </Lit>
    </section>
  )
}
