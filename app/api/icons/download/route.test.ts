import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it, expect, vi, beforeEach } from 'vitest'

const reads = vi.hoisted(() => ({ count: 0 }))
vi.mock('node:fs/promises', async (original) => {
  const fs = await original<typeof import('node:fs/promises')>()
  return { ...fs, readFile: (...args: Parameters<typeof fs.readFile>) => (reads.count++, fs.readFile(...args)) }
})
vi.mock('@/app/lib/entitlement', () => ({ getEntitlement: vi.fn() }))
vi.mock('@/app/icons/_lib/zip-export', () => ({
  buildIconZip: vi.fn(async () => new Uint8Array([80, 75, 5, 6])),
  buildAllStylesZip: vi.fn(async () => new Uint8Array([80, 75, 5, 6])),
  zipFileName: (style: string, format: string) => `aicanvas-icons-${style}-${format}.zip`,
}))

import { POST } from './route'
import { getEntitlement } from '@/app/lib/entitlement'
import { buildAllStylesZip, buildIconZip } from '@/app/icons/_lib/zip-export'
import { HAS_3D, ICON_STYLES } from '@/app/icons/_lib/icon-utils'

const entitlement = vi.mocked(getEntitlement)
const build = vi.mocked(buildIconZip)
const buildAll = vi.mocked(buildAllStylesZip)
const SETTINGS = { style: 'solid', format: 'svg', size: 24, weight: 'regular', colour: null }
const post = (body: unknown) =>
  POST(new Request('https://aicanvas.me/api/icons/download', { method: 'POST', body: JSON.stringify(body) }))

beforeEach(() => {
  entitlement.mockReset()
  build.mockClear()
  buildAll.mockClear()
  reads.count = 0
})

// The ZIP build and the category narrowing read the icon set the vault builds;
// the 401, 403 and 503 gates do not, and they are the cases worth running in CI.
const iconsBuilt = existsSync(join(process.cwd(), 'registry-data', 'icons-solid.json'))
const itIcons = it.runIf(iconsBuilt)

describe('POST /api/icons/download', () => {
  it('refuses a signed-out caller with 401 and a free account with 403, building nothing', async () => {
    entitlement.mockResolvedValue({ tier: 'anonymous', userId: null })
    expect((await post(SETTINGS)).status).toBe(401)
    entitlement.mockResolvedValue({ tier: 'free', userId: 'u1' })
    for (const style of ['line', 'solid', '3d', 'all-styles']) expect((await post({ ...SETTINGS, style })).status).toBe(403)
    expect(build).not.toHaveBeenCalled()
    expect(buildAll).not.toHaveBeenCalled()
  })

  it('answers 503, never a grant, when the subscription read fails', async () => {
    entitlement.mockRejectedValue(new Error('db down'))
    expect((await post(SETTINGS)).status).toBe(503)
    expect(build).not.toHaveBeenCalled()
  })

  itIcons('builds the ZIP for Premium with the paid markup and an attachment name, never shared-cached', async () => {
    entitlement.mockResolvedValue({ tier: 'premium', userId: 'u2' })
    const res = await post(SETTINGS)
    expect(res.status).toBe(200)
    expect(res.headers.get('Content-Disposition')).toBe('attachment; filename="aicanvas-icons-solid-svg.zip"')
    expect(res.headers.get('Cache-Control')).toBe('private, no-store')
    const input = build.mock.calls[0][0]
    expect(input.names.length).toBeGreaterThan(0)
    expect(input.markup[input.names[0]]).toBeTruthy()
  })

  itIcons('narrows to a category and hands React the shipped registry files', async () => {
    entitlement.mockResolvedValue({ tier: 'premium', userId: 'u2' })
    await post({ ...SETTINGS, format: 'react', style: 'duotone', category: 'arrows' })
    const input = build.mock.calls[0][0]
    expect(input.names.length).toBeLessThan(100)
    expect(Object.keys(input.react.files)).toEqual(input.names.map((name) => `${name}-duotone.tsx`))
    expect(input.react.base).toContain('createIcon')
  })

  it.runIf(iconsBuilt && HAS_3D)('hands 3D its own runtime and files, and never as SVG', async () => {
    entitlement.mockResolvedValue({ tier: 'premium', userId: 'u2' })
    expect((await post({ ...SETTINGS, style: '3d' })).status).toBe(400)
    expect(build).not.toHaveBeenCalled()
    expect((await post({ ...SETTINGS, format: 'react', style: '3d', category: 'arrows' })).status).toBe(200)
    const input = build.mock.calls[0][0]
    expect(Object.keys(input.react.files)).toEqual(input.names.map((name) => `${name}-in-3d.tsx`))
    expect(input.react.base).toContain('drawIcon3D')
  })

  itIcons('puts every style in one file: all of them as React, the flat ones as SVG', async () => {
    entitlement.mockResolvedValue({ tier: 'premium', userId: 'u2' })
    const every = ICON_STYLES.map(({ id }) => id)
    const res = await post({ ...SETTINGS, format: 'react', style: 'all-styles' })
    expect(res.headers.get('Content-Disposition')).toBe('attachment; filename="aicanvas-icons-all-styles-react.zip"')
    expect(reads.count).toBe(every.length)
    expect((await post({ ...SETTINGS, style: 'all-styles' })).status).toBe(200)
    const [[react], [svg]] = buildAll.mock.calls
    expect(react.map(({ style }) => style)).toEqual(every)
    expect(svg.map(({ style }) => style)).toEqual(every.filter((style) => style !== '3d'))
    for (const part of react) expect(Object.keys(part.react.files)).toHaveLength(part.names.length)
    // A server answer holds 4.5 MB at most; past that this file has to be streamed.
    const { buildAllStylesZip: real } = await vi.importActual<typeof import('@/app/icons/_lib/zip-export')>('@/app/icons/_lib/zip-export')
    for (const parts of [react, svg]) expect((await real(parts)).length).toBeLessThan(4_300_000)
  })

  // A server opens 1,024 files at most, about as many as one style has icons.
  itIcons.each(['line', 'duotone', 'solid', 'solid-duotone'])('reads a whole %s React set from a couple of files', async (style) => {
    entitlement.mockResolvedValue({ tier: 'premium', userId: 'u2' })
    expect((await post({ ...SETTINGS, format: 'react', style })).status).toBe(200)
    const input = build.mock.calls[0][0]
    expect(Object.keys(input.react.files)).toHaveLength(input.names.length)
    expect(Object.values(input.react.files).every((source) => source.includes('createIcon('))).toBe(true)
    expect(reads.count).toBeLessThanOrEqual(2)
  })

  it('rejects settings the toolbar cannot produce', async () => {
    entitlement.mockResolvedValue({ tier: 'premium', userId: 'u2' })
    for (const bad of [
      { ...SETTINGS, style: 'bold' },
      { ...SETTINGS, format: 'pdf' },
      { ...SETTINGS, format: 'png' },
      { ...SETTINGS, size: 1000 },
      { ...SETTINGS, size: 25 },
      { ...SETTINGS, weight: 'heavy' },
      { ...SETTINGS, weight: undefined },
      { ...SETTINGS, colour: 'red"/><script>' },
      { ...SETTINGS, category: '../secret' },
      null,
    ]) {
      expect((await post(bad)).status).toBe(400)
    }
    expect(build).not.toHaveBeenCalled()
  })
})
