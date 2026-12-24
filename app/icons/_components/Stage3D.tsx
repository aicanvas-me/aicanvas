'use client'

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { MOTIONS, type Motion3D, type View3D } from '../_lib/gradients'
import type { IconWeight } from '../_lib/icon-utils'
import { SIZE_MAX } from '../_lib/settings-query'

export type Icon3DView = typeof import('../_data/Icon3D').Icon3D
type Look = { markup: string; weight: IconWeight; colour: string; view3D: View3D; surface: 'dark' | 'light' }

export const paint3D = (gradient: View3D['gradient'], colour: string) => (gradient ? { gradient } : { color: colour })

/** A 3D icon is drawn in pixels, so it needs its box's shorter side as a number. */
export function useShortSide() {
  const boxRef = useRef<HTMLDivElement>(null)
  const [side, setSide] = useState(0)
  useLayoutEffect(() => {
    const box = boxRef.current!
    const measure = () => setSide(Math.min(box.clientWidth, box.clientHeight))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    return () => observer.disconnect()
  }, [])
  return [boxRef, side] as const
}

/** The big 3D icon. The Size slider moves it gently, so it stays large at every size. */
export function StageIcon3D({ Icon, markup, size, weight, colour, view3D, surface, label, replay }: Look & { Icon: Icon3DView | null; size: number; label: string; replay: number }) {
  const [boxRef, side] = useShortSide()
  return (
    <div ref={boxRef} className="grid size-full place-items-center">
      {Icon && side > 0 && (
        <Icon
          // a new key starts the motion over
          key={`${view3D.motion}-${replay}`}
          aria-label={label}
          markup={markup}
          size={Math.round(side * (0.4 + (0.55 * size) / SIZE_MAX))}
          weight={weight}
          animate={view3D.motion ?? undefined}
          surface={surface}
          {...paint3D(view3D.gradient, colour)}
        />
      )}
    </div>
  )
}

/** The three motions, each playing on its own small icon. A pick plays it on the big one. */
export function MotionPicker({ Icon, markup, weight, colour, view3D, surface, onPick }: Look & { Icon: Icon3DView | null; onPick: (motion: Motion3D) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const [plays, setPlays] = useState(0)
  const pick = (motion: Motion3D) => {
    setPlays((count) => count + 1)
    onPick(motion)
  }
  const onKey = (event: KeyboardEvent, index: number) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const next = (index + step + MOTIONS.length) % MOTIONS.length
    refs.current[next]?.focus()
    pick(MOTIONS[next].id)
  }
  return (
    <div
      role="radiogroup"
      aria-label="Motion"
      className={`grid shrink-0 grid-cols-3 gap-2 border-t p-2 ${surface === 'dark' ? 'border-white/10' : 'border-black/10'}`}
    >
      {MOTIONS.map(({ id, label }, index) => {
        const picked = view3D.motion === id
        return (
          <button
            key={id}
            ref={(node) => {
              refs.current[index] = node
            }}
            type="button"
            role="radio"
            aria-checked={picked}
            tabIndex={picked ? 0 : -1}
            data-icon-hover=""
            onClick={() => pick(id)}
            onKeyDown={(event) => onKey(event, index)}
            className={`flex h-[104px] flex-col items-center justify-end gap-3 rounded-[8px] pb-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
              surface === 'dark'
                ? picked ? 'bg-white/10 text-white' : 'text-white/55 hover:bg-white/5 hover:text-white'
                : picked ? 'bg-black/[0.07] text-black' : 'text-black/55 hover:bg-black/[0.03] hover:text-black'
            }`}
          >
            <span className="grid size-12 place-items-center">
              {Icon && (
                <Icon key={id === 'load' ? plays : id} markup={markup} size={44} weight={weight} animate={id} surface={surface} {...paint3D(view3D.gradient, colour)} />
              )}
            </span>
            {label}
          </button>
        )
      })}
    </div>
  )
}
