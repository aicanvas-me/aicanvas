'use client'

import { Fragment, useRef, useState, type KeyboardEvent } from 'react'
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion'
import { ICON_STYLES } from '../_lib/icon-utils'
import type { IconStyle } from '../_lib/types'
import { warm3D } from './use3D'

// The style switch: one track, the pick sliding between segments. Line, the
// free style, stands apart from the paid ones, and nothing looks locked:
// every style previews free, the tier only gates downloads.
// Widths answer to the toolbar's container (`@container` on the panel).
export function StylePicker({
  value,
  onChange,
  loading = false,
  no3D = false,
}: {
  value: IconStyle
  /** Also gets the segment, where a change to 3D starts to spread. */
  onChange: (style: IconStyle, segment: HTMLElement) => void
  loading?: boolean
  /** Set when this browser cannot draw 3D. */
  no3D?: boolean
}) {
  const reduce = useReducedMotion()
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  // A group per mount, so the pick never flies in from the previous page's picker.
  const [group] = useState(() => `icons-style-${++pickerMounts}`)

  const onKey = (event: KeyboardEvent, index: number) => {
    const targets: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: ICON_STYLES.length - 1,
    }
    if (!(event.key in targets)) return
    event.preventDefault()
    const step = event.key === 'ArrowLeft' || event.key === 'ArrowUp' || event.key === 'End' ? -1 : 1
    let next = (targets[event.key] + ICON_STYLES.length) % ICON_STYLES.length
    if (no3D && ICON_STYLES[next].id === '3d') next = (next + step + ICON_STYLES.length) % ICON_STYLES.length
    refs.current[next]?.focus()
    onChange(ICON_STYLES[next].id, refs.current[next]!)
  }

  return (
    <LayoutGroup id={group}>
    <div
      role="radiogroup"
      aria-label="Icon style"
      className="flex h-10 w-full min-w-0 items-center rounded-full border border-sand-200 bg-sand-50 p-1 dark:border-sand-800 dark:bg-sand-950 @min-[760px]:w-auto @min-[760px]:shrink-0"
    >
      {ICON_STYLES.map((style, index) => {
        const selected = value === style.id
        const premium = style.tier === 'Premium'
        const is3D = style.id === '3d'
        // a picked one stays on, or the keyboard could not leave it
        const off = is3D && no3D && !selected
        return (
          <Fragment key={style.id}>
            {index === 1 && <span aria-hidden className="mx-1 h-4 w-px shrink-0 bg-sand-300 dark:bg-sand-700" />}
            <button
              ref={(node) => {
                refs.current[index] = node
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={premium ? `${style.label}, Premium` : `${style.label}, Free`}
              disabled={off}
              title={off ? 'This browser cannot draw 3D' : premium ? 'Free to preview, download with Premium' : undefined}
              tabIndex={selected ? 0 : -1}
              onPointerEnter={is3D ? warm3D : undefined}
              onFocus={is3D ? warm3D : undefined}
              onClick={(event) => onChange(style.id, event.currentTarget)}
              onKeyDown={(event) => onKey(event, index)}
              className={`relative inline-flex h-8 min-w-0 flex-auto items-center justify-center gap-1 whitespace-nowrap rounded-full px-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:cursor-not-allowed disabled:opacity-40 @min-[560px]:gap-2 @min-[560px]:px-3 ${
                selected
                  ? 'text-sand-900 dark:text-sand-50'
                  : 'text-sand-600 hover:text-sand-900 dark:text-sand-400 dark:hover:text-sand-50'
              }`}
            >
              {selected && (
                <motion.span
                  layoutId="icons-style-pick"
                  aria-hidden
                  className="absolute inset-0 rounded-full bg-sand-200 dark:bg-sand-800"
                  transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 40 }}
                />
              )}
              <StyleGlyph
                style={style.id}
                className={`relative hidden @min-[560px]:block ${loading && selected ? 'animate-pulse motion-reduce:animate-none' : ''}`}
              />
              <span className={`relative ${is3D ? 'bg-linear-to-br from-[#1650E0] to-[#0A34F0] bg-clip-text font-extrabold text-transparent dark:from-[#8FE6FF] dark:to-[#5B93FF]' : ''}`}>{style.shortLabel}</span>
              {/* Line is the free style; the chip says so in the free orange. */}
              {!premium && (
                <span aria-hidden className="relative hidden rounded-full bg-free/10 px-1.5 py-px text-[10px] font-semibold text-free ring-1 ring-inset ring-free/30 @min-[310px]:block">
                  Free
                </span>
              )}
            </button>
          </Fragment>
        )
      })}
    </div>
    </LayoutGroup>
  )
}

let pickerMounts = 0

// A four-point sparkle drawn in each style, so a segment shows what it does
// before it is picked. Inline, so it never waits on the premium style files.
const SPARKLE =
  'M8 1.75C8.45 5.15 10.85 7.55 14.25 8C10.85 8.45 8.45 10.85 8 14.25C7.55 10.85 5.15 8.45 1.75 8C5.15 7.55 7.55 5.15 8 1.75Z'
const SPARKLE_CORE =
  'M8 4.875C8.225 6.575 9.425 7.775 11.125 8C9.425 8.225 8.225 9.425 8 11.125C7.775 9.425 6.575 8.225 4.875 8C6.575 7.775 7.775 6.575 8 4.875Z'

function StyleGlyph({ style, className = '' }: { style: IconStyle; className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinejoin="round"
      className={`size-4 shrink-0 ${className}`}
    >
      {style === 'line' && <path d={SPARKLE} />}
      {style === '3d' && (
        <>
          <linearGradient id="icons-3d-glyph" gradientUnits="userSpaceOnUse" x1="3" y1="13" x2="13" y2="3">
            <stop stopColor="#0A34F0" />
            <stop offset="1" stopColor="#4FD8FF" />
          </linearGradient>
          <path d={SPARKLE} stroke="url(#icons-3d-glyph)" strokeWidth={2} />
          <path d="M8.6 3.6C9.1 5.4 10.2 6.6 12 7.2" stroke="#D6F5FF" strokeWidth={0.75} strokeLinecap="round" />
        </>
      )}
      {style === 'duotone' && (
        <>
          <path d={SPARKLE} fill="currentColor" fillOpacity={0.3} stroke="none" />
          <path d={SPARKLE} />
        </>
      )}
      {style === 'solid' && <path d={SPARKLE} fill="currentColor" />}
      {style === 'solid-duotone' && (
        <>
          <path d={SPARKLE} fill="currentColor" opacity={0.35} />
          <path d={SPARKLE_CORE} fill="currentColor" stroke="none" />
        </>
      )}
    </svg>
  )
}
