// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HAS_3D } from '../_lib/icon-utils'

const runtime = vi.hoisted(() => ({ prepare3D: vi.fn(async () => true) }))
vi.mock('../_data/Icon3D', () => runtime)
vi.mock('../_lib/lamp', () => ({ gridLamp: () => ({ startWave: () => {} }) }))

beforeEach(() => {
  vi.resetModules()
  runtime.prepare3D.mockReset().mockResolvedValue(true)
})
afterEach(cleanup)

describe('load3D', () => {
  it('gets the drawing code ready once, however often it is asked', async () => {
    const { load3D, warm3D } = await import('./use3D')
    warm3D()
    expect(await load3D()).toBe(await load3D())
    expect(runtime.prepare3D).toHaveBeenCalledTimes(1)
  })

  it('stays quiet when an early start fails, and tries again for the pick', async () => {
    runtime.prepare3D.mockImplementationOnce(() => {
      throw new Error('offline')
    })
    const { load3D, warm3D } = await import('./use3D')
    warm3D()
    await expect(load3D()).rejects.toThrow('offline')
    expect(await load3D()).toBeTruthy()
  })
})

describe('use3D', () => {
  const pick = async (can: Promise<boolean>) => {
    runtime.prepare3D.mockReturnValue(can)
    const { use3D } = await import('./use3D')
    const { result } = renderHook(() => use3D(true, true))
    await vi.waitFor(() => expect(result.current.engine).toBeTruthy())
    return result
  }

  it('lets the tiles mount while the compiler still runs', async () => {
    let done: (can: boolean) => void = () => {}
    const result = await pick(new Promise((resolve) => (done = resolve)))
    expect(result.current.depth).toMatchObject({ dark: true })
    expect(result.current.loading).toBe(true)
    await act(async () => done(true))
    expect(result.current.loading).toBe(false)
  })

  it('falls back to flat icons where the browser cannot draw 3D', async () => {
    const result = await pick(Promise.resolve(false))
    await vi.waitFor(() => expect(result.current.unsupported).toBe(true))
    expect(result.current.depth).toBe('none')
  })
})

describe.runIf(HAS_3D)('the 3D choice', () => {
  const picker = async () => {
    const { StylePicker } = await import('./StylePicker')
    render(<StylePicker value="line" onChange={() => {}} />)
    return (name: string) => screen.getByRole('radio', { name })
  }

  it('starts the drawing code when the pointer or the focus reaches it, and only then', async () => {
    const radio = await picker()
    for (const name of ['Line, Free', 'Solid, Premium']) {
      fireEvent.pointerEnter(radio(name))
      act(() => radio(name).focus())
    }
    await act(async () => {})
    expect(runtime.prepare3D).not.toHaveBeenCalled()
    fireEvent.pointerEnter(radio('3D, Premium'))
    await vi.waitFor(() => expect(runtime.prepare3D).toHaveBeenCalledTimes(1))
    act(() => radio('3D, Premium').focus())
    await act(async () => {})
    expect(runtime.prepare3D).toHaveBeenCalledTimes(1)
  })
})
