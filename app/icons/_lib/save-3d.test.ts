import { describe, expect, it } from 'vitest'
import { animatedWebp } from './save-3d'

const text = (bytes: Uint8Array) => String.fromCharCode(...bytes)
const chunk = (id: string, data: number[]) => [...id].map((c) => c.charCodeAt(0)).concat(data.length, 0, 0, 0, data, data.length % 2 ? [0] : [])
// A still as a browser writes it: header, canvas size, alpha, picture.
const still = (picture: number[]) => {
  const body = [...chunk('VP8X', Array(10).fill(0)), ...chunk('ALPH', [7]), ...chunk('VP8 ', picture)]
  return new Uint8Array([...chunk('RIFF', []).slice(0, 4), body.length + 4, 0, 0, 0, ...[...'WEBP'].map((c) => c.charCodeAt(0)), ...body])
}

function chunks(file: Uint8Array, at = 12) {
  const view = new DataView(file.buffer, file.byteOffset, file.byteLength)
  const found: { id: string; data: Uint8Array }[] = []
  while (at < file.length) {
    const length = view.getUint32(at + 4, true)
    found.push({ id: text(file.subarray(at, at + 4)), data: file.subarray(at + 8, at + 8 + length) })
    at += 8 + length + (length % 2)
  }
  return found
}

describe('animatedWebp', () => {
  const file = animatedWebp([still([1, 2, 3]), still([4, 5]), still([6])], 512, 1000 / 30, 0)
  const parts = chunks(file)

  it('is one well-formed file: canvas, loop count, then every frame', () => {
    expect(text(file.subarray(0, 4)) + text(file.subarray(8, 12))).toBe('RIFFWEBP')
    expect(new DataView(file.buffer).getUint32(4, true)).toBe(file.length - 8)
    expect(parts.map(({ id }) => id)).toEqual(['VP8X', 'ANIM', 'ANMF', 'ANMF', 'ANMF'])
    expect([...parts[0].data]).toEqual([0x12, 0, 0, 0, 255, 1, 0, 255, 1, 0])
  })

  it('keeps each picture with its alpha, drops its own header, and adds up to 100 ms', () => {
    const frames = parts.slice(2).map(({ data }) => data)
    expect(chunks(frames[0], 16).map(({ id, data }) => [id, [...data]])).toEqual([['ALPH', [7]], ['VP8 ', [1, 2, 3]]])
    expect(frames.reduce((sum, data) => sum + data[12], 0)).toBe(100)
    expect(frames.every((data) => data[15] === 2)).toBe(true)
  })
})
