// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { previewMap } from '../_lib/preview'
import { IconSvg } from './IconSvg'

const mask = (el: HTMLElement) => (el.firstElementChild as HTMLElement).style.mask || (el.firstElementChild as HTMLElement).getAttribute('style')

describe('IconSvg previews', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('keeps the drawn preview until the next weight has loaded', async () => {
    let done = () => {}
    vi.stubGlobal('Image', class { src = ''; decode = () => new Promise<void>((resolve) => { done = resolve }) })
    const duo = previewMap('duotone').bell
    const { container, rerender } = render(<IconSvg markup={duo} size={24} weight="regular" />)
    expect(mask(container)).toContain('/icons-preview/duotone/bell.png')
    rerender(<IconSvg markup={duo} size={24} weight="bold" />)
    expect(mask(container)).toContain('/icons-preview/duotone/bell.png')
    await act(async () => done())
    expect(mask(container)).toContain('/icons-preview/duotone/bold/bell.png')
  })

  it('draws a vector at once', () => {
    const { container, rerender } = render(<IconSvg markup={previewMap('duotone').bell} size={24} weight="regular" />)
    rerender(<IconSvg markup='<path d="M1 1L2 2" />' size={24} weight="regular" />)
    expect(container.querySelector('svg path')).not.toBeNull()
  })
})
