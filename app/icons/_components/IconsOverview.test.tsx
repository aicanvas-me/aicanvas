// @vitest-environment jsdom
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { IconsOverview } from './IconsOverview'
import { allIconsInstall, MASKED_INSTALL_TOKEN } from '../_lib/constants'
import { ICON_STYLES } from '../_lib/icon-utils'

const state = vi.hoisted(() => ({
  user: null as object | null,
  blocked: vi.fn(() => false),
  askForPremium: vi.fn(),
  masked: false,
  token: 'aic_test' as string | null,
  copy: vi.fn(async () => true),
}))
vi.mock('@/app/components/auth/SessionProvider', () => ({ useSession: () => ({ user: state.user }) }))
vi.mock('@/app/components/ThemeProvider', () => ({ useTheme: () => ({ theme: 'light' }) }))
vi.mock('@/app/components/PageCrumbs', () => ({ PageCrumbs: () => null, useTopBarLeft: () => {} }))
vi.mock('@/app/components/CopyPage', () => ({ CopyPage: () => null }))
vi.mock('@/app/components/RailFooter', () => ({ RailFooter: () => null }))
vi.mock('@/app/_components/DesignSystemPage', () => ({
  PAGE_TOP: '',
  PageFrame: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}))
vi.mock('@/app/components/useCopied', () => ({ copyText: state.copy }))
vi.mock('@/app/_lib/useInstallToken', () => ({ useInstallToken: () => state.token }))
vi.mock('./useInstallGate', () => ({ useInstallGate: () => state }))
vi.mock('./useIconVariant', () => ({ useIconVariant: () => ({ data: {}, loading: false }) }))
vi.mock('../_lib/categories', async (importOriginal) => ({
  ...await importOriginal<typeof import('../_lib/categories')>(),
  ICON_COUNT: 820,
}))

// jsdom has no matchMedia, and the lamp asks it for reduced motion
window.matchMedia = () => Object.assign(new EventTarget(), { matches: false }) as MediaQueryList

afterEach(() => {
  cleanup()
  localStorage.clear()
  state.blocked.mockReset().mockReturnValue(false)
  state.copy.mockClear()
  state.askForPremium.mockClear()
  state.user = null
  state.masked = false
  state.token = 'aic_test'
})

describe('overview bulk install', () => {
  it('follows the picker and copies each full set, including from a category page', async () => {
    render(<IconsOverview icons={[]} lineIcons={{}} loadFullLine={false} category="interface" />)
    for (const style of ICON_STYLES) {
      fireEvent.click(screen.getByRole('radio', { name: `${style.label}, ${style.tier}` }))
      const button = screen.getByRole('button', { name: `Copy the install command for every ${style.label} icon` })
      expect(button.getAttribute('aria-label')).not.toMatch(/, Premium$/)
      expect(button.textContent).toContain(`${style.label} · 820 icons`)
      const label = within(button).getByText(`${style.label} · 820 icons`)
      expect(label.classList.contains('hidden')).toBe(true)
      expect(label.classList.contains('@min-[560px]:inline')).toBe(true)
      expect(within(button).queryByText('Premium')).toBeNull()
      expect(button.title).toBe(allIconsInstall(style.id, MASKED_INSTALL_TOKEN))
      expect(button.textContent).not.toContain(state.token)
      fireEvent.click(button)
      await waitFor(() => expect(state.copy).toHaveBeenLastCalledWith(allIconsInstall(style.id, state.token)))
    }
    fireEvent.click(screen.getByRole('radio', { name: 'Line, Free' }))
    expect(screen.getByText('Size, weight and colour apply to SVG downloads. In code, set them on each icon.')).toBeTruthy()
  })

  it.each([null, 'aic_test'])('shows a plain command and Premium cue when masked with token %s', (token) => {
    state.masked = true
    state.token = token
    state.blocked.mockReturnValue(true)
    render(<IconsOverview icons={[]} lineIcons={{}} loadFullLine={false} />)
    fireEvent.click(screen.getByRole('radio', { name: 'Solid, Premium' }))
    const button = screen.getByRole('button', { name: 'Copy the install command for every Solid icon, Premium' })
    expect(button.getAttribute('aria-label')).toMatch(/, Premium$/)
    expect(button.title).toBe(allIconsInstall('solid'))
    expect(button.textContent).toContain('@aicanvas/icons-solid')
    expect(button.textContent).not.toMatch(/https:|token=|aic_/)
    const premium = within(button).getByText('Premium')
    expect(premium.classList.contains('text-premium')).toBe(true)
    expect(premium.classList.contains('bg-premium/10')).toBe(true)
    fireEvent.click(button)
    expect(state.blocked).toHaveBeenCalledOnce()
    expect(state.copy).not.toHaveBeenCalled()
  })
})

describe('overview search', () => {
  const icons = ['arrow-right', 'arrow-left', 'circle-arrow-right', 'heart'].map((name) => ({ name, category: 'arrows' as const, isNew: false }))
  it.each([
    ['Arrow Right', ['arrow-right', 'circle-arrow-right']],
    ['arrow-left', ['arrow-left']],
    [' heart ', ['heart']],
    ['', ['arrow-right', 'arrow-left', 'circle-arrow-right', 'heart']],
  ])('finds "%s"', (query, found) => {
    render(<IconsOverview icons={icons} lineIcons={{}} loadFullLine={false} />)
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: query } })
    expect(screen.queryAllByRole('link', { name: /^Open .* details$/ }).map((link) => link.getAttribute('aria-label')!.split(' ')[1])).toEqual(found)
  })
})

describe('Download all', () => {
  it('offers the picked style and all styles, and asks the server for the one clicked', async () => {
    const asked: { style: string; format: string }[] = []
    vi.stubGlobal('fetch', vi.fn(async (_: string, init: RequestInit) => {
      asked.push(JSON.parse(init.body as string))
      return new Response(null, { status: 500 })
    }))
    render(<IconsOverview icons={[]} lineIcons={{}} loadFullLine={false} />)
    fireEvent.click(screen.getByRole('radio', { name: 'Solid, Premium' }))
    for (const [group, item] of [['Solid', 'SVG'], ['All styles', 'React'], ['All styles', /^SVG/]] as const) {
      fireEvent.click(screen.getByRole('button', { name: /^Download all/ }))
      fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('menuitem', { name: item }))
      await screen.findByRole('alert')
    }
    expect(asked.map(({ style, format }) => `${style} ${format}`)).toEqual(['solid svg', 'all-styles react', 'all-styles svg'])
    expect(state.askForPremium).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })

  it.each([
    ['a free account', { id: 'u1' }, 403, true],
    ['a signed-out visitor', null, 401, true],
    ['an account the server could not read', { id: 'u2' }, 401, false],
  ])('answers %s with the paywall or a retry, on the same page', async (_, user, status, paywall) => {
    state.user = user
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status })))
    render(<IconsOverview icons={[]} lineIcons={{}} loadFullLine={false} />)
    const button = screen.getByRole('button', { name: /^Download all/ })
    fireEvent.click(button)
    fireEvent.click(screen.getAllByRole('menuitem', { name: /^SVG/ })[0])
    if (paywall) await waitFor(() => expect(state.askForPremium).toHaveBeenCalledOnce())
    else await screen.findByRole('alert')
    expect(state.askForPremium).toHaveBeenCalledTimes(paywall ? 1 : 0)
    expect(screen.queryAllByRole('alert')).toHaveLength(paywall ? 0 : 1)
    expect(document.activeElement).toBe(button)
    vi.unstubAllGlobals()
  })
})
