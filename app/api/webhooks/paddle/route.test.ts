import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createHmac } from 'node:crypto'
import { NextRequest } from 'next/server'

// The subscription row and the users live in memory. A read (the row, or the
// user) takes its snapshot when it is CALLED and resolves 5 ms later, so two
// deliveries that arrive together both see the state from before either wrote,
// which is the real interleaving (Paddle sends subscription.created and
// subscription.activated at the same instant). The claim is one synchronous
// check-and-set, like one UPDATE under a row lock. Signature verification and
// the stale guard run for real.
let row: Record<string, unknown> | null = null
let claimFails = false
let flagFails = false
const claims = { attempted: 0, won: 0, filters: [] as unknown[][] }
const flagWrites: Record<string, unknown>[] = []
const upserts: Record<string, unknown>[] = []
const users: Record<string, { email: string; user_metadata: Record<string, unknown> }> = {}
const createdUsers: string[] = []
// Sign-in links minted for the claim email, by address.
const linkCalls: string[] = []
let linkFails = false
// Every select().eq() the handler makes, as [table, column, value]. The reads
// themselves ignore the filter; this is what proves which column was asked.
const reads: unknown[][] = []
// Makes the subscription-row read fail (a database blip).
let readFails = false
// A row the checkout fast path writes in the instant before the webhook's
// insert: the insert then meets it, as two writers racing would.
let rowLandsBeforeInsert: Record<string, unknown> | null = null

vi.mock('@/app/lib/supabase/admin', () => ({
  createAdminClient: () => ({
    from: (table: string) => ({
      select: () => ({
        eq: (col: string, val: unknown) => {
          reads.push([table, col, val])
          return {
            maybeSingle: () => {
              if (readFails) return Promise.resolve({ data: null, error: { message: 'read failed' } })
              const snapshot = row ? { ...row } : null
              return new Promise((resolve) => setTimeout(() => resolve({ data: snapshot, error: null }), 5))
            },
          }
        },
      }),
      upsert: async (patch: Record<string, unknown>) => {
        upserts.push(patch)
        row = { ...(row ?? {}), ...patch }
        return { error: null }
      },
      // The first event for an account creates its row; a second insert meets
      // the unique user_id, as it would in Postgres.
      insert: async (patch: Record<string, unknown>) => {
        if (rowLandsBeforeInsert) {
          row = rowLandsBeforeInsert
          rowLandsBeforeInsert = null
        }
        if (row) return { error: { code: '23505', message: 'duplicate key' } }
        upserts.push(patch)
        row = { ...patch }
        return { error: null }
      },
      update: (patch: Record<string, unknown>) => ({
        eq: (col: string, val: unknown) => ({
          // The ordered row write: one synchronous check-and-set, only over a
          // row whose watermark is older than the event.
          lt: (col2: string, val2: string) => ({
            select: async () => {
              const stored = row?.[col2]
              if (row && stored != null && new Date(String(stored)).getTime() < new Date(val2).getTime()) {
                upserts.push(patch)
                row = { ...row, ...patch }
                return { data: [{ user_id: row.user_id }], error: null }
              }
              return { data: [], error: null }
            },
          }),
          is: (col2: string, val2: unknown) => ({
            select: async () => {
              // The ordered row write over a row that has no watermark yet.
              if (col2 === 'last_event_at') {
                if (row && row.last_event_at == null) {
                  upserts.push(patch)
                  row = { ...row, ...patch }
                  return { data: [{ user_id: row.user_id }], error: null }
                }
                return { data: [], error: null }
              }
              claims.attempted++
              claims.filters.push([table, col, val, col2, val2])
              if (claimFails) return { data: null, error: { message: 'claim failed' } }
              if (row && row.welcome_claimed_at == null) {
                row = { ...row, ...patch }
                claims.won++
                return { data: [{ user_id: row.user_id }], error: null }
              }
              return { data: [], error: null }
            },
          }),
        }),
      }),
    }),
    auth: {
      admin: {
        // Anonymous checkout provisions a brand-new account from the checkout email.
        createUser: async (attrs: { email: string; user_metadata?: Record<string, unknown> }) => {
          createdUsers.push(attrs.email)
          const id = `u_new_${createdUsers.length}`
          users[id] = { email: attrs.email, user_metadata: { ...(attrs.user_metadata ?? {}) } }
          return { data: { user: { id } }, error: null }
        },
        getUserById: (id: string) => {
          const u = users[id]
          const snapshot = u ? { id, email: u.email, user_metadata: { ...u.user_metadata } } : null
          return new Promise((resolve) => setTimeout(() => resolve({ data: { user: snapshot }, error: null }), 5))
        },
        generateLink: async (opts: { email: string }) => {
          linkCalls.push(opts.email)
          if (linkFails) return { data: null, error: { message: 'link failed' } }
          return { data: { properties: { hashed_token: `hash_${linkCalls.length}` }, user: null }, error: null }
        },
        updateUserById: async (id: string, attrs: { user_metadata: Record<string, unknown> }) => {
          flagWrites.push(attrs.user_metadata)
          if (flagFails) return { data: { user: null }, error: { message: 'flag write failed' } }
          if (users[id]) users[id].user_metadata = { ...attrs.user_metadata }
          return { data: { user: users[id] ?? null }, error: null }
        },
      },
    },
  }),
}))
vi.mock('@/app/lib/analytics-server', () => ({ phCapture: async () => {} }))

import { POST } from './route'

const SECRET = 'pdl_ntfset_test'

function event(occurredAt: string) {
  return JSON.stringify({
    event_type: 'subscription.activated',
    occurred_at: occurredAt,
    data: {
      id: 'sub_1',
      status: 'active',
      customer_id: 'ctm_1',
      custom_data: { user_id: 'u1' },
      current_billing_period: { ends_at: '2026-10-24T08:19:04Z' },
      items: [{ price: { billing_cycle: { interval: 'month' } } }],
    },
  })
}

function post(body: string) {
  const ts = Math.floor(Date.now() / 1000)
  const h1 = createHmac('sha256', SECRET).update(`${ts}:${body}`).digest('hex')
  return POST(
    new NextRequest('http://localhost/api/webhooks/paddle', {
      method: 'POST',
      body,
      headers: { 'paddle-signature': `ts=${ts};h1=${h1}` },
    }),
  )
}

const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>(
  async () => Response.json({ id: 'email_1' }),
)

function sentEmails(): { subject: string; html: string }[] {
  return fetchMock.mock.calls
    .filter(([url]) => String(url).includes('api.resend.com'))
    .map(([, init]) => JSON.parse(String(init?.body)) as { subject: string; html: string })
}
function sentSubjects(): string[] {
  return sentEmails().map((e) => e.subject)
}

beforeEach(() => {
  row = null
  claimFails = false
  flagFails = false
  claims.attempted = 0
  claims.won = 0
  claims.filters.length = 0
  flagWrites.length = 0
  upserts.length = 0
  createdUsers.length = 0
  linkCalls.length = 0
  linkFails = false
  reads.length = 0
  readFails = false
  rowLandsBeforeInsert = null
  for (const k of Object.keys(users)) delete users[k]
  users.u1 = { email: 'buyer@example.com', user_metadata: {} }
  process.env.PADDLE_WEBHOOK_SECRET = SECRET
  process.env.RESEND_API_KEY = 're_test'
  fetchMock.mockClear()
  vi.stubGlobal('fetch', fetchMock)
})

describe('POST /api/webhooks/paddle first-activation email', () => {
  it('two activation deliveries at the same instant send exactly one email', async () => {
    const [a, b] = await Promise.all([
      post(event('2026-09-24T08:19:05.000Z')),
      post(event('2026-09-24T08:19:05.500Z')),
    ])
    expect(a.status).toBe(200)
    expect(b.status).toBe(200)
    expect(claims.attempted).toBe(2)
    expect(claims.won).toBe(1)
    expect(claims.filters).toEqual([
      ['user_subscriptions', 'user_id', 'u1', 'welcome_claimed_at', null],
      ['user_subscriptions', 'user_id', 'u1', 'welcome_claimed_at', null],
    ])
    expect(sentSubjects()).toEqual(['You just got superpowers'])
    // Only the winner keeps the older deploys' flag in step.
    expect(flagWrites).toEqual([{ premium_welcome_sent: true }])
    expect(users.u1.user_metadata).toEqual({ premium_welcome_sent: true })
    expect(row).toMatchObject({ user_id: 'u1', status: 'active', paddle_subscription_id: 'sub_1' })
  })

  it('an account activated by an older deploy (user flag set, no claim on the row) is not welcomed again', async () => {
    users.u1.user_metadata = { premium_welcome_sent: true }
    row = { user_id: 'u1', status: 'past_due', last_event_at: '2026-09-01T00:00:00Z', welcome_claimed_at: null }
    expect((await post(event('2026-09-24T08:19:05.000Z'))).status).toBe(200)
    expect(claims.attempted).toBe(0)
    expect(flagWrites).toEqual([])
    expect(sentSubjects()).toEqual([])
    expect(row).toMatchObject({ status: 'active' })
  })

  it('a flag write that fails still sends the one email the claim won', async () => {
    flagFails = true
    expect((await post(event('2026-09-24T08:19:05.000Z'))).status).toBe(200)
    expect(claims.won).toBe(1)
    expect(sentSubjects()).toEqual(['You just got superpowers'])
  })

  it('an account provisioned at checkout gets the claim email instead of the welcome', async () => {
    users.u1.user_metadata = { anon_provisioned: true }
    expect((await post(event('2026-09-24T08:19:05.000Z'))).status).toBe(200)
    expect(sentSubjects()).toEqual(['Sign in to your AI Canvas Premium account'])
  })

  it('the claim email carries the sign-in link itself, minted once even when two deliveries race', async () => {
    users.u1.user_metadata = { anon_provisioned: true }
    await Promise.all([post(event('2026-09-24T08:19:05.000Z')), post(event('2026-09-24T08:19:05.500Z'))])
    expect(linkCalls).toEqual(['buyer@example.com'])
    const [mail] = sentEmails()
    expect(sentEmails()).toHaveLength(1)
    expect(mail.html).toContain(
      'https://aicanvas.me/account/auth/confirm?token_hash=hash_1&amp;type=email&amp;redirect_to=https://aicanvas.me/account/auth/callback?next=%2Fwelcome',
    )
    expect(mail.html).toContain('Sign in to AI Canvas')
  })

  it('a link that cannot be minted still sends the claim email, pointing at /welcome', async () => {
    users.u1.user_metadata = { anon_provisioned: true }
    linkFails = true
    expect((await post(event('2026-09-24T08:19:05.000Z'))).status).toBe(200)
    const [mail] = sentEmails()
    expect(mail.subject).toBe('Sign in to your AI Canvas Premium account')
    expect(mail.html).toContain('href="https://aicanvas.me/welcome"')
    expect(mail.html).not.toContain('token_hash')
  })

  it('a signed-in upgrade mints no sign-in link', async () => {
    expect((await post(event('2026-09-24T08:19:05.000Z'))).status).toBe(200)
    expect(sentSubjects()).toEqual(['You just got superpowers'])
    expect(linkCalls).toEqual([])
  })

  it('a row that was already welcomed is never welcomed again', async () => {
    row = {
      user_id: 'u1',
      status: 'past_due',
      last_event_at: '2026-09-01T00:00:00Z',
      welcome_claimed_at: '2026-08-01T00:00:00Z',
    }
    expect((await post(event('2026-09-24T08:19:05.000Z'))).status).toBe(200)
    expect(claims.attempted).toBe(1)
    expect(claims.won).toBe(0)
    expect(sentSubjects()).toEqual([])
    expect(row).toMatchObject({ status: 'active' })
  })

  it('a renewal (active to active) neither claims nor sends', async () => {
    row = { user_id: 'u1', status: 'active', last_event_at: '2026-08-24T00:00:00Z', welcome_claimed_at: null }
    expect((await post(event('2026-09-24T08:19:05.000Z'))).status).toBe(200)
    expect(claims.attempted).toBe(0)
    expect(sentSubjects()).toEqual([])
  })

  it('a claim that fails to persist sends nothing, and the subscription row still lands', async () => {
    claimFails = true
    expect((await post(event('2026-09-24T08:19:05.000Z'))).status).toBe(200)
    expect(sentSubjects()).toEqual([])
    expect(flagWrites).toEqual([])
    expect(upserts).toHaveLength(1)
    expect(row).toMatchObject({ user_id: 'u1', status: 'active' })
  })
})

// An anonymous (logged-out) checkout carries no custom_data.user_id, so the
// webhook is the SOLE path that provisions the buyer's account: it reads the
// checkout email from Paddle's /customers/<id>. These cases pin how each Paddle
// answer to that lookup maps to a webhook status. With `row` null the
// customer-id fallback finds nothing, which is the anonymous path.
describe('POST /api/webhooks/paddle anonymous checkout customer lookup', () => {
  const originalApiKey = process.env.PADDLE_API_KEY
  const defaultFetch = async () => Response.json({ id: 'email_1' })

  function anonEvent() {
    return JSON.stringify({
      event_type: 'subscription.activated',
      occurred_at: '2026-09-24T08:19:05.000Z',
      data: {
        id: 'sub_anon',
        status: 'active',
        customer_id: 'ctm_anon',
        current_billing_period: { ends_at: '2026-10-24T08:19:04Z' },
        items: [{ price: { billing_cycle: { interval: 'month' } } }],
      },
    })
  }

  // Route the mocked fetch by URL: Paddle's customers endpoint answers with the
  // case's status/body, Resend always accepts. Nothing leaves the process.
  function paddleAnswers(status: number, body: unknown = { error: { code: 'x' } }) {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input)
      if (url.includes('/customers/')) return Response.json(body, { status })
      if (url.includes('api.resend.com')) return Response.json({ id: 'email_1' })
      throw new Error(`unexpected fetch: ${url}`)
    })
  }

  function customerCalls() {
    return fetchMock.mock.calls.filter(([url]) => String(url).includes('/customers/'))
  }

  beforeEach(() => {
    process.env.PADDLE_API_KEY = 'pdl_apikey_test'
  })

  afterEach(() => {
    if (originalApiKey === undefined) delete process.env.PADDLE_API_KEY
    else process.env.PADDLE_API_KEY = originalApiKey
    fetchMock.mockImplementation(defaultFetch)
  })

  function expectNothingProvisioned() {
    expect(upserts).toEqual([])
    expect(createdUsers).toEqual([])
    expect(sentSubjects()).toEqual([])
    expect(row).toBeNull()
  }

  it.each([401, 403])(
    'Paddle refusing our key (%i) answers 500 so Paddle re-delivers, and provisions nothing',
    async (status) => {
      paddleAnswers(status)
      const res = await post(anonEvent())
      expect(res.status).toBe(500)
      expect(await res.json()).toEqual({ error: 'customer lookup failed' })
      expect(customerCalls()).toHaveLength(1)
      expectNothingProvisioned()
    },
  )

  it('another 4xx (400) is a genuine miss: still 200 unmatched, nothing provisioned', async () => {
    paddleAnswers(400)
    const res = await post(anonEvent())
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, unmatched: true })
    expectNothingProvisioned()
  })

  it.each([404, 429, 503])('Paddle answering %i stays transient: 500 and nothing provisioned', async (status) => {
    paddleAnswers(status)
    const res = await post(anonEvent())
    expect(res.status).toBe(500)
    expectNothingProvisioned()
  })

  it('a 200 with the checkout email provisions the account, writes the row and sends the claim email', async () => {
    paddleAnswers(200, { data: { id: 'ctm_anon', email: 'anon@example.com' } })
    const res = await post(anonEvent())
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true })
    const [url, init] = customerCalls()[0]
    expect(String(url)).toMatch(/\/customers\/ctm_anon$/)
    expect((init?.headers as Record<string, string>).Authorization).toBe('Bearer pdl_apikey_test')
    expect(createdUsers).toEqual(['anon@example.com'])
    expect(upserts).toHaveLength(1)
    expect(upserts[0]).toMatchObject({
      user_id: 'u_new_1',
      status: 'active',
      paddle_customer_id: 'ctm_anon',
      paddle_subscription_id: 'sub_anon',
    })
    expect(row).toMatchObject({ user_id: 'u_new_1', status: 'active' })
    expect(users.u_new_1.user_metadata).toMatchObject({ anon_provisioned: true })
    expect(sentSubjects()).toEqual(['Sign in to your AI Canvas Premium account'])
  })

  it('PADDLE_API_KEY unset stays transient: 500, Paddle is never called, nothing provisioned', async () => {
    delete process.env.PADDLE_API_KEY
    paddleAnswers(200, { data: { email: 'anon@example.com' } })
    const res = await post(anonEvent())
    expect(res.status).toBe(500)
    expect(customerCalls()).toHaveLength(0)
    expectNothingProvisioned()
  })

  it('a signed-in buyer never reaches the customers endpoint, so a 403 from Paddle cannot touch them', async () => {
    paddleAnswers(403)
    const res = await post(event('2026-09-24T08:19:05.000Z'))
    expect(res.status).toBe(200)
    expect(customerCalls()).toHaveLength(0)
    expect(createdUsers).toEqual([])
    expect(upserts).toHaveLength(1)
    expect(row).toMatchObject({ user_id: 'u1', status: 'active', paddle_subscription_id: 'sub_1' })
    expect(sentSubjects()).toEqual(['You just got superpowers'])
  })

  it('an existing subscriber renewing without custom_data resolves by customer id and never calls Paddle', async () => {
    paddleAnswers(403)
    row = {
      user_id: 'u1',
      status: 'active',
      paddle_customer_id: 'ctm_anon',
      last_event_at: '2026-08-24T00:00:00Z',
      welcome_claimed_at: '2026-08-01T00:00:00Z',
    }
    const res = await post(anonEvent())
    expect(res.status).toBe(200)
    expect(reads).toContainEqual(['user_subscriptions', 'paddle_customer_id', 'ctm_anon'])
    expect(customerCalls()).toHaveLength(0)
    expect(createdUsers).toEqual([])
    expect(upserts).toHaveLength(1)
    expect(row).toMatchObject({ user_id: 'u1', status: 'active', last_event_at: '2026-09-24T08:19:05.000Z' })
    expect(sentSubjects()).toEqual([])
  })
})

// One row per account, and an account can hold two Paddle subscriptions (a card
// fails, the old one sits past_due, the customer buys a new one).
function subEvent(o: { id: string; status: string; at: string; type?: string }) {
  return JSON.stringify({
    event_type: o.type ?? `subscription.${o.status === 'active' ? 'updated' : o.status}`,
    occurred_at: o.at,
    data: {
      id: o.id,
      status: o.status,
      customer_id: 'ctm_1',
      custom_data: { user_id: 'u1' },
      current_billing_period: { ends_at: '2026-12-24T08:19:04Z' },
      items: [{ price: { billing_cycle: { interval: 'month' } } }],
    },
  })
}

describe('POST /api/webhooks/paddle two subscriptions on one account', () => {
  const paying = () => ({
    user_id: 'u1',
    status: 'active',
    paddle_subscription_id: 'sub_new',
    paddle_customer_id: 'ctm_1',
    last_event_at: '2026-11-25T10:00:00.000Z',
    welcome_claimed_at: '2026-08-01T00:00:00Z',
  })

  it("the old subscription's cancel never touches the row of the one still being paid", async () => {
    row = paying()
    const res = await post(subEvent({ id: 'sub_old', status: 'canceled', at: '2026-12-01T00:00:00.000Z' }))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, ignored: 'other_subscription' })
    expect(upserts).toEqual([])
    expect(row).toEqual(paying())
  })

  it("the old subscription's past_due and paused are ignored the same way", async () => {
    row = paying()
    await post(subEvent({ id: 'sub_old', status: 'past_due', at: '2026-12-01T00:00:00.000Z' }))
    await post(subEvent({ id: 'sub_old', status: 'paused', at: '2026-12-02T00:00:00.000Z' }))
    expect(upserts).toEqual([])
    expect(row).toEqual(paying())
  })

  it('the whole story: past_due, a new purchase takes the row over, then the old one is cancelled', async () => {
    row = { ...paying(), status: 'past_due', paddle_subscription_id: 'sub_old' }
    expect((await post(subEvent({ id: 'sub_new', status: 'active', at: '2026-11-26T00:00:00.000Z', type: 'subscription.activated' }))).status).toBe(200)
    expect(row).toMatchObject({ status: 'active', paddle_subscription_id: 'sub_new' })
    expect((await post(subEvent({ id: 'sub_old', status: 'canceled', at: '2026-12-10T00:00:00.000Z' }))).status).toBe(200)
    expect(row).toMatchObject({ status: 'active', paddle_subscription_id: 'sub_new', last_event_at: '2026-11-26T00:00:00.000Z' })
  })

  it("the row's OWN subscription still cancels", async () => {
    row = paying()
    const res = await post(subEvent({ id: 'sub_new', status: 'canceled', at: '2026-12-01T00:00:00.000Z' }))
    expect(res.status).toBe(200)
    expect(row).toMatchObject({ status: 'canceled', paddle_subscription_id: 'sub_new' })
  })

  it('a row that tracks a finished subscription is not protected: another subscription may write it', async () => {
    row = { ...paying(), status: 'canceled', paddle_subscription_id: 'sub_old' }
    await post(subEvent({ id: 'sub_new', status: 'past_due', at: '2026-12-01T00:00:00.000Z' }))
    expect(row).toMatchObject({ status: 'past_due', paddle_subscription_id: 'sub_new' })
  })

  it('a row read that fails answers 500 and writes nothing, so Paddle re-delivers', async () => {
    row = paying()
    readFails = true
    const res = await post(subEvent({ id: 'sub_new', status: 'canceled', at: '2026-12-01T00:00:00.000Z' }))
    expect(res.status).toBe(500)
    expect(upserts).toEqual([])
    expect(row).toEqual(paying())
  })
})

describe('POST /api/webhooks/paddle events that arrive together land in order', () => {
  const start = () => ({
    user_id: 'u1',
    status: 'active',
    paddle_subscription_id: 'sub_1',
    paddle_customer_id: 'ctm_1',
    last_event_at: '2026-11-24T00:00:00.000Z',
    welcome_claimed_at: '2026-08-01T00:00:00Z',
  })

  // Both deliveries read the row before either writes, so both pass the stale
  // check. The recovery (newer) writes first; the past_due (older) must not land.
  it('an older past_due delivered with the recovery that followed it does not win', async () => {
    row = start()
    const [newer, older] = await Promise.all([
      post(subEvent({ id: 'sub_1', status: 'active', at: '2026-11-24T23:50:00.000Z' })),
      post(subEvent({ id: 'sub_1', status: 'past_due', at: '2026-11-24T23:45:00.000Z' })),
    ])
    expect(newer.status).toBe(200)
    expect(older.status).toBe(200)
    expect(await older.json()).toEqual({ ok: true, stale: true })
    expect(upserts).toHaveLength(1)
    expect(row).toMatchObject({ status: 'active', last_event_at: '2026-11-24T23:50:00.000Z' })
  })

  it('the other arrival order ends in the same state', async () => {
    row = start()
    await Promise.all([
      post(subEvent({ id: 'sub_1', status: 'past_due', at: '2026-11-24T23:45:00.000Z' })),
      post(subEvent({ id: 'sub_1', status: 'active', at: '2026-11-24T23:50:00.000Z' })),
    ])
    expect(row).toMatchObject({ status: 'active', last_event_at: '2026-11-24T23:50:00.000Z' })
  })

  it('a fast-path row that lands in the instant before the insert still takes the event', async () => {
    rowLandsBeforeInsert = { user_id: 'u1', status: 'active', welcome_claimed_at: '2026-08-01T00:00:00Z' }
    const res = await post(subEvent({ id: 'sub_1', status: 'active', at: '2026-11-24T23:50:00.000Z' }))
    expect(await res.json()).toEqual({ ok: true })
    expect(row).toMatchObject({ paddle_subscription_id: 'sub_1', last_event_at: '2026-11-24T23:50:00.000Z' })
  })

  it('a row the checkout fast path made (no watermark yet) takes the first event', async () => {
    row = { user_id: 'u1', status: 'active', welcome_claimed_at: '2026-08-01T00:00:00Z' }
    await post(subEvent({ id: 'sub_1', status: 'active', at: '2026-11-24T23:50:00.000Z' }))
    expect(row).toMatchObject({ paddle_subscription_id: 'sub_1', last_event_at: '2026-11-24T23:50:00.000Z' })
  })
})
