// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createElement as h } from 'react'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { SpecAhead } from './SpecAhead'

const drawn = vi.hoisted(() => [] as string[])
vi.mock('./lazy', () => ({
  LAZY_SPECS: Object.fromEntries(['tabs', 'badge'].map((slug) => [slug, () => { drawn.push(slug); return null }])),
}))

// The links sit outside the component, as they do in the site's rail.
const link = (href: string) => {
  const page = render(h('div', null, h(SpecAhead), h('a', { href, onClick: (e: Event) => e.preventDefault() }, h('span', null, 'Go'))))
  return page.getByText('Go')
}
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms))

beforeEach(() => {
  vi.useFakeTimers()
  drawn.length = 0
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

it('asks for the demo once someone rests on the link', () => {
  const a = link('/design-systems/andromeda-pro/tabs')
  fireEvent.pointerOver(a)
  expect(drawn).toEqual([])
  wait(100)
  expect(drawn).toContain('tabs')
})

it('asks for nothing when the pointer only passes over', () => {
  const a = link('/design-systems/andromeda-pro/tabs')
  fireEvent.pointerOver(a)
  wait(40)
  fireEvent.pointerOver(document.body)
  wait(500)
  expect(drawn).toEqual([])
})

it('asks on the click itself, without a wait', () => {
  fireEvent.click(link('/design-systems/andromeda-pro/badge'))
  expect(drawn).toContain('badge')
})

it('ignores links that are not component pages', () => {
  for (const href of ['/icons', '/design-systems/andromeda-pro/templates/ai-chat', 'https://example.com/']) {
    fireEvent.click(link(href))
    cleanup()
  }
  expect(drawn).toEqual([])
})
