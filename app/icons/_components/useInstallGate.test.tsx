// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderHook } from '@testing-library/react'

const state = vi.hoisted(() => ({ status: 'unknown', open: vi.fn() }))
vi.mock('@/app/components/billing/usePremiumStatus', () => ({ usePremiumStatus: () => state.status }))
vi.mock('@/app/components/billing/PaywallModalProvider', () => ({ usePaywallModal: () => ({ open: state.open }) }))

import { useInstallGate } from './useInstallGate'

const answer = (body: unknown, ok = true) => vi.stubGlobal('fetch', vi.fn(async () => ({ ok, json: async () => body })))
const maySave = () => renderHook(() => useInstallGate('3d')).result.current.maySave()

beforeEach(() => state.open.mockReset())
afterEach(() => vi.unstubAllGlobals())

describe('maySave', () => {
  it('saves for Premium without asking the server', async () => {
    state.status = 'premium'
    answer({}, false)
    expect(await maySave()).toBe(true)
    expect(fetch).not.toHaveBeenCalled()
  })
  it('opens the upgrade box for a free account', async () => {
    state.status = 'not-premium'
    expect(await maySave()).toBe(false)
    expect(state.open).toHaveBeenCalledOnce()
  })
  it('asks the server while the plan is unknown', async () => {
    state.status = 'unknown'
    answer({ tier: 'premium' })
    expect(await maySave()).toBe(true)
    answer({ tier: 'free' })
    expect(await maySave()).toBe(false)
    expect(state.open).toHaveBeenCalledOnce()
  })
  it('neither saves nor shows the upgrade box when the plan cannot be read', async () => {
    state.status = 'unknown'
    answer({ tier: null }, false)
    await expect(maySave()).rejects.toThrow()
    expect(state.open).not.toHaveBeenCalled()
  })
})
