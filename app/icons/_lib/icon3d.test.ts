// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as runtime from '../_data/Icon3D'
import { GRADIENTS, gradientId } from './gradients'
import { HAS_3D } from './icon-utils'

const { ICON_3D_GRADIENTS, LOOP_MS, pathPoints, poseAt, strokePieces } = runtime
const last = (points: [number, number][]) => points[points.length - 1]

// The runtime comes with the icon set; without one a stand-in takes its place.
describe.runIf(HAS_3D)('the 3D runtime', () => {
  it('has a stand-in with the same names, so a build without it still compiles', () => {
    const standIn = readFileSync('scripts/icons-data.mjs', 'utf8')
    const missing = Object.keys(runtime).filter((name) => !new RegExp(`export (const|function) ${name}\\b`).test(standIn))
    // Only installed icons call this one.
    expect(missing).toEqual(['createIcon3D'])
  })

  it('has the page\'s gradients, under the names the code box writes', () => {
    expect(Object.entries(ICON_3D_GRADIENTS)).toEqual(GRADIENTS.map(({ stops }) => [gradientId(stops), stops]))
  })

  it('starts empty, ends whole and stops, but never in a loop', () => {
    for (const motion of ['load', 'hover'] as const) {
      expect(poseAt(motion, 0).part).toEqual([0, 0])
      expect(poseAt(motion, 5000)).toMatchObject({ part: [0, 1], done: true })
    }
    expect(poseAt('loop', LOOP_MS * 0.5)).toMatchObject({ part: [0, 1], done: false })
    expect(poseAt('loop', LOOP_MS * 3).part).toEqual([0, 0])
    const [from, to] = poseAt('loop', LOOP_MS - 1).part
    expect(to - from).toBeLessThan(1e-3)
  })

  it('starts a new stroke at every M', () => {
    expect(pathPoints('M2 2L4 2M8 8H10V12')).toEqual([[[2, 2], [4, 2]], [[8, 8], [10, 8], [10, 12]]])
  })

  it('reads relative commands and closes back to the start', () => {
    expect(pathPoints('m2 2h4v4z')).toEqual([[[2, 2], [6, 2], [6, 6], [2, 2]]])
  })

  it('keeps every point of a half circle on its radius, with run-together flags too', () => {
    for (const d of ['M4 12A8 8 0 0 1 20 12', 'M4 12a8 8 0 0116 0']) {
      const [arc] = pathPoints(d)
      for (const [x, y] of arc) expect(Math.hypot(x - 12, y - 12)).toBeCloseTo(8, 6)
      expect(Math.min(...arc.map(([, y]) => y))).toBeCloseTo(4, 2)
      expect(last(arc)[0]).toBeCloseTo(20, 6)
    }
  })

  it('ends curves where they say and refuses what it cannot read', () => {
    expect(last(pathPoints('M0 0C0 4 4 8 8 8')[0])).toEqual([8, 8])
    expect(() => pathPoints('M0 0L1')).toThrow()
    expect(() => pathPoints('M0 0X1 1')).toThrow()
  })

  it('collapses a straight line to one piece, closes a circle and refuses other shapes', () => {
    expect(strokePieces('<path d="M4 12h16" />')).toEqual([[4, 12, 20, 12]])
    const ring = strokePieces('<circle cx="12" cy="12" r="5" />')
    expect(ring[0].slice(0, 2)).toEqual([17, 12])
    expect(ring[ring.length - 1][2]).toBeCloseTo(17, 6)
    expect(() => strokePieces('<rect x="1" y="1" width="2" height="2" />')).toThrow()
  })
})
