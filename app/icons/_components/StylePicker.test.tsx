// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { HAS_3D, ICON_STYLES } from '../_lib/icon-utils'
import { StylePicker } from './StylePicker'

afterEach(cleanup)

describe('StylePicker', () => {
  it('renders the one style track, the pick the only radio in the Tab order', () => {
    render(<StylePicker value="solid" onChange={() => {}} />)
    const radios = screen.getAllByRole('radio')
    expect(radios.map((radio) => radio.getAttribute('aria-label'))).toEqual([
      'Line, Free',
      'Duotone, Premium',
      'Solid, Premium',
      'Solid duotone, Premium',
      ...(HAS_3D ? ['3D, Premium'] : []),
    ])
    expect(radios.map((radio) => radio.tabIndex)).toEqual(ICON_STYLES.map(({ id }) => (id === 'solid' ? 0 : -1)))
  })

  it.runIf(HAS_3D)('lets the keyboard leave 3D where the browser cannot draw it', () => {
    const onChange = vi.fn()
    const { rerender } = render(<StylePicker value="3d" onChange={onChange} no3D />)
    const picked = screen.getByRole('radio', { name: '3D, Premium' })
    expect(picked).toHaveProperty('disabled', false)
    fireEvent.keyDown(picked, { key: 'ArrowLeft' })
    expect(onChange.mock.calls[0][0]).toBe('solid-duotone')
    rerender(<StylePicker value="line" onChange={onChange} no3D />)
    expect(screen.getByRole('radio', { name: '3D, Premium' })).toHaveProperty('disabled', true)
  })

  it('picks the next style with the arrow keys, wrapping at the ends', () => {
    const onChange = vi.fn()
    render(<StylePicker value={ICON_STYLES.at(-1)!.id} onChange={onChange} />)
    const radios = screen.getAllByRole('radio')
    fireEvent.keyDown(radios.at(-1)!, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledWith('line', radios[0])
  })

  it.runIf(HAS_3D)('steps over 3D both ways where the browser cannot draw it', () => {
    const onChange = vi.fn()
    render(<StylePicker value="solid-duotone" onChange={onChange} no3D />)
    const radios = screen.getAllByRole('radio')
    expect(radios.at(-1)).toHaveProperty('disabled', true)
    fireEvent.keyDown(radios[3], { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith('line', radios[0])
    fireEvent.keyDown(radios[0], { key: 'ArrowLeft' })
    fireEvent.keyDown(radios[0], { key: 'End' })
    expect(onChange.mock.calls.slice(1).map(([style]) => style)).toEqual(['solid-duotone', 'solid-duotone'])
  })
})
