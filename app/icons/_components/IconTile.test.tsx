// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { IconTile, TileLookContext, type TileLook } from './IconTile'

const save = vi.hoisted(() => ({ may: vi.fn(async () => true), png: vi.fn(async () => {}) }))
vi.mock('./useMaySave', () => ({ useMaySave: () => save.may }))
vi.mock('../_lib/save-3d', () => ({ save3DPng: save.png }))
vi.mock('./TileIcon3D', () => ({ TileIcon3D: () => <canvas /> }))

afterEach(() => {
  cleanup()
  save.may.mockReset().mockResolvedValue(true)
  save.png.mockReset().mockResolvedValue(undefined)
})

function renderTile() {
  const { container } = render(
    <IconTile
      icon={{ name: 'arrow-right', category: 'arrows' }}
      markup='<path d="M4 12h16" />'
      size={24}
      weight="regular"
      colour="#F4F4FA"
      exportColour={null}
      style="line"
    />,
  )
  return container.querySelector('[data-icon-tile]')!
}

const copyButtons = () => screen.queryAllByRole('button', { name: /^Copy arrow-right/ })

describe('IconTile', () => {
  it('leaves a touch on the tile to the link, without revealing the copy buttons', () => {
    const tile = renderTile()
    fireEvent.pointerEnter(tile, { pointerType: 'touch' })
    expect(copyButtons()).toHaveLength(0)
    expect(screen.getByRole('link', { name: 'Open arrow-right details' })).toBeTruthy()
  })

  it('reveals the copy buttons for a mouse and hides them when it leaves', () => {
    const tile = renderTile()
    fireEvent.pointerEnter(tile, { pointerType: 'mouse' })
    expect(copyButtons()).toHaveLength(2)
    fireEvent.pointerLeave(tile, { pointerType: 'mouse' })
    expect(copyButtons()).toHaveLength(0)
  })
})

describe('a 3D tile', () => {
  const LINE = '<path d="M4 12h16" />'
  const look = { size: 48, weight: 'regular', colour: '#F4F4FA', exportColour: null, exportSize: 48, style: '3d', depth: { gradient: null } } as unknown as TileLook
  const tile = (value: TileLook, markup = LINE) => (
    <TileLookContext.Provider value={value}>
      <IconTile icon={{ name: 'arrow-right', category: 'arrows' }} markup={markup} />
    </TileLookContext.Provider>
  )
  const hover = (container: HTMLElement) => fireEvent.pointerEnter(container.querySelector('[data-icon-tile]')!, { pointerType: 'mouse' })

  it('carries the New dot, and loses it in every flat style', () => {
    const { container, rerender } = render(tile(look))
    expect(container.querySelector('[data-icon-new]')).toBeTruthy()
    for (const style of ['line', 'duotone', 'solid', 'solid-duotone'] as const) {
      rerender(tile({ ...look, style }))
      expect(container.querySelector('[data-icon-new]')).toBeNull()
    }
  })

  it('saves once for two quick clicks', async () => {
    const { container } = render(tile(look))
    hover(container)
    const button = screen.getByRole('button', { name: /3D PNG/ })
    fireEvent.click(button)
    fireEvent.click(button)
    await waitFor(() => expect(button.getAttribute('aria-disabled')).toBeNull())
    expect(save.png).toHaveBeenCalledTimes(1)
  })

  it('still says that a save failed after the mouse has left', async () => {
    let fail = () => {}
    save.may.mockReturnValue(new Promise<boolean>((_, reject) => (fail = () => reject(new Error('offline')))))
    const { container } = render(tile(look))
    hover(container)
    fireEvent.click(screen.getByRole('button', { name: /3D PNG/ }))
    fireEvent.pointerLeave(container.querySelector('[data-icon-tile]')!, { pointerType: 'mouse' })
    await act(async () => fail())
    expect(screen.getByRole('alert').textContent).toMatch(/check your plan/)
  })

  it('names the download when the file itself could not be made', async () => {
    save.png.mockRejectedValue(new Error('no context'))
    const { container } = render(tile(look))
    hover(container)
    fireEvent.click(screen.getByRole('button', { name: /3D PNG/ }))
    expect((await screen.findByRole('alert')).textContent).toMatch(/PNG download failed/)
  })

  it('leaves for a paid style from its Line drawing, not from an empty tile', () => {
    HTMLImageElement.prototype.decode ??= () => new Promise(() => {})
    const { container, rerender } = render(tile(look))
    rerender(tile({ ...look, style: 'solid', depth: null }, 'aic-preview:/icons-preview/solid/arrow-right.png'))
    expect(container.querySelector('svg path')?.getAttribute('d')).toBe('M4 12h16')
  })
})
