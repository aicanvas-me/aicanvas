'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { NO_3D_NOTE, NOT_LOADED_NOTE } from '../_lib/constants'
import type { Gradient, Motion3D, View3D } from '../_lib/gradients'
import { store3D, stored3D } from '../_lib/settings-store'
import type { Depth } from './TileIcon3D'

type Engine = typeof import('../_data/Icon3D') & typeof import('../_lib/lamp')

let asked: Promise<Engine> | null = null
let ready: Engine | null = null
let compiled = false

/** Loads the drawing code once and starts its compiler, so tiles can mount meanwhile. */
export function load3D(): Promise<Engine> {
  return (asked ??= Promise.all([import('../_data/Icon3D'), import('../_lib/lamp')])
    .then(([runtime, lamp]) => {
      runtime.prepare3D().then((can) => (compiled = can), () => {})
      return (ready = { ...runtime, ...lamp })
    })
    .catch((error) => {
      asked = null
      throw error
    }))
}

/** Starts it early, where a pick of 3D is likely. A failure shows when 3D is picked. */
export const warm3D = () => void load3D().catch(() => {})

/** The 3D style's picks and its drawing code, which loads the first time the style is on. */
export function use3D(on: boolean, dark: boolean) {
  const [gradient, setGradient] = useState<Gradient | null>(() => stored3D().gradient)
  const [motion, setMotion] = useState<Motion3D | null>(() => stored3D().motion)
  const [engine, setEngine] = useState(ready)
  const [canDraw, setCanDraw] = useState(compiled)
  const [failed, setFailed] = useState<'unsupported' | 'not loaded' | null>(null)
  // where the style was picked, kept while the code still loads
  const pressed = useRef<[number, number] | null>(null)

  useEffect(() => store3D({ gradient, motion }), [gradient, motion])
  useEffect(() => {
    if (!on || canDraw || failed) return
    let alive = true
    load3D()
      .then((loaded) => {
        if (!alive) return
        if (pressed.current) loaded.gridLamp().startWave(...pressed.current)
        setEngine(loaded)
        return loaded.prepare3D().then((can) => {
          if (!alive) return
          if (can) setCanDraw(true)
          else setFailed('unsupported')
        })
      })
      .catch(() => {
        if (alive) setFailed('not loaded')
      })
    return () => {
      alive = false
    }
  }, [on, canDraw, failed])

  /** The icons then appear as a wave from this point. Also tries a failed load again. */
  const startWave = (x: number, y: number) => {
    pressed.current = [x, y]
    engine?.gridLamp().startWave(x, y)
    if (failed === 'not loaded') setFailed(null)
  }
  const restore = useCallback((view: View3D) => {
    setGradient(view.gradient)
    setMotion(view.motion)
  }, [])
  /** What a grid draws 3D with: null while the code loads, 'none' where it cannot. */
  const depth = useMemo<Depth | 'none' | null>(
    () => (failed ? 'none' : engine && { lamp: engine.gridLamp(), gradient, dark }),
    [failed, engine, gradient, dark],
  )
  return {
    startWave,
    restore,
    gradient,
    setGradient,
    motion,
    setMotion,
    engine,
    depth,
    loading: on && !canDraw && !failed,
    unsupported: failed === 'unsupported',
    // why the icons are flat although 3D is on
    flatNote: failed && (failed === 'unsupported' ? NO_3D_NOTE : NOT_LOADED_NOTE),
  }
}
