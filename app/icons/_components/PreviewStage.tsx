'use client'

import { useState, type ReactNode } from 'react'
import type { IconWeight } from '../_lib/icon-utils'
import { SIZE_MAX } from '../_lib/settings-query'
import { IconSvg, useLineOf3D } from './IconSvg'

const PREVIEW_SIZES = [16, 20, 24, 32, 48]
const HIDE_OTHER_STYLE = "<script>if(/[?&]style=(?!line)/.test(location.search))document.currentScript.parentNode.dataset.other=''</script>"
// 72px fills the stage's shorter side; smaller sizes scale down from it.
const stageSize = (size: number) => `calc(min(100cqw, 100cqh) * ${size / SIZE_MAX})`

/** The page is built with Line icons. An address that asks for another style hides the
 *  `peer-data-[other]` siblings before the first paint; a later script would not run. */
export function OtherStyleMark() {
  return <div hidden suppressHydrationWarning className="peer" dangerouslySetInnerHTML={{ __html: HIDE_OTHER_STYLE }} />
}

export function PreviewSizeStrip({
  markup,
  weight,
  colour,
  surface,
  embedded = false,
  first,
}: {
  markup: string
  weight: IconWeight
  colour: string
  surface: 'dark' | 'light'
  embedded?: boolean
  first?: string
}) {
  return (
    <div
      className={`flex shrink-0 items-end justify-evenly gap-2 px-4 py-4 ${
        embedded
          ? `border-t ${surface === 'dark' ? 'border-white/10' : 'border-black/10'}`
          : 'rounded-section border border-sand-200 dark:border-sand-800'
      } ${surface === 'dark' ? 'bg-sand-950 text-white/55' : 'bg-sand-50 text-black/55'}`}
    >
      {PREVIEW_SIZES.map((previewSize) => (
        <div key={previewSize} className="flex min-w-6 flex-col items-center gap-2 text-[10px]">
          <IconSvg markup={markup} size={previewSize} weight={weight} colour={colour} first={first} />
          <span>{previewSize}</span>
        </div>
      ))}
    </div>
  )
}

export function PreviewStage({
  markup,
  name,
  size,
  weight,
  colour,
  className = '',
  corner,
  icon3D,
  footer,
  pending = false,
  surface: controlledSurface,
  onSurfaceChange,
  showSizes = true,
}: {
  markup: string
  name: string
  size: number
  weight: IconWeight
  colour: string
  className?: string
  /** Sits in the top-right corner, across from the surface pill. */
  corner?: ReactNode
  /** The 3D icon, drawn instead of the flat one. */
  icon3D?: ReactNode
  /** Sits under a 3D icon, where a flat one has its sizes. */
  footer?: ReactNode
  /** The look is not read from the address yet. */
  pending?: boolean
  surface?: 'dark' | 'light'
  onSurfaceChange?: (surface: 'dark' | 'light') => void
  showSizes?: boolean
}) {
  const [internalSurface, setInternalSurface] = useState<'dark' | 'light'>('dark')
  const surface = controlledSurface ?? internalSurface
  const line = useLineOf3D(markup, Boolean(icon3D))
  const setSurface = (next: 'dark' | 'light') => {
    setInternalSurface(next)
    onSurfaceChange?.(next)
  }
  return (
    <section
      data-card-theme={surface}
      className={`${surface === 'dark' ? 'dark ' : ''}relative isolate flex min-h-0 flex-col overflow-hidden rounded-card border border-sand-200 dark:border-sand-800 ${
        surface === 'dark' ? 'bg-sand-950' : 'bg-sand-50'
      } ${className}`}
      aria-label={`${name} preview`}
    >
      {/* The surface pill floats in the card's top-left corner, so the icon
          centres on the whole card above the size ladder, not under a bar. */}
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 p-2 min-[360px]:p-3">
        <div className={`inline-flex rounded-full border p-0.5 ${surface === 'dark' ? 'border-white/10 bg-white/5' : 'border-black/10 bg-black/5'}`}>
          {(['dark', 'light'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setSurface(option)}
              aria-pressed={surface === option}
              className={`h-7 rounded-full px-3 text-xs font-semibold capitalize focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                surface === option
                  ? surface === 'dark'
                    ? 'bg-white/10 text-white'
                    : 'bg-white text-sand-900 shadow-sm'
                  : surface === 'dark'
                    ? 'text-white/55'
                    : 'text-black/55'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
        {corner}
      </div>
      {pending && <OtherStyleMark />}
      {/* data-icon-hover: a 3D icon answers to the whole area, not only to its own box. */}
      <div data-icon-hover="" className="flex min-h-0 flex-1 px-4 pb-4 pt-14 peer-data-[other]:invisible">
        <div className="flex min-h-0 flex-1 items-center justify-center [container-type:size]">
          {icon3D || (
            <IconSvg markup={markup} size={stageSize(size)} weight={weight} colour={colour} label={name} large first={line} />
          )}
        </div>
      </div>
      {icon3D ? footer : showSizes && (
        <div className="peer-data-[other]:invisible">
          <PreviewSizeStrip markup={markup} weight={weight} colour={colour} surface={surface} embedded first={line} />
        </div>
      )}
    </section>
  )
}
