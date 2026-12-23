'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Gradient, Motion3D, View3D } from '../_lib/gradients'
import { store3D, stored3D } from '../_lib/settings-store'

type Engine = typeof import('../_data/Icon3D') & typeof import('../_lib/lamp')

/** The 3D style's picks and its drawing code, which loads the first time the style is on. */
export function use3D(on: boolean) {
  const [gradient, setGradient] = useState<Gradient | null>(() => stored3D().gradient)
  const [motion, setMotion] = useState<Motion3D | null>(() => stored3D().motion)
  const [engine, setEngine] = useState<Engine | null>(null)
  const [failed, setFailed] = useState(false)
  // where the style was picked, kept while the code still loads
  const pressed = useRef<[number, number] | null>(null)

  useEffect(() => store3D({ gradient, motion }), [gradient, motion])
  useEffect(() => {
    if (!on || engine || failed) return
    let alive = true
    Promise.all([import('../_data/Icon3D'), import('../_lib/lamp')])
      .then(([runtime, lamp]) => {
        if (!alive) return
        if (!runtime.supports3D()) throw new Error('No WebGL 2')
        if (pressed.current) lamp.gridLamp().startWave(...pressed.current)
        setEngine({ ...runtime, ...lamp })
      })
      .catch(() => {
        if (alive) setFailed(true)
      })
    return () => {
      alive = false
    }
  }, [on, engine, failed])

  /** The icons then appear as a wave from this point. */
  const startWave = (x: number, y: number) => {
    pressed.current = [x, y]
    engine?.gridLamp().startWave(x, y)
  }
  const restore = useCallback((view: View3D) => {
    setGradient(view.gradient)
    setMotion(view.motion)
  }, [])
  return { startWave, restore, gradient, setGradient, motion, setMotion, engine: on ? engine : null, loading: on && !engine && !failed, failed }
}
