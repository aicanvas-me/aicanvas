// @vitest-environment jsdom
import { createElement as h } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, within } from '@testing-library/react'
import { SiteFooter } from './SiteFooter'

let currentPath = '/'
vi.mock('next/navigation', () => ({
  usePathname: () => currentPath,
  useRouter: () => ({ push: vi.fn(), prefetch: vi.fn() }),
}))

afterEach(() => {
  cleanup()
  currentPath = '/'
})

const credit = (el: HTMLElement) => el.querySelector('a[href^="https://cookies"]')

describe('SiteFooter', () => {
  // § 5 DDG and § 312k BGB: both must be one click away on every page.
  it.each(['/', '/kuendigen'])('links the Impressum and the cancellation page on %s', (path) => {
    currentPath = path
    const legal = within(render(h(SiteFooter)).getByRole('list', { name: 'Legal' }))
    expect(legal.getByRole('link', { name: 'Impressum' }).getAttribute('href')).toBe('/impressum')
    expect(legal.getByRole('link', { name: 'Verträge hier kündigen' }).getAttribute('href')).toBe('/kuendigen')
  })

  it('shows the credit as a plain followed link, except on the cancellation page', () => {
    const { container, unmount } = render(h(SiteFooter))
    expect(credit(container)?.getAttribute('rel')).toBe('noopener')
    unmount()
    currentPath = '/kuendigen'
    expect(credit(render(h(SiteFooter)).container)).toBeNull()
  })
})
