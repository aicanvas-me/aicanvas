import type { Tier } from '../registry/entitlement'

export type SubStatus =
  | 'none' | 'active' | 'trialing' | 'past_due' | 'paused' | 'canceled'

const PREMIUM_STATUSES: ReadonlySet<SubStatus> = new Set(['active', 'trialing'])

/** Statuses where a Paddle subscription still exists and can bill or be managed. */
export const LIVE_SUB_STATUSES: string[] = ['active', 'trialing', 'past_due', 'paused']

/** Pure: a status that grants premium while its period is current. */
export function isPremiumStatus(status: SubStatus | undefined): boolean {
  return status !== undefined && PREMIUM_STATUSES.has(status)
}

/**
 * How long a premium status keeps granting premium after its recorded period
 * end. Paddle bills the renewal AT the period end and the event carrying the
 * new period lands seconds to minutes later (longer when a delivery is
 * retried), so without it every paying subscriber reads as free at each
 * renewal. A failed payment does not use it: Paddle moves the subscription to
 * past_due, and that status is never premium. Two days covers Paddle's retry
 * schedule and two runs of the nightly reconcile.
 */
export const RENEWAL_GRACE_MS = 48 * 60 * 60 * 1000

/**
 * Pure: is this subscription state premium RIGHT NOW? Status alone is not
 * enough — if the final `canceled` webhook is ever dropped, a stale `active`
 * row would otherwise grant premium forever. A known period end more than
 * RENEWAL_GRACE_MS in the past revokes regardless of status (belt and
 * suspenders; null period = trust the status, the webhook fills it on the
 * first real event).
 */
export function isPremiumNow(
  status: SubStatus,
  currentPeriodEnd: string | null,
  now: Date = new Date(),
): boolean {
  if (!PREMIUM_STATUSES.has(status)) return false
  if (currentPeriodEnd && new Date(currentPeriodEnd).getTime() + RENEWAL_GRACE_MS < now.getTime()) return false
  return true
}

/** Pure: maps account + subscription state to a tier. */
export function deriveTier(input: {
  hasUser: boolean
  status: SubStatus
  currentPeriodEnd?: string | null
}): Tier {
  if (!input.hasUser) return 'anonymous'
  return isPremiumNow(input.status, input.currentPeriodEnd ?? null) ? 'premium' : 'free'
}
