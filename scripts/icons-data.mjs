#!/usr/bin/env node
// Builds the /icons page data from the icon set's vault checkout. The icons
// live only in the vault, so the output is gitignored, like the injected
// premium components. It runs in the dev and build chains right after
// inject-premium. The source, first that has icons/svg: ICONS_LOCAL_PATH (the
// icons/ folder), PREMIUM_LOCAL_PATH/icons, then the .icons-source copy inject keeps.
// With none it writes empty data, so the pages build and list no icons.
//
//   app/icons/_data/icons.generated.json    every icon: name, category, tags, isNew
//   app/icons/_data/Icon3D.tsx              the 3D style's runtime, or a stand-in that turns 3D off
//   public/icons-data/line.json             name -> inner SVG markup, the free style
//   .icons-data/<style>.json                the same for each paid style, served only to Premium
//                                           by app/icons/style-data/[style]/route.ts
//   public/icons-preview/<style>/<name>.png raster previews of the paid styles, no vectors
//   public/icons-preview/<style>/<name>.large.webp  the same at 640px, for the big preview stage
//   public/icons-preview/duotone/<weight>/...      Duotone at the other four weights
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { iconSourceCandidates } from './lib/icon-source.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const STYLES = { line: 'svg', duotone: 'svg-duotone', solid: 'svg-solid', 'solid-duotone': 'svg-solid-duotone' }
const PREVIEW_PX = 192
// The stage draws a preview up to about 300px; 640 keeps it sharp on a 2x screen.
const LARGE_PREVIEW_PX = 640
// Duotone previews at every weight but regular (the master); in step with ICON_WEIGHTS.
const PREVIEW_WEIGHTS = { thin: 0.7575, light: 1.13625, bold: 1.89375, extrabold: 2.2725 }
const dataFile = (style) => (style === 'line' ? join(ROOT, 'public/icons-data/line.json') : join(ROOT, `.icons-data/${style}.json`))

// Paid markup never stays public: drop the files earlier builds wrote there.
for (const style of Object.keys(STYLES)) if (style !== 'line') rmSync(join(ROOT, `public/icons-data/${style}.json`), { force: true })
rmSync(join(ROOT, 'public/icons-preview'), { recursive: true, force: true })
mkdirSync(join(ROOT, 'public/icons-data'), { recursive: true })
mkdirSync(join(ROOT, '.icons-data'), { recursive: true })

const SRC = iconSourceCandidates(ROOT).find((dir) => existsSync(join(dir, 'svg')))

// The 3D runtime is paid code, so it comes from the vault like the drawings. Joined so the leak guard skips this file.
const MARKER = ['AICANVAS', 'PREMIUM', 'DO', 'NOT', 'COMMIT'].join('-')
const RUNTIME_3D = join(ROOT, 'app/icons/_data/Icon3D.tsx')
mkdirSync(join(ROOT, 'app/icons/_data'), { recursive: true })
writeFileSync(join(ROOT, 'app/icons/_data/has-3d.json'), JSON.stringify(Boolean(SRC && existsSync(join(SRC, 'react/Icon3D.tsx')))))
if (SRC && existsSync(join(SRC, 'react/Icon3D.tsx'))) copyFileSync(join(SRC, 'react/Icon3D.tsx'), RUNTIME_3D)
else writeFileSync(RUNTIME_3D, `// ${MARKER} - built by scripts/icons-data.mjs, do not edit.
import type { HTMLAttributes } from 'react'

export type Icon3DWeight = 'thin' | 'light' | 'regular' | 'bold' | 'extrabold'
export type Icon3DMotion = 'load' | 'hover' | 'loop'
export type Icon3DStops = readonly [string, string, string, string]
export type Icon3DGradient = 'ocean' | 'violet' | 'gold' | 'sunset' | 'aurora' | 'pearl'
type Vec3 = [number, number, number]
export interface Icon3DProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'color' | 'children'> {
  size?: number
  weight?: Icon3DWeight
  gradient?: Icon3DGradient | Icon3DStops
  color?: string
  animate?: Icon3DMotion
  interactive?: boolean
  surface?: 'dark' | 'light'
}
export interface Draw3D {
  markup: string
  size: number
  stroke: number
  color: string
  gradient?: Icon3DStops | null
  yaw?: number
  pitch?: number
  light?: Vec3
  part?: readonly [number, number]
  shadow?: number
  softShadow?: boolean
  moving?: boolean
  dpr?: number
}
export const ICON_3D_GRADIENTS = {} as Record<Icon3DGradient, Icon3DStops>
export const REST_LIGHT: Vec3 = [0, 0, 1]
export const LOOP_MS = 0
export const padOf = (size: number) => size
export const isPrepared = (markup: string, size: number) => !markup && !size
export const drawIcon3D = (canvas: HTMLCanvasElement, look: Draw3D) => !canvas && !look
export const drawIcons3D = (jobs: readonly { canvas: HTMLCanvasElement; look: Draw3D }[]) => !jobs
export const prepare3D = () => Promise.resolve(false)
export const gpuBusy3D = (ms = 0) => ms < 0
export const onDensity = (changed: () => void) => () => void changed
export const placeCanvas = (canvas: HTMLCanvasElement, size: number, dpr = 1) => void [canvas, size, dpr]
export const poseAt = (motion: Icon3DMotion, ms: number) => ({ part: [0, 1] as readonly [number, number], yaw: 0, pitch: 0, light: REST_LIGHT, done: !motion || ms >= 0 })
export const pathPoints = (d: string): [number, number][][] => (d ? [] : [])
export const strokePieces = (markup: string): number[][] => (markup ? [] : [])
export function Icon3D(props: Icon3DProps & { markup: string }) {
  return <span className={props.className} />
}
`)

if (!SRC) {
  mkdirSync(join(ROOT, 'app/icons/_data'), { recursive: true })
  writeFileSync(join(ROOT, 'app/icons/_data/icons.generated.json'), '[]')
  for (const style of Object.keys(STYLES)) writeFileSync(dataFile(style), '{}')
  console.warn('icons-data: no icon source found, /icons builds empty')
  process.exit(0)
}

const metaOf = (name) => {
  const src = readFileSync(join(SRC, 'src', `${name}.mjs`), 'utf8')
  const m = src.match(/export const meta = (\{[^\n]*\})/)
  if (!m) throw new Error(`no meta line in ${name}.mjs`)
  return Function(`return (${m[1]})`)()
}

// New marks: new-icons.json, or batch-4.json in older icon sets
const newList = ['new-icons.json', 'batch-4.json'].map((f) => join(SRC, f)).find((f) => existsSync(f))
const fresh = new Set(newList ? JSON.parse(readFileSync(newList, 'utf8')).icons.map((i) => i.name) : [])
const names = readdirSync(join(SRC, 'svg')).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4)).sort()

const index = names.map((name) => {
  const { tags = [], category } = metaOf(name)
  return { name, category, tags, isNew: fresh.has(name) }
})

mkdirSync(join(ROOT, 'app/icons/_data'), { recursive: true })
writeFileSync(join(ROOT, 'app/icons/_data/icons.generated.json'), JSON.stringify(index))

// A missing sharp fails the build: without previews the paid styles would show blank.
const { default: sharp } = await import('sharp')
for (const [style, dir] of Object.entries(STYLES)) {
  const out = {}
  if (style !== 'line') mkdirSync(join(ROOT, `public/icons-preview/${style}`), { recursive: true })
  if (style === 'duotone') for (const w of Object.keys(PREVIEW_WEIGHTS)) mkdirSync(join(ROOT, `public/icons-preview/duotone/${w}`), { recursive: true })
  await Promise.all(names.map(async (name) => {
    const svg = readFileSync(join(SRC, dir, `${name}.svg`), 'utf8')
    out[name] = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s*\n\s*/g, '').trim()
    if (style === 'line') return
    // White on transparent: the page tints it through a CSS mask, so the colour picker still works.
    const white = svg.replaceAll('currentColor', '#fff')
    const render = async (svgText, dir) => {
      const at = (px) => Buffer.from(svgText.replace(/width="24" height="24"/, `width="${px}" height="${px}"`))
      await sharp(at(PREVIEW_PX)).png({ compressionLevel: 9 }).toFile(join(dir, `${name}.png`))
      await sharp(at(LARGE_PREVIEW_PX)).webp({ lossless: true }).toFile(join(dir, `${name}.large.webp`))
    }
    await render(white, join(ROOT, `public/icons-preview/${style}`))
    if (style !== 'duotone') return
    for (const [weight, width] of Object.entries(PREVIEW_WEIGHTS)) {
      await render(white.replace(/stroke-width="[\d.]+"/, `stroke-width="${width}"`), join(ROOT, `public/icons-preview/duotone/${weight}`))
    }
  }))
  writeFileSync(dataFile(style), JSON.stringify(Object.fromEntries(names.map((name) => [name, out[name]]))))
}
console.log(`icons-data: ${names.length} icons, ${Object.keys(STYLES).length} styles, ${names.length * 3} paid previews`)
