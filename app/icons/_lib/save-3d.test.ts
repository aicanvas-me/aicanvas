import { crc32, deflateSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { animatedPng, animatedWebp } from './save-3d'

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

describe('animatedPng', () => {
  const part = (id: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(id), data])
    const [length, check] = [Buffer.alloc(4), Buffer.alloc(4)]
    length.writeUInt32BE(data.length)
    check.writeUInt32BE(crc32(body))
    return Buffer.concat([length, body, check])
  }
  const picture = (red: number) => {
    const header = Buffer.from([0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0])
    return new Uint8Array(Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', header), part('IDAT', deflateSync(Buffer.from([0, red, 0, 0, 255]))), part('IEND', Buffer.alloc(0))]))
  }

  it('puts the frames in one file, numbered in order, with every checksum right', () => {
    const file = Buffer.from(animatedPng([picture(10), picture(20), picture(30)], 1, 50, 0))
    const ids: string[] = []
    const order: number[] = []
    for (let at = 8; at < file.length; ) {
      const length = file.readUInt32BE(at)
      const id = file.toString('latin1', at + 4, at + 8)
      expect(file.readUInt32BE(at + 8 + length)).toBe(crc32(file.subarray(at + 4, at + 8 + length)))
      if (id === 'fcTL' || id === 'fdAT') order.push(file.readUInt32BE(at + 8))
      ids.push(id)
      at += 12 + length
    }
    expect(ids).toEqual(['IHDR', 'acTL', 'fcTL', 'IDAT', 'fcTL', 'fdAT', 'fcTL', 'fdAT', 'IEND'])
    expect(order).toEqual([0, 1, 2, 3, 4])
  })
})
