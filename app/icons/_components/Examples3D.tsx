'use client'

import type { ReactNode } from 'react'
import { Check } from '@/app/_icons/icons/check'
import { Copy } from '@/app/_icons/icons/copy'
import { StageLight } from '@/app/components/StageLight'
import { useCopied } from '@/app/components/useCopied'
import { DARK_PREVIEW_COLOUR, iconJsxLine } from '../_lib/constants'
import type { Gradient, Motion3D } from '../_lib/gradients'
import type { IconWeight } from '../_lib/icon-utils'
import { paint3D, useShortSide, type Icon3DView } from './Stage3D'

type Drawing = { name: string; markup: string }

// What the feature card says is true of every 3D icon, so it reads right beside any of them.
const FEATURES = [
  { title: 'Sharp at any size', text: 'Drawn live at your screen’s own resolution.' },
  { title: 'Follows the cursor', text: 'It tilts towards you, and so does the light.' },
  { title: 'Takes your colours', text: 'Six gradients, or any four colours of yours.' },
]

function CopyLine({ code, label }: { code: string; label: string }) {
  const { copied, copy } = useCopied(code)
  return (
    <button
      type="button"
      onClick={() => void copy()}
      aria-label={`Copy the ${label} code`}
      title="Copy"
      className="group inline-flex h-8 min-w-0 max-w-full items-center gap-2 rounded-full border border-sand-300 bg-sand-50 pl-3.5 pr-3 font-mono text-[11px] text-sand-700 transition-colors hover:border-sand-400 hover:text-sand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 dark:border-sand-700 dark:bg-sand-950 dark:text-sand-300 dark:hover:border-sand-600 dark:hover:text-sand-50"
    >
      <span className="min-w-0 truncate">{code}</span>
      {copied ? <Check aria-hidden className="size-3.5 shrink-0 text-success" /> : <Copy aria-hidden className="size-3.5 shrink-0" />}
      <span aria-live="polite" className="sr-only">{copied ? 'Copied' : ''}</span>
    </button>
  )
}

function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <article className={`relative isolate overflow-hidden rounded-section bg-sand-100 dark:bg-sand-900 ${className}`}>
      <StageLight />
      {children}
    </article>
  )
}

/** Three places a large 3D icon carries a page, filled with the icon on show. */
export function Examples3D({
  Icon,
  icon,
  related,
  weight,
  gradient,
  animated,
  colour,
  picked,
  surface,
}: {
  Icon: Icon3DView | null
  icon: Drawing
  related: Drawing[]
  weight: IconWeight
  gradient: Gradient | null
  /** Off keeps every icon here still, so the page can always be paused. */
  animated: boolean
  /** What a plain icon is drawn in here, and what its code names: null for the text colour. */
  colour: string
  picked: string | null
  surface: 'dark' | 'light'
}) {
  const [heroRef, heroSide] = useShortSide()
  const paint = paint3D(gradient, colour)
  const moves = (motion: Motion3D) => (animated ? motion : null)
  const line = (size: number, motion: Motion3D | null) => iconJsxLine(icon.name, size, weight, '3d', picked, { gradient, motion })
  const three = [icon, ...related, icon, icon].slice(0, 3)
  return (
    <section className="mt-12" aria-labelledby="icon-examples">
      <h2 id="icon-examples" className="text-xl font-bold tracking-tight text-sand-900 dark:text-sand-50">In use</h2>
      <p className="mt-1 text-sm text-sand-600 dark:text-sand-400">3D icons need room. Here are three places that give it to them.</p>

      <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <Card className="lg:col-span-2">
          <div data-icon-hover="" className="relative grid sm:min-h-[400px] sm:grid-cols-2">
            <div className="relative z-10 order-2 flex min-w-0 flex-col items-start justify-end gap-4 p-6 sm:order-1 sm:p-10">
              <h3 className="text-balance text-3xl font-extrabold leading-[1.05] tracking-tight text-sand-900 sm:text-4xl lg:text-5xl dark:text-sand-50">
                Open with something that moves
              </h3>
              <p className="max-w-[34ch] text-base text-sand-700 dark:text-sand-300">
                One large icon can be the whole hero. It draws itself, with no video or image to load.
              </p>
              <CopyLine code={line(280, moves('loop'))} label="hero" />
            </div>
            <div ref={heroRef} className="relative order-1 grid h-[260px] place-items-center sm:order-2 sm:h-auto">
              {Icon && heroSide > 0 && (
                <Icon markup={icon.markup} size={Math.round(Math.min(300, heroSide * 0.72))} weight={weight} animate={moves('loop') ?? undefined} surface={surface} {...paint} />
              )}
            </div>
          </div>
        </Card>

        <Card>
          <div className="relative flex h-full flex-col justify-between gap-6 p-4 sm:p-6">
            <div className="grid flex-1 gap-1 sm:grid-cols-3">
              {FEATURES.map(({ title, text }, index) => (
                <div key={title} data-icon-hover="" className="flex items-center gap-5 rounded-card p-3 sm:flex-col sm:items-start sm:gap-8 sm:p-4">
                  <span className="grid size-20 shrink-0 place-items-center sm:mt-2">
                    {Icon && <Icon markup={three[index].markup} size={80} weight={weight} animate={moves('hover') ?? undefined} surface={surface} {...paint} />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-sand-900 dark:text-sand-50">{title}</span>
                    <span className="mt-1 block text-sm text-sand-700 dark:text-sand-300">{text}</span>
                  </span>
                </div>
              ))}
            </div>
            <div className="flex px-3 pb-2 sm:px-4 sm:pb-0">
              <CopyLine code={line(80, moves('hover'))} label="feature" />
            </div>
          </div>
        </Card>

        {/* Always dark, so the plain metal reads the same in both themes. */}
        <div data-card-theme="dark" className="dark grid">
          <Card className="min-h-[380px]">
            <div data-icon-hover="" className="absolute inset-0">
              <div className="absolute -right-14 -top-10">
                {Icon && <Icon markup={icon.markup} size={300} weight={weight} color={DARK_PREVIEW_COLOUR} surface="dark" />}
              </div>
            </div>
            <div className="pointer-events-none relative flex h-full flex-col items-start justify-end gap-4 p-6 [&>button]:pointer-events-auto">
              <h3 className="max-w-[12ch] text-balance text-2xl font-extrabold leading-tight tracking-tight text-sand-50">Or crop it into a cover</h3>
              <CopyLine code={iconJsxLine(icon.name, 300, weight, '3d', DARK_PREVIEW_COLOUR, { gradient: null, motion: null })} label="cover" />
            </div>
          </Card>
        </div>
      </div>
    </section>
  )
}
