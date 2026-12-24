// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement as h, type ReactNode } from 'react'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import SiteLink from './SiteLink'

vi.mock('next/link', () => ({
  default: ({ prefetch, children, ...rest }: { prefetch?: boolean; children: ReactNode }) =>
    h('a', { ...rest, 'data-ahead': String(prefetch) }, children),
}))

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const ahead = (a: HTMLElement) => a.dataset.ahead
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms))

describe('SiteLink', () => {
  it('loads nothing until someone rests on the link, and stops when they leave', () => {
    const a = render(h(SiteLink, { href: '/icons' }, 'Icons')).getByText('Icons')
    expect(ahead(a)).toBe('false')
    fireEvent.pointerEnter(a)
    expect(ahead(a)).toBe('false')
    wait(100)
    expect(ahead(a)).toBe('true')
    fireEvent.pointerLeave(a)
    expect(ahead(a)).toBe('false')
  })

  it('loads nothing for a pointer passing over', () => {
    const a = render(h(SiteLink, { href: '/icons' }, 'Icons')).getByText('Icons')
    fireEvent.pointerEnter(a)
    wait(40)
    fireEvent.pointerLeave(a)
    wait(500)
    expect(ahead(a)).toBe('false')
  })

  it('does not load a second time after a quick click', () => {
    const a = render(h(SiteLink, { href: '/icons' }, 'Icons')).getByText('Icons')
    fireEvent.pointerEnter(a)
    fireEvent.focus(a)
    fireEvent.click(a)
    wait(500)
    expect(ahead(a)).toBe('false')
  })

  it('loads nothing ahead for a finger', () => {
    const a = render(h(SiteLink, { href: '/icons' }, 'Icons')).getByText('Icons')
    fireEvent(a, Object.assign(new MouseEvent('pointerover', { bubbles: true }), { pointerType: 'touch' }))
    wait(500)
    expect(ahead(a)).toBe('false')
  })

  it('loads on keyboard focus too', () => {
    const a = render(h(SiteLink, { href: '/icons' }, 'Icons')).getByText('Icons')
    fireEvent.focus(a)
    wait(100)
    expect(ahead(a)).toBe('true')
  })

  it.each(['/account', '/account/saved', '/welcome', '/oauth/consent?x=1'])('never loads %s ahead', (href) => {
    const a = render(h(SiteLink, { href }, 'x')).getByText('x')
    fireEvent.pointerEnter(a)
    wait(500)
    expect(ahead(a)).toBe('false')
  })

  it('keeps the caller its own handlers', () => {
    const seen = vi.fn()
    fireEvent.pointerEnter(render(h(SiteLink, { href: '/icons', onPointerEnter: seen }, 'x')).getByText('x'))
    expect(seen).toHaveBeenCalledOnce()
  })
})

// The bill and the speed both depend on these staying true, and each one broke
// silently before: nothing on the page looks wrong when they are not.
describe('site speed', () => {
  const root = join(__dirname, '../..')
  const read = (p: string) => readFileSync(join(root, p), 'utf8')

  it('no site file uses the plain next/link', () => {
    // The cancellation page is frozen as shipped; an icon tile never loads ahead.
    const allowed = ['components/SiteLink.tsx', 'kuendigen/page.tsx', 'icons/_components/IconTile.tsx']
    const found = readdirSync(join(root, 'app'), { recursive: true, encoding: 'utf8' })
      .filter((f) => f.endsWith('.tsx') && !f.includes('.test.'))
      .filter((f) => /from 'next\/link'/.test(read(join('app', f))))
    expect(found.filter((f) => !allowed.includes(f))).toEqual([])
  })

  it('the rail and the bars arrive with the page, not after it', () => {
    expect(read('app/layout.tsx')).not.toMatch(/<Suspense/)
  })

  it('the registry takes previews from the lazy module only', () => {
    expect(read('app/lib/component-registry.tsx')).not.toMatch(/import \w+ from '[./]*components-workspace\//)
    const previews = read('app/lib/component-previews.tsx')
    expect(previews.startsWith("'use client'")).toBe(true)
    expect(previews).not.toMatch(/prompts|component-codes/)
  })
})
