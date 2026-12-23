// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderHook } from '@testing-library/react'

const state = vi.hoisted(() => ({ user: null as object | null, open: vi.fn() }))
vi.mock('@/app/components/auth/SessionProvider', () => ({ useSession: () => ({ user: state.user }) }))
vi.mock('@/app/components/billing/PaywallModalProvider', () => ({ usePaywallModal: () => ({ open: state.open }) }))

import { useMaySave } from './useMaySave'

const answers = (...tiers: (string | null)[]) =>
  vi.stubGlobal('fetch', vi.fn(async () => {
    const tier = tiers.length > 1 ? tiers.shift()! : tiers[0]
    return { ok: tier !== null, json: async () => ({ tier }) }
  }))
const maySave = () => renderHook(() => useMaySave()).result.current()

beforeEach(() => {
  state.open.mockReset()
  state.user = { id: 'someone' }
})
afterEach(() => vi.unstubAllGlobals())

describe('useMaySave', () => {
  it('asks nothing until the click', () => {
    answers('premium')
    renderHook(() => useMaySave())
    expect(fetch).not.toHaveBeenCalled()
  })
  it('saves for Premium', async () => {
    answers('premium')
    expect(await maySave()).toBe(true)
  })
  it('opens the upgrade box for a free account and a signed-out visitor', async () => {
    answers('free')
    expect(await maySave()).toBe(false)
    state.user = null
    expect(await maySave()).toBe(false)
    expect(state.open).toHaveBeenCalledTimes(2)
    expect(fetch).toHaveBeenCalledTimes(1)
  })
  it.each([['anonymous'], [null]])('asks again when a signed-in account reads as %s', async (blip) => {
    answers(blip, 'premium')
    expect(await maySave()).toBe(true)
    answers(blip)
    await expect(maySave()).rejects.toThrow()
    expect(state.open).not.toHaveBeenCalled()
  })
})
