import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'

// The daily monitor reads this job's log lines, so their wording is a contract:
// a run that stops early says why, and the counts always add up to `checked`.
const db = vi.hoisted(() => ({ created: 0, rows: [] as { user_id: string }[], writes: [] as unknown[] }))

vi.mock('@/app/lib/supabase/admin', () => ({
  createAdminClient: () => {
    db.created++
    return {
      from: () => ({
        select: () => ({
          in: () => ({ not: () => ({ limit: async () => ({ data: db.rows, error: null }) }) }),
          eq: () => ({ maybeSingle: async () => ({ data: { last_event_at: '2026-12-20T00:00:00Z' } }) }),
        }),
        upsert: async (patch: unknown) => {
          db.writes.push(patch)
          return { error: null }
        },
      }),
    }
  },
}))
vi.mock('@/lib/identity/lifetime', () => ({
  reconcileLifetime: async () => ({ granted: 0, revokes: 0, restores: 0, cancelChecks: 0, failed: 0 }),
}))
vi.mock('@/lib/identity/billing-events', () => ({ resendPendingAlerts: async () => ({ resent: 0, failed: 0 }) }))

import { GET } from './route'

const run = (auth = 'Bearer s3cret') =>
  GET(new NextRequest('https://aicanvas.me/api/cron/reconcile-subscriptions', { headers: { authorization: auth } }))

let lines: string[]
const paddle = vi.fn()

beforeEach(() => {
  lines = []
  db.created = 0
  db.writes = []
  db.rows = ['a', 'b', 'c'].map((id) => ({ user_id: id, paddle_subscription_id: `sub_${id}`, last_event_at: null, status: 'active' }))
  const keep = (...args: unknown[]) => void lines.push(args.map(String).join(' '))
  vi.spyOn(console, 'log').mockImplementation(keep)
  vi.spyOn(console, 'error').mockImplementation(keep)
  vi.stubGlobal('fetch', paddle.mockReset())
  vi.stubEnv('CRON_SECRET', 's3cret')
  vi.stubEnv('PADDLE_API_KEY', 'test_key')
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('a run that cannot start', () => {
  it('says PADDLE_API_KEY is missing, and touches neither the database nor Paddle', async () => {
    vi.stubEnv('PADDLE_API_KEY', '')
    const res = await run()
    expect(res.status).toBe(503)
    expect(await res.json()).toEqual({ error: 'paddle not configured' })
    expect(lines).toEqual(['[reconcile] not run: PADDLE_API_KEY is not set'])
    expect([db.created, db.writes.length, paddle.mock.calls.length]).toEqual([0, 0, 0])
  })

  it('says CRON_SECRET is missing', async () => {
    vi.stubEnv('CRON_SECRET', '')
    const res = await run()
    expect(res.status).toBe(503)
    expect(await res.json()).toEqual({ error: 'cron not configured' })
    expect(lines).toEqual(['[reconcile] not run: CRON_SECRET is not set'])
    expect([db.created, paddle.mock.calls.length]).toEqual([0, 0])
  })

  it('stays silent for a stranger, who must not be able to write a log line', async () => {
    for (const key of ['test_key', '']) {
      vi.stubEnv('PADDLE_API_KEY', key)
      expect((await run('Bearer wrong')).status).toBe(401)
    }
    expect(lines).toEqual([])
    expect(db.created).toBe(0)
  })
})

describe('a run that starts', () => {
  const reply = (status: number, data?: unknown) => new Response(JSON.stringify({ data }), { status })

  it('changes no subscription when Paddle rejects the key', async () => {
    paddle.mockImplementation(async () => reply(403))
    const res = await run()
    expect(res.status).toBe(200)
    expect(db.writes).toEqual([])
    expect(lines[0]).toBe('[reconcile] checked=3 repaired=0 fresh=0 skipped=3 failed=0')
  })

  it('logs counts that add up, whatever each subscription answers', async () => {
    paddle
      .mockResolvedValueOnce(reply(200, { status: 'active', updated_at: '2026-12-01T00:00:00Z' }))
      .mockResolvedValueOnce(reply(500))
      .mockRejectedValueOnce(new Error('timeout'))
    await run()
    const counts = lines.find((l) => l.startsWith('[reconcile] checked='))
    expect(counts).toBe('[reconcile] checked=3 repaired=0 fresh=1 skipped=0 failed=2')
    expect(lines).toContain('[reconcile] lifetime {"granted":0,"revokes":0,"restores":0,"cancelChecks":0,"failed":0}')
    expect(lines).toContain('[reconcile] alerts resent=0 failed=0')
    expect(lines.join('\n')).not.toContain('not run')
    expect(db.writes).toEqual([])
  })
})
