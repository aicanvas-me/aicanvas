'use client'

import { useSession } from '@/app/components/auth/SessionProvider'
import { usePaywallModal } from '@/app/components/billing/PaywallModalProvider'

async function readTier(): Promise<string | null> {
  const response = await fetch('/api/me/entitlement').catch(() => null)
  return response?.ok ? ((await response.json())?.tier ?? null) : null
}

/** For a file the browser makes itself, which no server gates: asks for the plan at the click.
 *  Only a plain "free" opens the upgrade box. An answer that says nothing about a signed-in
 *  account is asked for twice, then rejects, so a subscriber gets an error to retry. */
export function useMaySave() {
  const { user } = useSession()
  const { open: openPaywallModal } = usePaywallModal()
  return async () => {
    if (user) {
      let tier = await readTier()
      if (tier !== 'premium' && tier !== 'free') {
        await new Promise((resolve) => setTimeout(resolve, 600))
        tier = await readTier()
      }
      if (tier === 'premium') return true
      if (tier !== 'free') throw new Error('Could not read the plan')
    }
    openPaywallModal({ reason: 'premium-only' })
    return false
  }
}
