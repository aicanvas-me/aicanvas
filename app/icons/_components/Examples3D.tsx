'use client'

import type { ReactNode } from 'react'
import { StageLight } from '@/app/components/StageLight'
import { DARK_PREVIEW_COLOUR } from '../_lib/constants'
import type { Gradient, Motion3D } from '../_lib/gradients'
import type { IconWeight } from '../_lib/icon-utils'
import { paint3D, useShortSide, type Icon3DView } from './Stage3D'

// The key shapes every icon is drawn on, about twice too large, so the icon stands free inside them.
// In pixels from the card's centre. The mask clears the middle and fades the lines at the edges.
const GUIDES = 'M0 -400V400M-400 0H400M-400 -400L400 400M400 -400L-400 400M-150 -400V400M150 -400V400M-400 -150H400M-400 150H400'
const GUIDE_MASK = 'radial-gradient(circle at center, transparent 84px, black 150px, transparent 330px)'

function GridLines() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 text-sand-900 dark:text-sand-50" style={{ maskImage: GUIDE_MASK, WebkitMaskImage: GUIDE_MASK }}>
      <svg width="1" height="1" fill="none" stroke="currentColor" className="absolute left-1/2 top-1/2 overflow-visible max-[359px]:scale-[0.8]">
        <path d={GUIDES} strokeOpacity="0.09" />
        <g strokeOpacity="0.26">
          <circle r="150" />
          <rect x="-135" y="-135" width="270" height="270" rx="30" />
          <rect x="-120" y="-150" width="240" height="300" rx="30" />
          <rect x="-150" y="-120" width="300" height="240" rx="30" />
        </g>
        <circle r="232" strokeOpacity="0.14" />
      </svg>
    </div>
  )
}

function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative isolate overflow-hidden rounded-section bg-sand-100 dark:bg-sand-900 ${className}`}>
      <StageLight />
      {children}
    </div>
  )
}

/** Three places a large 3D icon carries a page, filled with the icon on show. */
export function Examples3D({
  Icon,
  markup,
  weight,
  gradient,
  animated,
  colour,
  surface,
}: {
  Icon: Icon3DView | null
  markup: string
  weight: IconWeight
  gradient: Gradient | null
  /** Off keeps every icon here still, so the page can always be paused. */
  animated: boolean
  colour: string
  surface: 'dark' | 'light'
}) {
  const [heroRef, heroSide] = useShortSide()
  const paint = paint3D(gradient, colour)
  const moves = (motion: Motion3D) => (animated ? motion : undefined)
  return (
    <section className="mt-12" aria-labelledby="icon-examples">
      <h2 id="icon-examples" className="text-xl font-bold tracking-tight text-sand-900 dark:text-sand-50">In use</h2>
      <p className="mt-1 text-sm text-sand-600 dark:text-sand-400">3D icons need room. Here are three places that give it to them.</p>

      <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <Card className="@container lg:col-span-2">
          <div data-icon-hover="" className="relative grid @xl:min-h-[400px] @xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <div className="relative z-10 order-2 flex min-w-0 flex-col items-start justify-end gap-4 p-6 @xl:order-1 @xl:p-10">
              <h3 className="text-[min(8.2cqi,2.5rem)] font-extrabold leading-[1.05] tracking-tight text-sand-900 @xl:text-[min(4.92cqi,3rem)] dark:text-sand-50">
                <span className="block whitespace-nowrap">Open with something</span>{' '}
                <span className="block whitespace-nowrap">that moves</span>
              </h3>
              <p className="max-w-[34ch] text-base text-sand-700 dark:text-sand-300">
                One large icon can be the whole hero. It draws itself, with no video or image to load.
              </p>
            </div>
            <div ref={heroRef} className="relative order-1 grid h-[260px] place-items-center @xl:order-2 @xl:h-auto">
              {Icon && heroSide > 0 && (
                <Icon markup={markup} size={Math.round(Math.min(300, heroSide * 0.72))} weight={weight} animate={moves('loop')} surface={surface} {...paint} />
              )}
            </div>
          </div>
        </Card>

        <Card className="min-h-[380px]">
          <div data-icon-hover="" className="absolute inset-0 grid place-items-center">
            <GridLines />
            {Icon && <Icon markup={markup} size={168} weight={weight} animate={moves('hover')} surface={surface} {...paint} />}
          </div>
        </Card>

        {/* Always dark, so the plain metal reads the same in both themes. */}
        <div data-card-theme="dark" className="dark grid">
          <Card className="min-h-[380px]">
            <div data-icon-hover="" className="absolute inset-0">
              <div className="absolute -right-14 -top-10">
                {Icon && <Icon markup={markup} size={300} weight={weight} color={DARK_PREVIEW_COLOUR} surface="dark" />}
              </div>
            </div>
            <div className="pointer-events-none relative flex h-full items-end p-6">
              <h3 className="max-w-[12ch] text-balance text-2xl font-extrabold leading-tight tracking-tight text-sand-50">Or crop it into a cover</h3>
            </div>
          </Card>
        </div>
      </div>
    </section>
  )
}
