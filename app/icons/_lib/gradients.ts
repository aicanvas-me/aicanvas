// Apart from the renderer, so the page loads it only once 3D is picked. In step with
// ICON_3D_GRADIENTS in the 3D runtime (gradients.test.ts).

/** Bottom left colour, top right colour, edge light below, edge light above. */
export type Gradient = readonly [string, string, string, string]

export const GRADIENTS: { label: string; stops: Gradient }[] = [
  { label: 'Ocean', stops: ['#0A34F0', '#4FD8FF', '#00FFC2', '#8F3DFF'] },
  { label: 'Violet', stops: ['#4A22E0', '#B592FF', '#00E5D0', '#FF1FC8'] },
  { label: 'Gold', stops: ['#452608', '#F5C063', '#FF8A00', '#FFEBC2'] },
  { label: 'Sunset', stops: ['#FF2450', '#FFB020', '#7A1FFF', '#FF5A00'] },
  { label: 'Aurora', stops: ['#00906A', '#7CF0A8', '#3A3CFF', '#C8FF2E'] },
  { label: 'Pearl', stops: ['#8FA2FF', '#FFF4FB', '#00C8FF', '#FF4FCB'] },
]

/** The name the 3D icons take a preset by, or undefined for a plain colour. */
export const gradientId = (gradient: Gradient | null) => GRADIENTS.find(({ stops }) => stops === gradient)?.label.toLowerCase()

export type Motion3D = 'load' | 'hover' | 'loop'
export const MOTIONS: { id: Motion3D; label: string }[] = [
  { id: 'load', label: 'On load' },
  { id: 'hover', label: 'On hover' },
  { id: 'loop', label: 'Loop' },
]

/** What only the 3D style has. No gradient means the icon's own colour, no motion a still icon. */
export type View3D = { gradient: Gradient | null; motion: Motion3D | null }

/** What 3D starts in. */
export const DEFAULT_VIEW_3D: View3D = { gradient: GRADIENTS[0].stops, motion: 'load' }

export const gradientCss = ([from, to, below, above]: Gradient) =>
  `linear-gradient(45deg, ${below}, ${from} 28%, ${to} 74%, ${above})`
