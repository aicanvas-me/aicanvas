import type { Gradient } from './gradients'
import { drawIcon3D, drawIcons3D, gpuBusy3D, isPrepared, onDensity, placeCanvas, prepare3D, REST_LIGHT, type Draw3D } from '../_data/Icon3D'

// Draws a grid's 3D icons and lights them: the cursor is a small lamp, and only the
// icon under it and its close neighbours turn towards it.

export type Look3D = Pick<Draw3D, 'markup' | 'size' | 'stroke' | 'color'> & { gradient: Gradient | null; dark: boolean }

type Item = {
  tile: Element
  grid: Element
  canvas: HTMLCanvasElement
  next: Look3D
  shown: Look3D | null
  // when the next look may be drawn, Infinity once it is
  due: number
  lit: number
  showing: boolean
  // the tile inside its grid
  left: number
  top: number
  side: number
}
type Job = { item: Item; x: number; y: number; lit: number; reach: number; far: number }

const WAVE_SPEED = 2.4
// A canvas this close to the screen is a layer; farther ones are drawn but hidden.
const MARGIN = 160
// A batch may still run in the next frame; an older one means the GPU falls behind.
const LATE_MS = 25
const REST_MS = 120
const RETRY_MS = 1000
// Page speed, px a ms, where icons under the cursor begin to rest; at twice this all do.
const RUSH = 1.5
const GLOW = 128
// How fast the lamp follows the cursor, lights up and goes out, in ms: over 50 it trails.
const FOLLOW = 22
const LIGHT_UP = 40
const GO_OUT = 140
const FRAME = 16
const ease = (dt: number, time: number) => 1 - Math.exp(-dt / time)

/** On screen first, then what the scroll brings (`flow` above 0 is down), then the rest. */
export function inOrder<T extends { y: number; far: number; item: { due: number } }>(waiting: T[], flow: number): T[] {
  const wait = ({ y, far }: T) => (far > 0 && flow !== 0 && y > 0 !== flow > 0 ? far + 1e5 : far)
  return waiting.sort((a, b) => wait(a) - wait(b) || (flow ? (b.y - a.y) * flow : a.item.due - b.item.due))
}

export class Lamp {
  private items = new Set<Item>()
  private tops = new Map<Element, number>()
  private glow: HTMLCanvasElement | null = null
  private glowInk = ''
  private glowDrawn = ''
  private at = { x: 0, y: 0, on: 0 }
  private goal = { x: 0, y: 0, on: 0 }
  // where the last press was: a new look spreads from there
  private origin = { x: 0, y: 0 }
  private waveUntil = 0
  private restUntil = 0
  private frame = 0
  // nothing is drawn before the compiler is done
  private open = false
  private last = 0
  private moved = false
  // after a pause the lamp starts with a normal frame, for a long one would make it jump
  private rested = true
  // 1, and 0 while the page rushes past
  private calm = 1
  private stale = new Set<Element>()
  // how many icons one frame may draw, learned from how long this computer takes
  private budget = 12
  private took = 0
  private cut = false
  private dpr = devicePixelRatio
  private unwatch = () => {}
  private still = matchMedia('(prefers-reduced-motion: reduce)').matches
  private touch = matchMedia('(hover: none)').matches

  constructor() {
    prepare3D().then((can) => can && this.begin(performance.now()), () => {})
  }

  /** The next icons to appear do so as a wave from this point. */
  startWave(x: number, y: number) {
    this.origin = { x, y }
    this.waveUntil = performance.now() + 500
  }

  add(tile: Element, canvas: HTMLCanvasElement, look: Look3D) {
    const item: Item = { tile, grid: tile.parentElement!, canvas, next: look, shown: null, due: 0, lit: 0, showing: false, left: 0, top: 0, side: 0 }
    item.due = performance.now() < this.waveUntil ? this.delay(item) : 0
    if (!this.items.size) this.listen()
    this.items.add(item)
    this.stale.add(tile.parentElement!)
    // after a GPU crash the browser hands every canvas back empty
    const redraw = () => {
      item.due = Math.min(item.due, performance.now())
      this.wake()
    }
    canvas.addEventListener('contextrestored', redraw)
    this.wake()
    return {
      update: (next: Look3D) => {
        const was = item.next
        if (was === next) return
        item.next = next
        const now = performance.now()
        const recoloured = was.color !== next.color || was.gradient !== next.gradient || was.dark !== next.dark
        item.due = recoloured && item.shown ? this.delay(item) : Math.min(item.due, now)
        this.restUntil = now + REST_MS
        this.wake()
      },
      remove: () => {
        canvas.removeEventListener('contextrestored', redraw)
        this.items.delete(item)
        this.stale.add(item.grid)
        // the tiles that stay move up
        if (this.items.size) return this.wake()
        this.stale.clear()
        this.tops.clear()
        this.unlisten()
      },
    }
  }

  setGlow(glow: HTMLCanvasElement | null, dark = false) {
    this.glow = glow
    this.glowDrawn = ''
    this.glowInk = dark ? '244 244 250 / 0.08' : '255 255 255 / 0.5'
  }

  private delay(item: Item) {
    const box = item.tile.getBoundingClientRect()
    const away = Math.hypot(box.left + box.width / 2 - this.origin.x, box.top + box.height / 2 - this.origin.y)
    return performance.now() + (this.still ? 0 : away / WAVE_SPEED)
  }

  private listen() {
    if (!this.touch) {
      window.addEventListener('pointermove', this.onMove)
      document.documentElement.addEventListener('pointerleave', this.onLeave)
    }
    window.addEventListener('pointerdown', this.onPress, true)
    // capture: the page scrolls inside its own column, and scroll does not bubble
    window.addEventListener('scroll', this.onScroll, { capture: true, passive: true })
    this.dpr = devicePixelRatio
    window.addEventListener('resize', this.onResize)
    this.unwatch = onDensity(this.onResize)
  }

  private unlisten() {
    cancelAnimationFrame(this.frame)
    this.frame = 0
    this.at.on = this.goal.on = 0
    this.calm = 1
    this.cover(false)
    this.shine()
    window.removeEventListener('pointermove', this.onMove)
    document.documentElement.removeEventListener('pointerleave', this.onLeave)
    window.removeEventListener('pointerdown', this.onPress, true)
    window.removeEventListener('scroll', this.onScroll, { capture: true })
    window.removeEventListener('resize', this.onResize)
    this.unwatch()
  }

  private onMove = (event: PointerEvent) => {
    if (!this.at.on) Object.assign(this.at, { x: event.clientX, y: event.clientY })
    const inside = event.target instanceof Element && event.target.closest('[data-lamp-area]') !== null
    this.goal = { x: event.clientX, y: event.clientY, on: inside ? 1 : 0 }
    this.moved = true
    this.wake()
  }

  private onLeave = () => {
    this.goal.on = 0
    this.wake()
  }

  private onPress = (event: PointerEvent) => {
    this.origin = { x: event.clientX, y: event.clientY }
  }

  private onScroll = () => {
    this.moved = true
    this.wake()
  }

  private onResize = () => {
    for (const { grid } of this.items) this.stale.add(grid)
    if (this.dpr !== devicePixelRatio) for (const item of this.items) item.due = Math.min(item.due, performance.now())
    this.dpr = devicePixelRatio
    this.onScroll()
  }

  private wake() {
    if (!this.frame) this.frame = requestAnimationFrame(this.tick)
  }

  // Tiles keep their place in their grid until one comes or goes or the window changes.
  private measure() {
    const tops = new Map<Element, number>()
    const from = new Map([...this.stale].map((grid) => [grid, grid.getBoundingClientRect()]))
    for (const item of this.items) {
      tops.set(item.grid, this.tops.get(item.grid) ?? NaN)
      const grid = from.get(item.grid)
      if (!grid) continue
      const box = item.tile.getBoundingClientRect()
      Object.assign(item, { left: box.left - grid.left, top: box.top - grid.top, side: box.width })
    }
    this.tops = tops
    this.stale.clear()
  }

  // The first wave starts with its nearest icon, for the compiler took its time already.
  private begin(now: number) {
    this.open = true
    const dues = [...this.items].map((item) => (item.due = this.waveUntil ? this.delay(item) : 0))
    const early = Math.min(...dues) - now
    for (const item of this.items) item.due -= early
    if (this.waveUntil) this.waveUntil = now + 500
    if (this.items.size) this.wake()
  }

  private tick = (now: number) => {
    this.frame = 0
    if (!this.open) return
    const dt = Math.min(60, now - this.last)
    this.last = now
    const { at } = this
    const { x: wasX, y: wasY, on: wasOn } = at
    let busy = this.glide(this.rested ? FRAME : dt)
    const lamp = this.moved || at.x !== wasX || at.y !== wasY || at.on !== wasOn

    if (this.stale.size) this.measure()
    let flow = 0
    const grids = new Map<Element, DOMRect>()
    for (const [grid, top] of this.tops) {
      const box = grid.getBoundingClientRect()
      grids.set(grid, box)
      flow ||= top - box.top || 0
      this.tops.set(grid, box.top)
    }
    // two frames can carry the same time
    const calm = Math.max(0, Math.min(1, 2 - Math.abs(flow) / Math.max(1, dt) / RUSH))
    this.calm = Math.abs(calm - this.calm) < 0.02 ? calm : this.calm + (calm - this.calm) * ease(dt, 60)
    if (this.calm < 1) busy = true
    this.cover(this.calm === 0)

    const jobs: Job[] = []
    const waiting: Job[] = []
    for (const item of this.items) {
      const grid = grids.get(item.grid)!
      const [x, top] = [grid.left + item.left + item.side / 2, grid.top + item.top]
      const y = top + item.side / 2 - 10
      const far = Math.max(0, -top - item.side, top - innerHeight)
      // every shown canvas is a layer the browser stacks on each frame, so far ones are hidden
      const showing = far < MARGIN + (y > 0 === flow > 0 ? Math.abs(flow) * 2 : 0)
      if (item.showing !== showing) {
        item.showing = showing
        item.canvas.style.display = showing ? 'block' : 'none'
      }
      const reach = item.side * 1.25
      const near = at.on && Math.max(0, 1 - Math.hypot(at.x - x, at.y - y) / reach)
      const lit = near * near * (3 - 2 * near) * at.on * this.calm
      if (item.due <= now) {
        // a slider redraws what is in sight; the rest follows once it stops
        if (far === 0 || now >= this.restUntil || !item.shown) waiting.push({ item, x, y, lit, reach, far })
        else busy = true
      } else {
        if (item.due < Infinity) busy = true
        if (item.shown && (lit > 0 || item.lit > 0) && (lamp || lit !== item.lit)) jobs.push({ item, x, y, lit, reach, far })
      }
    }
    this.moved = false

    const late = gpuBusy3D(LATE_MS)
    if (late || this.took > 12) this.budget = Math.max(6, this.budget * 0.7)
    else if (this.cut && this.took < 8 && !gpuBusy3D()) this.budget = Math.min(64, this.budget * 1.3)
    this.cut = false
    if (waiting.length) busy = true
    if (!late) {
      let spent = jobs.length
      for (const job of inOrder(waiting, flow)) {
        if ((this.cut = spent >= this.budget)) break
        const { item } = job
        // an icon's first draw also builds its distance map
        spent += isPrepared(item.next.markup, item.next.size) ? 1 : 2
        item.shown = item.next
        item.due = Infinity
        jobs.push(job)
      }
    }
    if (lamp) this.shine()
    const from = performance.now()
    if (jobs.length && !this.draw(jobs)) busy = true
    this.took = performance.now() - from
    this.rested = !busy
    if (busy) this.wake()
  }

  // The glow's box takes the cursor, so tiles that rush past do not flash their hover.
  private cover(on: boolean) {
    const box = this.glow?.parentElement
    if (box && !this.touch) box.style.pointerEvents = on ? 'auto' : ''
  }

  private glide(dt: number) {
    const { at, goal } = this
    let moving = false
    for (const key of ['x', 'y', 'on'] as const) {
      const gap = goal[key] - at[key]
      const time = key !== 'on' ? FOLLOW : gap > 0 ? LIGHT_UP : GO_OUT
      if (Math.abs(gap) > (key === 'on' ? 0.004 : 0.3)) {
        at[key] += gap * (this.still ? 1 : ease(dt, time))
        moving = true
      } else at[key] = goal[key]
    }
    return moving
  }

  // Drawn, not moved: a moving element makes the browser stack every layer again.
  private shine() {
    const { glow, at } = this
    const context = glow?.getContext('2d')
    if (!glow || !context) return
    glow.style.visibility = at.on ? 'visible' : 'hidden'
    if (!at.on) return
    const box = glow.getBoundingClientRect()
    const [width, height] = [Math.round(box.width), Math.round(box.height)]
    const [x, y] = [at.x - box.left, at.y - box.top]
    // a scroll leaves it where it is
    const drawn = [x, y, at.on, width, height, this.glowInk].join()
    if (drawn === this.glowDrawn) return
    this.glowDrawn = drawn
    if (glow.width !== width || glow.height !== height) Object.assign(glow, { width, height })
    const light = context.createRadialGradient(x, y, 0, x, y, GLOW)
    light.addColorStop(0, `rgb(${this.glowInk})`)
    light.addColorStop(1, `rgb(${this.glowInk.replace(/[\d.]+$/, '0')})`)
    context.clearRect(0, 0, width, height)
    context.globalAlpha = at.on
    context.fillStyle = light
    context.fillRect(x - GLOW, y - GLOW, 2 * GLOW, 2 * GLOW)
  }

  private draw(jobs: Job[]) {
    const batch = jobs.map((job) => ({ canvas: job.item.canvas, look: this.lookOf(job) }))
    const all = drawIcons3D(batch)
    batch.forEach(({ canvas, look }, i) => {
      if (!all && !drawIcon3D(canvas, look)) {
        jobs[i].item.due = performance.now() + RETRY_MS
        return
      }
      // placed with its pixels, so an icon that waits for its turn is never stretched
      placeCanvas(canvas, look.size)
      if (canvas.dataset.drawn === undefined) canvas.dataset.drawn = ''
    })
    return all
  }

  private lookOf({ item, x, y, lit, reach }: Job): Draw3D {
    const { dark, ...look } = item.shown!
    const [dx, dy] = [this.at.x - x, this.at.y - y]
    const far = Math.max(150, look.size)
    const aim = [dx / far - 0.25, -dy / far + 0.5, 0.8]
    const length = Math.hypot(...aim)
    const turn = this.still ? 0 : lit * 1.15
    // steep in the middle, so a small move shows, and level towards the edge
    const lean = (away: number) => 0.55 * Math.tanh((away / reach) * 4) * turn
    item.lit = lit
    const mix = (k: 0 | 1 | 2) => REST_LIGHT[k] + (aim[k] / length - REST_LIGHT[k]) * lit
    return {
      ...look,
      light: [mix(0), mix(1), mix(2)],
      yaw: lean(dx),
      pitch: lean(dy),
      shadow: dark ? 0.7 : 0.12,
      softShadow: !dark,
    }
  }
}

let shared: Lamp | null = null
export const gridLamp = () => (shared ??= new Lamp())
