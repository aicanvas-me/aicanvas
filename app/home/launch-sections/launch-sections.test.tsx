// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const lamp = vi.hoisted(() => ({ startWave: vi.fn(), add: () => ({ update: () => {}, remove: () => {} }) }))
const can = vi.hoisted(() => ({ draw: true }))
vi.mock('@/app/icons/_components/use3D', () => ({
  load3D: async () => ({
    prepare3D: async () => can.draw,
    gridLamp: () => lamp,
    Icon3D: ({ markup }: { markup: string }) => <i data-testid="large" data-markup={markup} />,
  }),
}))
vi.mock('@/app/icons/_components/Stage3D', async () => {
  const { useRef } = await import('react')
  return { useShortSide: () => [useRef(null), 600] }
})

import { GRADIENTS } from '@/app/icons/_lib/gradients'
import { HAS_3D } from '@/app/icons/_lib/icon-utils'
import { storedSettings } from '@/app/icons/_lib/settings-store'
import { Explore3DLink, Icons3DStage } from './Icons3DStage'
import { StyleReel } from './StyleReel'

const media = (reduced: boolean) => ({ matches: reduced, addEventListener: () => {}, removeEventListener: () => {} })
let reduced = false
const play = vi.fn(async () => {})
const pause = vi.fn()

beforeEach(() => {
  reduced = false
  can.draw = true
  vi.clearAllMocks()
  vi.stubGlobal('matchMedia', () => media(reduced))
  vi.stubGlobal('IntersectionObserver', class {
    constructor(private seen: (entries: object[]) => void) {}
    observe() { this.seen([{ isIntersecting: true }]) }
    disconnect() {}
  })
  Object.assign(HTMLMediaElement.prototype, { play, pause })
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const films = ['A', 'B', 'C'].map((name) => ({ name, line: 'line', src: `/${name}.mp4`, poster: `/${name}.jpg`, from: 2, to: 8, slice: 0.5 }))
const pressed = () => screen.getAllByRole('button', { pressed: true }).map((button) => button.getAttribute('aria-label'))

describe('StyleReel', () => {
  const finish = (container: HTMLElement) => {
    const video = container.querySelector<HTMLVideoElement>('[data-open] video')!
    video.currentTime = 8
    fireEvent.timeUpdate(video)
  }

  it('loads only the open film and goes to the next one when its moment is over', () => {
    const { container } = render(<StyleReel films={films} />)
    expect(container.querySelectorAll('video')).toHaveLength(1)
    expect(play).toHaveBeenCalled()
    finish(container)
    expect(pressed()).toEqual(['B. line'])
    expect(container.querySelectorAll('video')).toHaveLength(2)
  })

  it('keeps a picked film open', () => {
    const { container } = render(<StyleReel films={films} />)
    fireEvent.click(screen.getByLabelText('C. line'))
    finish(container)
    expect(pressed()).toEqual(['C. line'])
  })

  it('keeps a film opened again hidden until it is back at its own moment', () => {
    const { container } = render(<StyleReel films={films} />)
    const video = container.querySelector('video')!
    const shown = () => video.className.includes('opacity-100')
    fireEvent.playing(video)
    expect(shown()).toBe(true)
    fireEvent.click(screen.getByLabelText('B. line'))
    expect(shown()).toBe(false)
    fireEvent.click(screen.getByLabelText('A. line'))
    Object.defineProperty(video, 'seeking', { value: true, configurable: true })
    fireEvent.playing(video)
    expect(shown()).toBe(false)
    fireEvent.seeked(video)
    expect(shown()).toBe(true)
  })

  it('offers Play again when the browser refuses the next film', async () => {
    const { container } = render(<StyleReel films={films} />)
    fireEvent.play(container.querySelector('[data-open] video')!)
    expect(screen.getByLabelText('Pause the films')).toBeTruthy()
    play.mockRejectedValueOnce(new DOMException('no tap', 'NotAllowedError'))
    await act(async () => finish(container))
    play.mockClear()
    fireEvent.click(screen.getByLabelText('Play the films'))
    expect(play).toHaveBeenCalledTimes(1)
  })

  it('loads and plays nothing by itself with reduced motion', () => {
    reduced = true
    const { container } = render(<StyleReel films={films} />)
    expect(container.querySelector('video')).toBeNull()
    fireEvent.click(screen.getByLabelText('Play the films'))
    expect(container.querySelectorAll('video')).toHaveLength(1)
  })
})

describe('Icons3DStage', () => {
  const icons = Array.from({ length: 16 }, (_, i) => ({ name: `icon-${i}`, markup: `<path d="M${i} 0"/>` }))
  const show = async () => {
    vi.useFakeTimers()
    render(<Icons3DStage icons={icons} />)
    await act(() => vi.advanceTimersByTimeAsync(0))
  }
  const large = () => screen.getByTestId('large').getAttribute('data-markup')

  it('goes on by itself, then stays on what the visitor picks', async () => {
    await show()
    expect(large()).toBe(icons[0].markup)
    await act(() => vi.advanceTimersByTimeAsync(3400))
    expect(large()).toBe(icons[5].markup)
    fireEvent.click(screen.getByLabelText('Show the Icon 2 icon large'))
    await act(() => vi.advanceTimersByTimeAsync(20000))
    expect(large()).toBe(icons[2].markup)
  })

  it('spreads a picked colour as a wave', async () => {
    await show()
    lamp.startWave.mockClear()
    fireEvent.click(screen.getByLabelText(`${GRADIENTS[2].label} colours`))
    expect(lamp.startWave).toHaveBeenCalledTimes(1)
    expect(screen.getByLabelText(`${GRADIENTS[2].label} colours`).getAttribute('aria-pressed')).toBe('true')
  })

  it('stays still with reduced motion', async () => {
    reduced = true
    await show()
    await act(() => vi.advanceTimersByTimeAsync(20000))
    expect(large()).toBe(icons[0].markup)
  })

  it('shows flat icons and no colours where 3D cannot be drawn', async () => {
    can.draw = false
    await show()
    expect(screen.queryByTestId('large')).toBeNull()
    expect(document.querySelectorAll('svg path').length).toBeGreaterThanOrEqual(17)
    expect(screen.queryByLabelText('Gold colours')).toBeNull()
  })
})

describe('Explore3DLink', () => {
  it.runIf(HAS_3D)('has the library open in 3D', () => {
    render(<Explore3DLink className="" />)
    fireEvent.click(screen.getByRole('link'))
    expect(storedSettings().style).toBe('3d')
  })
})
