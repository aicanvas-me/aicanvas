import { DEFAULT_VIEW_3D, GRADIENTS, gradientId, MOTIONS, type View3D } from './gradients'
import { ICON_STYLES, ICON_WEIGHTS, type IconWeight } from './icon-utils'
import type { IconStyle } from './types'

// The look of an icon as a query string, so the overview's choices carry into
// the icon page and the icon page's URL can be shared as it looks.

export type IconSettings = {
  style: IconStyle
  size: number
  weight: IconWeight
  /** The picked colour, or null for the theme's own ink. */
  colour: string | null
}

// The icon page's Size slider range.
export const SIZE_MIN = 16
export const SIZE_MAX = 72
export const SIZE_STEP = 4
// Below this the 3D look is lost.
export const SIZE_MIN_3D = 24
/** The size a style shows; a smaller pick comes back once the icon is flat again. */
export const sizeFor = (style: IconStyle, size: number) => (style === '3d' ? Math.max(SIZE_MIN_3D, size) : size)
// The one form the colour picker hands out: six uppercase hex digits.
const COLOUR = /^#[0-9A-F]{6}$/

const snap = (value: number, min: number, max: number, step: number) =>
  Math.min(max, Math.max(min, min + Math.round((value - min) / step) * step))

const toNumber = (raw: string | null) => {
  if (raw === null || raw.trim() === '') return null
  const value = Number(raw)
  return Number.isFinite(value) ? value : null
}

/** Only what differs from `defaults` goes in; nothing differing gives ''. */
export function toIconQuery(settings: IconSettings, defaults: IconSettings): string {
  const params = new URLSearchParams()
  if (settings.style !== defaults.style) params.set('style', settings.style)
  if (settings.size !== defaults.size) params.set('size', String(Math.round(settings.size)))
  if (settings.weight !== defaults.weight) params.set('weight', settings.weight)
  if (settings.colour !== defaults.colour && settings.colour !== null) params.set('colour', settings.colour)
  const query = params.toString()
  return query ? `?${query}` : ''
}

/** Reads back only the keys that hold a valid value; anything else is dropped. */
export function fromIconQuery(search: string): Partial<IconSettings> {
  const params = new URLSearchParams(search)
  const settings: Partial<IconSettings> = {}

  const style = ICON_STYLES.find((candidate) => candidate.id === params.get('style'))
  if (style) settings.style = style.id

  const size = toNumber(params.get('size'))
  if (size !== null) settings.size = snap(size, SIZE_MIN, SIZE_MAX, SIZE_STEP)

  const weight = ICON_WEIGHTS.find((candidate) => candidate.id === params.get('weight'))
  if (weight) settings.weight = weight.id

  const colour = params.get('colour')
  if (colour !== null && COLOUR.test(colour)) settings.colour = colour

  return settings
}

// Beside IconSettings, not in it: only the 3D style has a gradient and a motion.
const PLAIN = 'none'

/** Adds what the 3D style shows to a look query, as in `?style=3d&gradient=gold`. */
export function add3DQuery(query: string, style: IconStyle, { gradient, motion }: View3D): string {
  if (style !== '3d') return query
  const params = new URLSearchParams(query)
  if (gradient !== DEFAULT_VIEW_3D.gradient) params.set('gradient', gradientId(gradient) ?? PLAIN)
  if (motion !== DEFAULT_VIEW_3D.motion) params.set('motion', motion ?? PLAIN)
  return `?${params}`
}

export function from3DQuery(search: string): View3D {
  const params = new URLSearchParams(search)
  const [gradient, motion] = [params.get('gradient'), params.get('motion')]
  return {
    gradient: gradient === PLAIN ? null : (GRADIENTS.find(({ stops }) => gradientId(stops) === gradient)?.stops ?? DEFAULT_VIEW_3D.gradient),
    motion: motion === PLAIN ? null : (MOTIONS.find(({ id }) => id === motion)?.id ?? DEFAULT_VIEW_3D.motion),
  }
}
