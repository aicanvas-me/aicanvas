import type { Gradient } from './gradients'
import { drawIcon3D, REST_LIGHT, type Draw3D } from '../_data/Icon3D'

// Draws a grid's 3D icons and lights them: the cursor is a small lamp, and only the
// icon under it and its close neighbours turn towards it.

export type Look3D = Pick<Draw3D, 'markup' | 'size' | 'stroke' | 'color'> & { gradient: Gradient | null; dark: boolean }

type Item = {
  tile: Element
  canvas: HTMLCanvasElement
  next: Look3D
  shown: Look3D | null
  // when the next look may be drawn, Infinity once it is
  due: number
  lit: number
  showing: boolean
}

const WAVE_SPEED = 2.4
// A canvas this close to the screen is a layer; farther ones are drawn but hidden.
const MARGIN = 160
const ease = (dt: number, time: number) => 1 - Math.exp(-dt / time)

export class Lamp {
  private items = new Set<Item>()
  private prepared = new Set<string>()
  private glow: HTMLElement | null = null
  private at = { x: 0, y: 0, on: 0 }
  private goal = { x: 0, y: 0, on: 0 }
  // where the last press was: a new look spreads from there
  private origin = { x: 0, y: 0 }
  private waveUntil = 0
  private frame = 0
  private last = 0
  private moved = false
  // how many icons this computer redraws in one frame, learned as it runs
  private budget = 20
  private pace = 16.7
  private still = matchMedia('(prefers-reduced-motion: reduce)').matches
  private touch = matchMedia('(hover: none)').matches

  /** The next icons to appear do so as a wave from this point. */
  startWave(x: number, y: number) {
    this.origin = { x, y }
    this.waveUntil = performance.now() + 500
  }

  add(tile: Element, canvas: HTMLCanvasElement, look: Look3D) {
    const item: Item = { tile, canvas, next: look, shown: null, due: 0, lit: 0, showing: false }
    item.due = performance.now() < this.waveUntil ? this.delay(item) : 0
    if (!this.items.size) this.listen()
    this.items.add(item)
    this.wake()
    return {
      update: (next: Look3D) => {
        const was = item.next
        if (was === next) return
        item.next = next
        const recoloured = was.color !== next.color || was.gradient !== next.gradient || was.dark !== next.dark
        item.due = recoloured && item.shown ? this.delay(item) : Math.min(item.due, performance.now())
        this.wake()
      },
      remove: () => {
        this.items.delete(item)
        if (!this.items.size) this.unlisten()
      },
    }
  }

  setGlow(glow: HTMLElement | null) {
    this.glow = glow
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
    window.addEventListener('resize', this.onResize)
  }

  private unlisten() {
    cancelAnimationFrame(this.frame)
    this.frame = 0
    this.at.on = this.goal.on = 0
    window.removeEventListener('pointermove', this.onMove)
    document.documentElement.removeEventListener('pointerleave', this.onLeave)
    window.removeEventListener('pointerdown', this.onPress, true)
    window.removeEventListener('scroll', this.onScroll, { capture: true })
    window.removeEventListener('resize', this.onResize)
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
    for (const item of this.items) item.due = Math.min(item.due, performance.now())
    this.onScroll()
  }

  private wake() {
    if (!this.frame) this.frame = requestAnimationFrame(this.tick)
  }

  private tick = (now: number) => {
    this.frame = 0
    const dt = Math.min(60, now - this.last)
    this.last = now
    let busy = this.glide(dt)
    const { at } = this

    const seen: { item: Item; x: number; y: number; cell: number; far: number }[] = []
    for (const item of this.items) {
      // the tile, not the canvas: measuring inside content-visibility forces its layout
      const box = item.tile.getBoundingClientRect()
      const far = Math.max(0, -box.bottom, box.top - window.innerHeight)
      seen.push({ item, x: box.left + box.width / 2, y: box.top + box.height / 2 - 10, cell: box.width, far })
    }
    const glow = this.glow?.parentElement?.getBoundingClientRect()
    // every shown canvas is a layer the browser stacks on each frame, so far ones are hidden
    for (const { item, far } of seen) {
      const showing = far < MARGIN
      if (item.showing === showing) continue
      item.showing = showing
      item.canvas.style.display = showing ? 'block' : 'none'
    }

    const jobs: { item: Item; x: number; y: number; lit: number; reach: number; far: number }[] = []
    const waiting: typeof jobs = []
    for (const { item, x, y, cell, far } of seen) {
      const reach = cell * 1.25
      const near = Math.max(0, 1 - Math.hypot(at.x - x, at.y - y) / reach)
      const lit = near * near * (3 - 2 * near) * at.on
      if (item.due <= now) waiting.push({ item, x, y, lit, reach, far })
      else {
        if (item.due < Infinity) busy = true
        if (item.shown && (lit > 0 || item.lit > 0) && (busy || this.moved || lit !== item.lit)) jobs.push({ item, x, y, lit, reach, far })
      }
    }
    this.moved = false
    if (this.glow && glow) {
      this.glow.style.opacity = String(at.on)
      this.glow.style.transform = `translate(${at.x - glow.left}px, ${at.y - glow.top}px)`
    }

    for (const job of jobs) this.paint(job)
    let spent = jobs.length
    // what is on screen first, then what the next scroll will bring in
    waiting.sort((a, b) => a.far - b.far || a.item.due - b.item.due)
    for (const job of waiting) {
      if (spent >= this.budget) {
        busy = true
        break
      }
      const { item } = job
      // an icon's first draw also builds its distance map, about three times the work
      spent += this.prepared.has(item.next.markup) ? 1 : 3
      this.prepared.add(item.next.markup)
      item.shown = item.next
      item.due = Infinity
      this.paint(job)
      busy = true
    }
    if (spent > 5) {
      this.pace += (dt - this.pace) * 0.1
      const step = this.pace > 24 ? -0.5 : this.pace < 18.5 ? 0.25 : 0
      this.budget = Math.max(12, Math.min(48, this.budget + step))
    }
    if (busy) this.wake()
  }

  private glide(dt: number) {
    const { at, goal } = this
    let moving = false
    for (const key of ['x', 'y', 'on'] as const) {
      const gap = goal[key] - at[key]
      if (Math.abs(gap) > (key === 'on' ? 0.004 : 0.3)) {
        at[key] += gap * (this.still ? 1 : ease(dt, key === 'on' ? 140 : 70))
        moving = true
      } else at[key] = goal[key]
    }
    return moving
  }

  private paint({ item, x, y, lit, reach }: { item: Item; x: number; y: number; lit: number; reach: number }) {
    const { dark, ...look } = item.shown!
    const [dx, dy] = [this.at.x - x, this.at.y - y]
    const far = Math.max(150, look.size)
    const aim = [dx / far - 0.25, -dy / far + 0.5, 0.8]
    const length = Math.hypot(...aim)
    const turn = this.still ? 0 : lit * 1.15
    const lean = (away: number) => Math.max(-1, Math.min(1, (away / reach) * 1.5)) * turn
    item.lit = lit
    const mix = (k: 0 | 1 | 2) => REST_LIGHT[k] + (aim[k] / length - REST_LIGHT[k]) * lit
    const drawn = drawIcon3D(item.canvas, {
      ...look,
      light: [mix(0), mix(1), mix(2)],
      yaw: lean(dx),
      pitch: lean(dy),
      shadow: dark ? 0.7 : 0.12,
      softShadow: !dark,
    })
    if (drawn) item.canvas.dataset.drawn = ''
  }
}

let shared: Lamp | null = null
export const gridLamp = () => (shared ??= new Lamp())
