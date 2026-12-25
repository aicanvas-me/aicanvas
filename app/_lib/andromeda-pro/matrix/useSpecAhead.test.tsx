// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createElement as h } from 'react'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { useSpecAhead } from './useSpecAhead'

const asked = vi.hoisted(() => [] as string[])
vi.mock('./lazy', () => ({
  LOAD_SPEC: {
    tabs: async () => void asked.push('tabs'),
    broken: async () => { asked.push('broken'); throw new Error('offline') },
  },
}))

// The links sit outside the component, as they do in the site's rail.
const Column = () => { useSpecAhead(); return null }
const link = (href: string) => {
  const page = render(h('div', null, h(Column), h('a', { href, onClick: (e: Event) => e.preventDefault() }, h('span', null, 'Go'))))
  return page.getByText('Go')
}
const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)))
const tabs = '/design-systems/andromeda-pro/tabs'

beforeEach(() => {
  vi.useFakeTimers()
  asked.length = 0
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

it('asks for the demo once someone rests on the link', async () => {
  fireEvent.pointerOver(link(tabs))
  expect(asked).toEqual([])
  await wait(100)
  expect(asked).toEqual(['tabs'])
})

it('asks for nothing when the pointer only passes over', async () => {
  fireEvent.pointerOver(link(tabs))
  await wait(40)
  fireEvent.pointerOver(document.body)
  await wait(500)
  expect(asked).toEqual([])
})

it('waits for the tap when a finger lands on the link', async () => {
  const a = link(tabs)
  const land = new Event('pointerover', { bubbles: true })
  Object.assign(land, { pointerType: 'touch' })
  fireEvent(a, land)
  await wait(500)
  expect(asked).toEqual([])
  fireEvent.click(a)
  expect(asked).toEqual(['tabs'])
})

// An unhandled rejection here would fail the run.
it('leaves the page alone when the file fails to load, and asks again', async () => {
  const a = link('/design-systems/andromeda-pro/broken')
  fireEvent.pointerOver(a)
  await wait(100)
  expect(document.body.contains(a)).toBe(true)
  fireEvent.click(a)
  await wait(0)
  expect(asked).toEqual(['broken', 'broken'])
})

it('ignores links that are not component pages', () => {
  for (const href of ['/icons', '/design-systems/andromeda-pro/templates/ai-chat', 'https://example.com/']) {
    fireEvent.click(link(href))
    cleanup()
  }
  expect(asked).toEqual([])
})
