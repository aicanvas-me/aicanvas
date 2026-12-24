// @vitest-environment jsdom
import { useContext } from 'react'
import { act, cleanup, render } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PART_SIZE, TileParts } from './TileParts'
import { NearContext } from './useNearView'

let watched: Element[] = []
let report: (entries: { target: Element; isIntersecting: boolean }[]) => void = () => {}

beforeEach(() => {
  watched = []
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: typeof report) {
        report = callback
      }
      observe(el: Element) {
        watched.push(el)
      }
      unobserve() {}
    },
  )
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.resetModules()
})

const Tile = ({ name }: { name: number }) => <i>{useContext(NearContext) ? name : ''}</i>
const grid = (count: number) => <TileParts>{Array.from({ length: count }, (_, i) => <Tile key={i} name={i} />)}</TileParts>
const drawn = (box: Element) => [...box.querySelectorAll('i')].filter((tile) => tile.textContent).length

describe('TileParts', () => {
  it('keeps every tile in order, in parts whose rows are whole in 3, 4, 5 and 6 columns', () => {
    expect([3, 4, 5, 6].map((columns) => PART_SIZE % columns)).toEqual([0, 0, 0, 0])
    const { container } = render(grid(130))
    const parts = [...container.firstElementChild!.children] as HTMLElement[]
    expect(parts.map((part) => part.childElementCount)).toEqual([60, 60, 10])
    expect([3, 4, 5, 6].map((columns) => parts[2].style.getPropertyValue(`--rows-${columns}`))).toEqual(['4', '3', '2', '2'])
    expect(container.querySelectorAll('i')).toHaveLength(130)
  })

  it('watches the parts, not the tiles, and draws only the near ones', () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ top: 1e5, bottom: 2e5 } as DOMRect)
    const { container } = render(grid(130))
    expect(watched).toHaveLength(3)
    expect(drawn(container)).toBe(0)
    act(() => report([{ target: watched[2], isIntersecting: true }]))
    expect(drawn(container)).toBe(10)
    act(() => report([{ target: watched[2], isIntersecting: false }]))
    expect(drawn(container)).toBe(0)
  })

  it('draws a near part before the first paint', () => {
    const { container } = render(grid(70))
    expect(drawn(container)).toBe(70)
  })

  it('has every icon in the page the server sends, and keeps them while React starts', async () => {
    const box = document.createElement('div')
    document.body.append(box)
    box.innerHTML = renderToString(grid(130))
    expect(drawn(box)).toBe(130)
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ top: 1e5, bottom: 2e5 } as DOMRect)
    const root = await act(async () => hydrateRoot(box, grid(130)))
    expect(errors).not.toHaveBeenCalled()
    expect(drawn(box)).toBe(130)
    act(() => root.unmount())
    box.remove()
  })
})
