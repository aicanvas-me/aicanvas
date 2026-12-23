import type { poseAt } from '../_data/Icon3D'
import type { Motion3D, Gradient } from './gradients'
import { weightStroke, type IconWeight } from './icon-utils'
import { saveBlob } from './save-blob'

export type Look3DFile = { markup: string; weight: IconWeight; colour: string; gradient: Gradient | null }

const toBlob = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob && blob.type === type ? resolve(blob) : reject(new Error(`This browser cannot write ${type}`))), type, quality),
  )

// One square frame: the icon without its shadow, its turn kept inside the edges.
async function painter({ markup, weight, colour, gradient }: Look3DFile, side: number, fill: number) {
  const { drawIcon3D } = await import('../_data/Icon3D')
  const drawing = document.createElement('canvas')
  return (pose: Partial<ReturnType<typeof poseAt>> = {}) => {
    const frame = document.createElement('canvas')
    frame.width = frame.height = side
    const context = frame.getContext('2d')
    const size = Math.round(side * fill)
    if (!context || !drawIcon3D(drawing, { markup, size, stroke: weightStroke(weight), color: colour, gradient, shadow: 0, dpr: 1, ...pose })) {
      throw new Error('The icon could not be drawn')
    }
    const inset = (side - drawing.width) / 2
    context.drawImage(drawing, inset, inset)
    return frame
  }
}

export async function save3DPng(name: string, look: Look3DFile, side = 1024) {
  const paint = await painter(look, side, 0.86)
  saveBlob(await toBlob(paint(), 'image/png'), `${name}-3d-${side}.png`)
}

const FRAME_MS = 1000 / 30
const MOVING_SIDE = 512
// A PNG frame is several times larger than a WebP one, so Safari gets fewer and smaller frames.
const APNG_FRAME_MS = 1000 / 20
const APNG_SIDE = 384
// The browser encodes these side by side; more would hold more frames in memory.
const AT_ONCE = 8

/** A transparent animated WebP, which plays in a plain img tag everywhere. Safari cannot write WebP and gets an animated PNG. */
export async function save3DAnimation(name: string, look: Look3DFile, motion: Motion3D, onProgress?: (done: number) => void) {
  const { LOOP_MS, poseAt } = await import('../_data/Icon3D')
  const webp = await toBlob(document.createElement('canvas'), 'image/webp').then(() => true, () => false)
  const [side, frameMs, type] = webp ? [MOVING_SIDE, FRAME_MS, 'image/webp'] : [APNG_SIDE, APNG_FRAME_MS, 'image/png']
  const paint = await painter(look, side, 0.72)
  const poses = []
  for (let ms = 0; motion === 'loop' ? ms < LOOP_MS - 1 : !poses.at(-1)?.done; ms += frameMs) poses.push(poseAt(motion, ms))
  const frames: Uint8Array[] = []
  while (frames.length < poses.length) {
    const next = poses.slice(frames.length, frames.length + AT_ONCE)
    frames.push(...(await Promise.all(next.map(async (pose) => new Uint8Array(await (await toBlob(paint(pose), type, 0.85)).arrayBuffer())))))
    onProgress?.(frames.length / poses.length)
  }
  const loops = motion === 'loop' ? 0 : 1
  const file = webp ? animatedWebp(frames, side, frameMs, loops) : animatedPng(frames, side, frameMs, loops)
  saveBlob(new Blob([file as BlobPart], { type }), `${name}-3d-${motion}.${webp ? 'webp' : 'png'}`)
}

const bytes = (value: number, count: number) => Array.from({ length: count }, (_, i) => (value >> (8 * i)) & 255)

function chunk(id: string, data: Uint8Array | number[]): Uint8Array {
  const out = new Uint8Array(8 + data.length + (data.length % 2))
  out.set([...id].map((letter) => letter.charCodeAt(0)))
  out.set(bytes(data.length, 4), 4)
  out.set(data, 8)
  return out
}

function join(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((length, part) => length + part.length, 0))
  let at = 0
  for (const part of parts) {
    out.set(part, at)
    at += part.length
  }
  return out
}

/** Puts still WebP files into one moving file (the container of the WebP specification). `loops` 0 is forever. */
export function animatedWebp(frames: Uint8Array[], side: number, frameMs: number, loops: number): Uint8Array {
  let shown = 0
  const moving = frames.map((file, index) => {
    // each still's own picture chunks, without its file header
    const picture: Uint8Array[] = []
    const view = new DataView(file.buffer, file.byteOffset, file.byteLength)
    for (let at = 12; at + 8 <= file.length; ) {
      const id = String.fromCharCode(...file.subarray(at, at + 4))
      const length = view.getUint32(at + 4, true)
      const end = at + 8 + length + (length % 2)
      if (id === 'ALPH' || id === 'VP8 ' || id === 'VP8L') picture.push(file.subarray(at, end))
      at = end
    }
    // whole milliseconds that add up, so 30 frames last one second
    const until = Math.round((index + 1) * frameMs)
    const wait = until - shown
    shown = until
    // 2: replace the frame before instead of painting over it
    return chunk('ANMF', join([new Uint8Array([...bytes(0, 6), ...bytes(side - 1, 3), ...bytes(side - 1, 3), ...bytes(wait, 3), 2]), ...picture]))
  })
  const body = join([
    chunk('VP8X', [0x12, 0, 0, 0, ...bytes(side - 1, 3), ...bytes(side - 1, 3)]),
    chunk('ANIM', [...bytes(0, 4), ...bytes(loops, 2)]),
    ...moving,
  ])
  return join([chunk('RIFF', []).subarray(0, 4), new Uint8Array(bytes(body.length + 4, 4)), new Uint8Array([87, 69, 66, 80]), body])
}

function crc32(data: Uint8Array): number {
  let crc = ~0
  for (const byte of data) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
  }
  return ~crc >>> 0
}

const big = (value: number, count = 4) => bytes(value, count).reverse()

function pngChunk(id: string, data: Uint8Array | number[]): Uint8Array {
  const body = join([Uint8Array.from(id, (letter) => letter.charCodeAt(0)), Uint8Array.from(data)])
  return join([new Uint8Array(big(data.length)), body, new Uint8Array(big(crc32(body)))])
}

/** The same for PNG: one file whose frames follow each other (the APNG part of the PNG specification). */
export function animatedPng(frames: Uint8Array[], side: number, frameMs: number, loops: number): Uint8Array {
  const parts = [pngChunk('acTL', [...big(frames.length), ...big(loops)])]
  let header: Uint8Array | undefined
  let order = 0
  frames.forEach((file, index) => {
    parts.push(pngChunk('fcTL', [...big(order++), ...big(side), ...big(side), ...big(0), ...big(0), ...big(Math.round(frameMs), 2), ...big(1000, 2), 0, 0]))
    const view = new DataView(file.buffer, file.byteOffset, file.byteLength)
    for (let at = 8; at + 8 <= file.length; ) {
      const id = String.fromCharCode(...file.subarray(at + 4, at + 8))
      const length = view.getUint32(at)
      const data = file.subarray(at + 8, at + 8 + length)
      if (id === 'IHDR') header ??= data
      // the first frame is the picture a viewer without animation shows
      if (id === 'IDAT') parts.push(index === 0 ? pngChunk('IDAT', data) : pngChunk('fdAT', join([new Uint8Array(big(order++)), data])))
      at += 12 + length
    }
  })
  return join([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), pngChunk('IHDR', header!), ...parts, pngChunk('IEND', [])])
}
