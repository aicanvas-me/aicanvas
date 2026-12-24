// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { inOrder, type Look3D } from './lamp'

const gpu = vi.hoisted(() => ({ busy: false, late: false, dead: false, compiled: Promise.resolve(true), density: null as (() => void) | null, batches: [] as { canvas: HTMLCanvasElement; look: { yaw: number } }[][] }))
vi.mock('../_data/Icon3D', () => ({
  drawIcons3D: (jobs: (typeof gpu.batches)[0]) => (gpu.batches.push(jobs), !gpu.dead),
  drawIcon3D: () => !gpu.dead,
  gpuBusy3D: (ms = 0) => (ms ? gpu.late : gpu.busy),
  isPrepared: () => false,
  onDensity: (changed: () => void) => ((gpu.density = changed), () => (gpu.density = null)),
  prepare3D: () => gpu.compiled,
  placeCanvas: (canvas: HTMLCanvasElement, size: number) => (canvas.style.width = `${size}px`),
  REST_LIGHT: [0, 0, 1],
}))

const LOOK: Look3D = { markup: '<path d="M4 12h16" />', size: 48, stroke: 1.5, color: '#fff', gradient: null, dark: true }
const SIDE = 100
// one column of tiles, moved by the page's scroll
let scrolled = 0
let clock = 0
let frames: FrameRequestCallback[] = []

const frame = (ms = 16) => {
  clock += ms
  frames.splice(0).forEach((run) => run(clock))
  vi.advanceTimersByTime(ms)
}
const rect = (top: number, height: number) => ({ left: 0, top, width: SIDE, height, right: SIDE, bottom: top + height }) as DOMRect

async function column(count: number, press?: [number, number]) {
  vi.resetModules()
  const { Lamp } = await import('./lamp')
  const lamp = new Lamp()
  await Promise.resolve()
  if (press) lamp.startWave(...press)
  const area = document.createElement('div')
  area.dataset.lampArea = ''
  const grid = document.createElement('div')
  grid.getBoundingClientRect = () => rect(-scrolled, count * SIDE)
  area.append(grid)
  document.body.append(area)
  const canvases = Array.from({ length: count }, (_, i) => {
    const tile = document.createElement('div')
    tile.getBoundingClientRect = () => rect(i * SIDE - scrolled, SIDE)
    grid.append(tile)
    return tile.appendChild(document.createElement('canvas'))
  })
  const added = canvases.map((canvas) => lamp.add(canvas.parentElement!, canvas, LOOK))
  const scroll = (by: number, ms = 16) => {
    scrolled += by
    window.dispatchEvent(new Event('scroll'))
    frame(ms)
  }
  return { lamp, grid, canvases, added, scroll, rowOf: (canvas: HTMLCanvasElement) => canvases.indexOf(canvas) }
}

beforeEach(() => {
  vi.useFakeTimers()
  Object.assign(gpu, { busy: false, late: false, dead: false, compiled: Promise.resolve(true), batches: [] })
  ;[scrolled, clock, frames] = [0, 0, []]
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  vi.stubGlobal('devicePixelRatio', 2)
  vi.stubGlobal('innerHeight', 400)
  vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => frames.push(run))
  vi.stubGlobal('cancelAnimationFrame', () => (frames = []))
  vi.spyOn(performance, 'now').mockImplementation(() => clock)
})
afterEach(() => {
  document.body.innerHTML = ''
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('inOrder', () => {
  const at = (y: number, far: number, due = 0) => ({ y, far, item: { due } })
  const [seen, seenLower, below, farBelow, above] = [at(100, 0), at(300, 0), at(450, 50), at(700, 300), at(-60, 10)]

  it('takes the screen first, then what the scroll brings, nearest first', () => {
    expect(inOrder([above, farBelow, below, seen, seenLower], 1)).toEqual([seenLower, seen, below, farBelow, above])
    expect(inOrder([below, farBelow, above, seenLower, seen], -1)).toEqual([seen, seenLower, above, below, farBelow])
  })

  it('keeps the wave while the page stands still', () => {
    const [first, second] = [at(300, 0, 5), at(100, 0, 9)]
    expect(inOrder([below, second, first, above], 0)).toEqual([first, second, above, below])
  })
})

describe('the lamp', () => {
  it('waits for the compiler, then starts the wave with the nearest icon', async () => {
    let done: (can: boolean) => void = () => {}
    gpu.compiled = new Promise((resolve) => (done = resolve))
    const { canvases, rowOf } = await column(4, [50, -200])
    for (let i = 0; i < 60; i++) frame()
    expect(gpu.batches).toHaveLength(0)
    done(true)
    await Promise.resolve()
    frame()
    expect(gpu.batches[0].map(({ canvas }) => rowOf(canvas))).toEqual([0])
    for (let i = 0; i < 12; i++) frame()
    expect(gpu.batches.flat().map(({ canvas }) => rowOf(canvas))).toEqual([0, 1, 2, 3])
    expect(canvases.every((canvas) => canvas.dataset.drawn === '')).toBe(true)
  })

  it('draws what is on screen first and never draws a finished icon again', async () => {
    const { canvases, rowOf, scroll } = await column(12)
    frame()
    expect(gpu.batches[0].slice(0, 4).map(({ canvas }) => rowOf(canvas))).toEqual([0, 1, 2, 3])
    for (let i = 0; i < 10; i++) frame()
    expect(canvases.every((canvas) => canvas.dataset.drawn === '' && canvas.style.width === '48px')).toBe(true)
    const drawn = gpu.batches.length
    for (const by of [600, 200, -800]) scroll(by)
    for (let i = 0; i < 30; i++) frame()
    expect(gpu.batches).toHaveLength(drawn)
  })

  it('draws again on a screen with another pixel density, and stops watching when empty', async () => {
    const { added } = await column(3)
    for (let i = 0; i < 10; i++) frame()
    const drawn = gpu.batches.length
    vi.stubGlobal('devicePixelRatio', 1)
    gpu.density!()
    for (let i = 0; i < 10; i++) frame()
    expect(gpu.batches.slice(drawn).flat()).toHaveLength(3)
    added.forEach(({ remove }) => remove())
    expect(gpu.density).toBeNull()
  })

  it('gives the GPU no new icons once it falls behind', async () => {
    await column(40)
    frame()
    gpu.late = true
    frame()
    frame()
    expect(gpu.batches).toHaveLength(1)
    gpu.late = false
    frame()
    expect(gpu.batches).toHaveLength(2)
  })

  it('keeps drawing where other icons of the page send work in every frame', async () => {
    const { canvases } = await column(20)
    gpu.busy = true
    for (let i = 0; i < 20; i++) frame()
    expect(canvases.every((canvas) => canvas.dataset.drawn === '')).toBe(true)
  })

  it('draws more in a frame while the GPU keeps up, fewer after it fell behind', async () => {
    await column(400)
    for (let i = 0; i < 6; i++) frame()
    const [first, last] = [gpu.batches[0].length, gpu.batches.at(-1)!.length]
    expect(last).toBeGreaterThan(first)
    gpu.late = true
    for (let i = 0; i < 4; i++) frame()
    Object.assign(gpu, { late: false, busy: true })
    frame()
    expect(gpu.batches.at(-1)!.length).toBeLessThan(last)
  })

  it('turns the icon under the cursor, lets it rest while the page rushes past, and turns it again', async () => {
    const { grid, scroll } = await column(60)
    for (let i = 0; i < 40; i++) frame()
    grid.dispatchEvent(Object.assign(new Event('pointermove', { bubbles: true }), { clientX: 70, clientY: 150 }))
    for (let i = 0; i < 40; i++) frame()
    const turned = () => gpu.batches.at(-1)!.some(({ look }) => Math.abs(look.yaw) > 0.05)
    expect(turned()).toBe(true)
    for (let i = 0; i < 25; i++) scroll(100)
    expect(turned()).toBe(false)
    const rushing = gpu.batches.length
    for (let i = 0; i < 5; i++) scroll(100)
    expect(gpu.batches).toHaveLength(rushing)
    for (let i = 0; i < 40; i++) frame()
    expect(turned()).toBe(true)
  })

  it('redraws out of sight only after a slider has stopped', async () => {
    const { added, rowOf } = await column(12)
    for (let i = 0; i < 20; i++) frame()
    gpu.batches = []
    const next = { ...LOOK, size: 60 }
    added.forEach((item) => item.update(next))
    for (let i = 0; i < 4; i++) frame()
    const rows = () => gpu.batches.flat().map(({ canvas }) => rowOf(canvas)).sort((a, b) => a - b)
    expect(rows()).toEqual([0, 1, 2, 3, 4])
    for (let i = 0; i < 12; i++) frame()
    expect(rows()).toEqual(Array.from({ length: 12 }, (_, i) => i))
  })

  it('goes on after two frames with the same time', async () => {
    const { grid } = await column(12)
    grid.dispatchEvent(Object.assign(new Event('pointermove', { bubbles: true }), { clientX: 70, clientY: 150 }))
    for (let i = 0; i < 5; i++) frame()
    frame(0)
    for (let i = 0; i < 40; i++) frame()
    const { yaw } = gpu.batches.at(-1)!.at(-1)!.look
    expect(Number.isFinite(yaw)).toBe(true)
    expect(gpu.batches.flat().every(({ look }) => Number.isFinite(look.yaw))).toBe(true)
  })

  it('shows an icon that moves up because others left', async () => {
    const { added, canvases } = await column(12)
    for (let i = 0; i < 20; i++) frame()
    const last = canvases[11]
    expect(last.style.display).not.toBe('block')
    last.parentElement!.getBoundingClientRect = () => rect(0, SIDE)
    added.slice(0, 11).forEach((item) => item.remove())
    frame()
    expect(last.style.display).toBe('block')
  })

  it('draws an icon again when the browser hands its canvas back empty', async () => {
    const { canvases, rowOf } = await column(4)
    for (let i = 0; i < 20; i++) frame()
    gpu.batches = []
    canvases[2].dispatchEvent(new Event('contextrestored'))
    for (let i = 0; i < 4; i++) frame()
    expect(gpu.batches.flat().map(({ canvas }) => rowOf(canvas))).toEqual([2])
  })

  it('tries again after a draw that failed, but not in every frame', async () => {
    gpu.dead = true
    const { canvases } = await column(3)
    for (let i = 0; i < 20; i++) frame()
    expect(gpu.batches).toHaveLength(1)
    expect(canvases[0].dataset.drawn).toBeUndefined()
    gpu.dead = false
    for (let i = 0; i < 70; i++) frame()
    expect(canvases.every((canvas) => canvas.dataset.drawn === '')).toBe(true)
  })
})
