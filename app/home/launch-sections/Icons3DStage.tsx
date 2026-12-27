'use client'

import { useEffect, useState } from 'react'
import Link from '@/app/components/SiteLink'
import { ArrowRight } from '@/app/_icons/icons/arrow-right'
import { Pause } from '@/app/_icons/icons/pause'
import { Play } from '@/app/_icons/icons/play'
import { buttonClasses } from '@/app/components/buttonClasses'
import { useTheme } from '@/app/components/ThemeProvider'
import { IconSvg } from '@/app/icons/_components/IconSvg'
import { useShortSide } from '@/app/icons/_components/Stage3D'
import { TileIcon3D } from '@/app/icons/_components/TileIcon3D'
import { load3D } from '@/app/icons/_components/use3D'
import { DEFAULT_VIEW_3D, GRADIENTS, gradientCss } from '@/app/icons/_lib/gradients'
import { HAS_3D, titleCase } from '@/app/icons/_lib/icon-utils'
import { ICON_DEFAULTS, store3D, storeSettings } from '@/app/icons/_lib/settings-store'
import type { SpecimenIcon } from '../section-types'
import { useMedia } from '../useMedia'
import styles from './sections.module.css'

const BEAT_MS = 3400
// Shares no factor with the 16 icons of the ring, so the turn jumps around it and still visits each.
const STEP = 5

type Engine = Awaited<ReturnType<typeof load3D>>

/** Opens the icon library in its 3D style, which the library keeps in memory, not in the URL. */
export function Explore3DLink({ className }: { className: string }) {
  const in3D = () => {
    storeSettings({ ...ICON_DEFAULTS, style: '3d' })
    store3D(DEFAULT_VIEW_3D)
  }
  return <Link href="/icons" onClick={HAS_3D ? in3D : undefined} className={className}>{HAS_3D ? 'Explore the 3D icons' : 'Find your icons'}<ArrowRight size={16} /></Link>
}

/** A ring of live 3D icons around a large one. A pick draws itself in the middle, a colour spreads as a wave. */
export function Icons3DStage({ icons }: { icons: SpecimenIcon[] }) {
  const dark = useTheme().theme === 'dark'
  const reduced = useMedia('(prefers-reduced-motion: reduce)', true)
  const [fieldRef, side] = useShortSide()
  const [engine, setEngine] = useState<Engine | null>(null)
  // No WebGL 2, or the code did not load: the icons show flat.
  const [flat, setFlat] = useState(false)
  const [seen, setSeen] = useState(false)
  const [wanted, setWanted] = useState<boolean | null>(null)
  const [{ icon, colour, turn }, setView] = useState({ icon: 0, colour: 0, turn: 0 })
  const running = wanted ?? !reduced
  const gradient = GRADIENTS[colour].stops
  const large = icons[icon]

  // The drawing code loads shortly before the stage comes into view.
  useEffect(() => {
    const field = fieldRef.current!
    let alive = true
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      near.disconnect()
      load3D()
        .then(async (loaded) => {
          const can = await loaded.prepare3D()
          if (!alive) return
          if (!can) return setFlat(true)
          loaded.gridLamp().startWave(...middleOf(field))
          setEngine(loaded)
        })
        .catch(() => alive && setFlat(true))
      // rootMargin grows the root only, so the root is the page's own scroller
    }, { root: field.closest('[data-owns-scroll]'), rootMargin: '600px 0px' })
    near.observe(field)
    const inView = new IntersectionObserver((entries) => setSeen(entries[entries.length - 1].isIntersecting), { threshold: 0.4 })
    inView.observe(field)
    return () => {
      alive = false
      near.disconnect()
      inView.disconnect()
    }
  }, [fieldRef])

  // On its own the stage goes to the next icon and the next colour, until a visitor picks one.
  useEffect(() => {
    if (!running || !seen || !engine) return
    const timer = setInterval(() => {
      if (document.hidden) return
      engine.gridLamp().startWave(...middleOf(fieldRef.current!))
      setView((view) => ({ icon: (view.icon + STEP) % icons.length, colour: (view.colour + 1) % GRADIENTS.length, turn: view.turn + 1 }))
    }, BEAT_MS)
    return () => clearInterval(timer)
  }, [running, seen, engine, icons.length, fieldRef])

  const pickIcon = (index: number) => {
    setWanted(false)
    setView((view) => ({ ...view, icon: index, turn: view.turn + 1 }))
  }
  const pickColour = (index: number, from: Element) => {
    setWanted(false)
    engine?.gridLamp().startWave(...middleOf(from))
    setView((view) => ({ ...view, colour: index }))
  }

  const small = Math.max(24, Math.round(side * 0.1))
  const big = Math.round(side * 0.42)
  return (
    <div>
      <div ref={fieldRef} data-lamp-area="" data-icon-hover="" className={styles.field}>
        <div className={styles.large}>
          {side > 0 && large && (engine ? (
            // a new key draws the icon from its first line again
            <engine.Icon3D key={turn} markup={large.markup} size={big} gradient={gradient} animate="load" surface={dark ? 'dark' : 'light'} />
          ) : flat && <IconSvg markup={large.markup} size={big} weight="regular" />)}
        </div>
        {icons.map(({ name, markup }, index) => (
          <button
            key={name}
            type="button"
            data-icon-tile=""
            aria-label={`Show the ${titleCase(name)} icon large`}
            aria-pressed={index === icon}
            onClick={() => pickIcon(index)}
            className={styles.tile}
          >
            {side > 0 && (engine ? (
              <TileIcon3D markup={markup} size={small} weight="regular" colour="" depth={{ lamp: engine.gridLamp(), gradient, dark }} />
            ) : flat && <IconSvg markup={markup} size={small} weight="regular" />)}
          </button>
        ))}
      </div>
      {!flat && (
        <div className="mt-3 flex items-center justify-center gap-1">
          {GRADIENTS.map(({ label, stops }, index) => (
            <button
              key={label}
              type="button"
              aria-label={`${label} colours`}
              aria-pressed={index === colour}
              onClick={(event) => pickColour(index, event.currentTarget)}
              className={styles.swatch}
            >
              <span style={{ background: gradientCss(stops) }} />
            </button>
          ))}
          <button
            type="button"
            aria-label={running ? 'Pause the icons' : 'Play the icons'}
            onClick={() => setWanted(!running)}
            className={`${buttonClasses({ variant: 'icon', size: 'lg' })} ml-1 motion-reduce:active:scale-100`}
          >
            {running ? <Pause size={16} /> : <Play size={16} />}
          </button>
        </div>
      )}
    </div>
  )
}

function middleOf(element: Element): [number, number] {
  const box = element.getBoundingClientRect()
  return [box.left + box.width / 2, box.top + box.height / 2]
}
