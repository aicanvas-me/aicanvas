import { describe, it, expect, vi, beforeAll, beforeEach, afterAll, afterEach } from 'vitest'
import { copyFileSync, existsSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'

// Only the identity layer is stubbed. The registry reads the REAL registry-data/ files through
// the real /r handler in process, so these cases prove what an agent receives end to end.
vi.mock('@/app/lib/entitlement', () => ({ getEntitlement: vi.fn() }))
vi.mock('@/app/lib/track-pull', () => ({ trackPull: vi.fn() }))
// after() needs a live request scope; here the deferred work (analytics) just runs.
vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  after: (fn: () => unknown) => void fn(),
}))
vi.mock('@/app/lib/supabase/admin', () => ({
  createAdminClient: () => ({
    auth: { admin: { getUserById: async () => ({ data: { user: { email: 'maria@example.com' } } }) } },
  }),
}))
// The sign-in store is stubbed; app/lib/mcp-oauth.test.ts covers it.
const oauth = vi.hoisted(() => ({ agentForAccessToken: vi.fn(), endConnection: vi.fn() }))
vi.mock('@/app/lib/mcp-oauth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/app/lib/mcp-oauth')>()),
  agentForAccessToken: oauth.agentForAccessToken,
  endConnection: oauth.endConnection,
}))

import { GET, POST } from './route'
import { getEntitlement } from '@/app/lib/entitlement'
import { trackPull } from '@/app/lib/track-pull'

const mockedGetEntitlement = vi.mocked(getEntitlement)
const TOKEN = 'aic_' + 'c'.repeat(48)
const FREE_SLUG = 'peel-corner-reveal'
const PREMIUM_SLUG = 'filter-menu'
// The premium cases read the real registry-data/<premium slug>.json, which the
// vault injects. A clone still runs every door, token and free-account case.
const premiumInjected = existsSync(join(process.cwd(), 'registry-data', `${PREMIUM_SLUG}.json`))
const itPremium = premiumInjected ? it : it.skip
const describePremium = premiumInjected ? describe : describe.skip

// registry-data/ only holds the catalog when the icon set is present; the MCP fixture stands in.
const catalog = join(process.cwd(), 'registry-data/icons-index.json')
let wrote = false
beforeAll(() => {
  if (existsSync(catalog)) return
  copyFileSync(join(process.cwd(), 'mcp/test/fixtures/icons-index.json'), catalog)
  wrote = true
})
afterAll(() => {
  if (wrote) rmSync(catalog)
})

function rpc(method: string, params: unknown, auth: string | null = `Bearer ${TOKEN}`, url = 'https://mcp.aicanvas.me/') {
  const headers: Record<string, string> = {
    'content-type': 'application/json',
    accept: 'application/json, text/event-stream',
  }
  if (auth) headers.authorization = auth
  return POST(
    new Request(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    }),
  )
}

async function call(name: string, args: Record<string, unknown> = {}) {
  const res = await rpc('tools/call', { name, arguments: args })
  expect(res.status).toBe(200)
  const body = await res.json()
  return body.result as {
    content: Array<{ text: string }>
    structuredContent?: Record<string, unknown>
    isError?: boolean
  }
}

function asPlan(tier: 'free' | 'premium') {
  mockedGetEntitlement.mockResolvedValue({ tier, userId: 'user-1' })
}

beforeEach(() => {
  process.env.HOSTED_MCP = 'on'
  mockedGetEntitlement.mockReset()
  vi.mocked(trackPull).mockReset()
})

afterEach(() => {
  delete process.env.HOSTED_MCP
  delete process.env.HOSTED_MCP_OAUTH
  delete process.env.FREE_ACCOUNT_GATE
})

describe('hosted MCP: the door', () => {
  it('answers 404 while HOSTED_MCP is off', async () => {
    delete process.env.HOSTED_MCP
    const res = await rpc('tools/list', {})
    expect(res.status).toBe(404)
    expect(mockedGetEntitlement).not.toHaveBeenCalled()
  })

  it('answers a signed-in GET with 405 instead of an empty stream', async () => {
    asPlan('free')
    const res = await GET(new Request('https://mcp.aicanvas.me/', { headers: { authorization: `Bearer ${TOKEN}` } }))
    expect(res.status).toBe(405)
    expect(res.headers.get('Allow')).toBe('POST')
  })

  it('asks for a credential with a 401 when none is sent', async () => {
    const res = await rpc('tools/list', {}, null)
    expect(res.status).toBe(401)
    expect(res.headers.get('WWW-Authenticate')).toContain('Bearer')
    expect(mockedGetEntitlement).not.toHaveBeenCalled()
  })

  it('answers invalid_token when the key matches no account (rotated)', async () => {
    mockedGetEntitlement.mockResolvedValue({ tier: 'anonymous', userId: null, tokenUnknown: true })
    const res = await rpc('tools/list', {})
    expect(res.status).toBe(401)
    expect((await res.json()).error).toBe('invalid_token')
  })

  it('answers 503, never a downgrade, when the subscription read fails', async () => {
    mockedGetEntitlement.mockRejectedValue(new Error('db down'))
    const res = await rpc('tools/list', {})
    expect(res.status).toBe(503)
  })

  it('refuses a body over 1 MB before reading it as a message', async () => {
    asPlan('free')
    const res = await rpc('tools/call', { name: 'validate_usage', arguments: { code: 'x'.repeat(1_100_000) } })
    expect(res.status).toBe(413)
  })

  it('refuses a batch of more than 100 messages', async () => {
    asPlan('free')
    const batch = Array.from({ length: 101 }, (_, id) => ({ jsonrpc: '2.0', id, method: 'ping' }))
    const res = await POST(
      new Request('https://mcp.aicanvas.me/', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json, text/event-stream',
          authorization: `Bearer ${TOKEN}`,
        },
        body: JSON.stringify(batch),
      }),
    )
    expect(res.status).toBe(400)
  })

  it('refuses a call with more entries than any tool needs', async () => {
    asPlan('free')
    const tags = Object.fromEntries(Array.from({ length: 2001 }, (_, i) => [`T${i}`, 'x']))
    const result = await call('validate_usage', { code: '<T1 />', tags })
    expect(result.isError).toBe(true)
    expect(result.content[0].text).toContain('more than the maximum')
  })

  it.each([
    ['search_components', 'query', 1000],
    ['search_icons', 'query', 1000],
    ['get_component_props', 'slug', 500],
  ])('%s takes a %s of %i characters and refuses one more', async (tool, field, max) => {
    asPlan('free')
    const ok = await call(tool, { [field]: 'button '.repeat(200).slice(0, max) })
    if (field === 'query') expect(ok.isError).toBeFalsy()
    else expect(ok.content[0].text).not.toContain('Invalid arguments')
    const over = await call(tool, { [field]: 'x'.repeat(max + 1) })
    expect(over.isError).toBe(true)
    expect(over.content[0].text).toContain('Invalid arguments')
  })

  it('validate_usage takes a long path and full-size code, and refuses one character more', async () => {
    asPlan('free')
    const args = { code: ' '.repeat(200_000), path: 'p'.repeat(4096), tags: { Button: 's'.repeat(500) } }
    expect((await call('validate_usage', args)).isError).toBeFalsy()
    for (const over of [
      { code: ' '.repeat(200_001) },
      { path: 'p'.repeat(4097) },
      { tags: { Button: 's'.repeat(501) } },
      { tags: { ['B'.repeat(501)]: 'andromeda-button-system' } },
    ]) {
      const result = await call('validate_usage', { ...args, ...over })
      expect(result.isError).toBe(true)
    }
  })

  // Each file ends in a component with a wrong prop, so a checker that gives up early fails too.
  const WRONG = '\n<Button nope="x">Save</Button>'
  const TAGS = { Button: 'andromeda-button-system' }

  it.each([
    ['many tags', '<A />\n'.repeat(30_000), 30_002],
    ['a long run of spaces', 'import' + ' '.repeat(190_000), 2],
    ['unclosed imports', 'import {a '.repeat(19_000), 2],
  ])('checks a large file with %s in seconds, not minutes', async (_, code, line) => {
    asPlan('free')
    const started = performance.now()
    const result = await call('validate_usage', { code: code + WRONG, tags: TAGS })
    expect(performance.now() - started).toBeLessThan(4000)
    expect(result.isError).toBeFalsy()
    expect(result.structuredContent?.issues).toEqual([expect.objectContaining({ line, prop: 'nope' })])
  })

  it.each([
    ['a prop', '<Dialog footer={<Button variant="wrong">Save</Button>} />'],
    ['a prop two levels down', '<Page aside={<Card footer={<Button variant="wrong" />} />} />'],
    ['the children of a prop', '<Dialog footer={<Row><Button variant="wrong" /></Row>} />'],
    ['a list built in a prop', '<List items={rows.map((r) => <Button key={r} variant="wrong" />)} />'],
  ])('checks a component passed in %s', async (_, code) => {
    asPlan('free')
    const result = await call('validate_usage', { code, tags: TAGS })
    expect(result.structuredContent).toMatchObject({ errors: 1 })
    expect(result.structuredContent?.issues).toEqual([expect.objectContaining({ severity: 'error', prop: 'variant' })])
  })

  it('checks components passed in props thousands of levels deep in seconds', async () => {
    asPlan('free')
    const depth = 19_000
    const code = '<A x={'.repeat(depth) + '<Button nope="x" />' + '} />'.repeat(depth)
    const started = performance.now()
    const result = await call('validate_usage', { code, tags: TAGS })
    expect(performance.now() - started).toBeLessThan(4000)
    expect(result.structuredContent?.issues).toEqual([expect.objectContaining({ prop: 'nope' })])
  })

  // Unfinished props once re-read a blank tail per prop; a letter tail was always fast.
  it('checks an unfinished file with a long blank tail as fast as one without', async () => {
    asPlan('free')
    const time = async (fill: string) => {
      const head = "<A x={''||".repeat(10_000)
      const started = performance.now()
      expect((await call('validate_usage', { code: head + fill.repeat(199_000 - head.length) })).isError).toBeFalsy()
      return performance.now() - started
    }
    const letters = await time('x')
    expect(await time(' ')).toBeLessThan(3 * letters + 100)
  })

  it.each([
    ['a word with an apostrophe', `<Dialog footer={<Row>Don't forget <Button variant="wrong" /></Row>} />\n<Button nope />`],
    ['an apostrophe in a lowercase tag', `<Dialog footer={<b>Don't</b>} action={<Button variant="wrong" />} />\n<Button nope />`],
    ['quoted text in a prop', `<Dialog footer={<Row>"Done", he said <Button variant="wrong" /></Row>} />\n<Button nope />`],
    ['quoted text ending in punctuation', `<Dialog footer={<Row>"OK!" <Button variant="wrong" /></Row>} />\n<Button nope />`],
    ['a word and a bracket in text', `<p>Click <Button variant="wrong">(save)</Button></p>\n<Button nope />`],
  ])('checks the components after %s', async (_, code) => {
    asPlan('free')
    const result = await call('validate_usage', { code, tags: TAGS })
    expect(result.structuredContent?.issues).toEqual([
      expect.objectContaining({ line: 1, prop: 'variant', severity: 'error' }),
      expect.objectContaining({ line: 2, prop: 'nope' }),
    ])
  })

  it.each([
    ['a prop value on two lines', '<Button aria-label="Save\nchanges" variant="wrong" />\n<Button nope />', [1, 3]],
    ['a generic arrow function in a prop', '<Button onClick={<T,>(x: T) => x} variant="wrong" />\n<Button nope />', [1, 2]],
    ['a constrained generic in a prop', '<Button onClick={<T extends string>(x: T) => x} variant="wrong" />\n<Button nope />', [1, 2]],
    ['a const generic in a prop', '<Button onClick={<const T,>(x: T) => x} variant="wrong" />\n<Button nope />', [1, 2]],
    ['a generic with a default in a prop', '<Button onClick={<T = string,>(x: T) => x} variant="wrong" />\n<Button nope />', [1, 2]],
    ['a generic constrained to {} in a prop', '<Button onClick={<T extends{}>(x: T) => x} variant="wrong" />\n<Button nope />', [1, 2]],
    ['a component with a prop named extends', '<Dialog footer={<Button extends = "foo" variant="wrong" />} />\n<Button nope />', [1, 2]],
    ['a component whose last prop is extends', '<Dialog footer={<Button variant="wrong" extends/>} />\n<Button nope />', [1, 2]],
  ])('reads every prop after %s', async (_, code, [first, second]) => {
    asPlan('free')
    const result = await call('validate_usage', { code, tags: TAGS })
    // An extends prop is itself outside the Button API, so only these two are asserted.
    expect(result.structuredContent?.issues).toEqual(expect.arrayContaining([
      expect.objectContaining({ line: first, prop: 'variant', severity: 'error' }),
      expect.objectContaining({ line: second, prop: 'nope' }),
    ]))
    expect(result.structuredContent?.checked).toHaveLength(2)
  })

  it('checks unfinished props that open quotes on every line in seconds', async () => {
    asPlan('free')
    const started = performance.now()
    const result = await call('validate_usage', { code: '<A "\nx="\ny={'.repeat(16_000), tags: TAGS })
    expect(result.isError).toBeFalsy()
    expect(performance.now() - started).toBeLessThan(2000)
  })

  it('does not count a component written inside a string in a prop', async () => {
    asPlan('free')
    const code = `<Dialog footer={() => { throw '<Button variant="wrong" />' }} />\n<Button nope />`
    const result = await call('validate_usage', { code, tags: TAGS })
    expect(result.structuredContent?.checked).toEqual([expect.objectContaining({ tag: 'Button', line: 2 })])
  })

  it.each([
    ['with a space', 'items.map <Button> (x => x)'],
    ['without a space', 'items.map<Button>(x => x)'],
  ])('does not count a type argument %s as a component', async (_, expr) => {
    asPlan('free')
    const code = `<Dialog footer={${expr}} />\n<List items={items.map((x) => <Button variant="wrong" />)} />`
    const result = await call('validate_usage', { code, tags: TAGS })
    expect(result.structuredContent?.checked).toEqual([expect.objectContaining({ tag: 'Button', line: 2 })])
  })

  it.each([
    ['lodash/toString', 'import toString from "lodash/toString"'],
    ['a path named constructor', 'import x from "./constructor"'],
    ['a name like hasOwnProperty', 'import { hasOwnProperty } from "@/components/aicanvas/andromeda-pro/button"'],
  ])('checks a file that imports %s', async (_, line) => {
    asPlan('free')
    const result = await call('validate_usage', { code: line + WRONG, tags: TAGS })
    expect(result.isError).toBeFalsy()
    expect(result.structuredContent?.issues).toEqual([expect.objectContaining({ line: 2, prop: 'nope' })])
  })

  it('says a tag forced to a built-in name has no documented API', async () => {
    asPlan('free')
    const result = await call('validate_usage', { code: '<Button nope="x" />', tags: { Button: 'toString' } })
    expect(result.isError).toBeFalsy()
    expect(result.structuredContent?.unresolved).toEqual([expect.stringContaining('no documented API')])
  })

  it('finds nothing wrong in a correct file', async () => {
    asPlan('free')
    const result = await call('validate_usage', { code: '<Button>Save</Button>', tags: TAGS })
    expect(result.structuredContent).toMatchObject({ checked: [{ tag: 'Button' }], issues: [], errors: 0, warnings: 0 })
    expect(result.structuredContent).not.toHaveProperty('truncated')
  })

  it('lists the first 200 issues, counts them all and says the list is cut', async () => {
    asPlan('free')
    const result = await call('validate_usage', { code: WRONG.repeat(300), tags: TAGS })
    expect(result.structuredContent).toMatchObject({
      warnings: 300,
      truncated: true,
      totals: { checked: 300, issues: 300, unresolved: 0 },
    })
    expect(result.structuredContent?.issues).toHaveLength(200)
    expect(result.content[0].text).toContain('Showing 200 of 300, errors first')
  })

  it('shows the one real error even when hundreds of hints come before it', async () => {
    asPlan('free')
    const hints = '<Button {...rest} nope="x">Save</Button>\n'.repeat(250)
    const result = await call('validate_usage', { code: `${hints}<Button variant="wrong">Save</Button>`, tags: TAGS })
    const issues = result.structuredContent?.issues as Array<{ severity: string; line: number }>
    expect(issues).toHaveLength(200)
    expect(issues[0]).toMatchObject({ severity: 'error', line: 251 })
  })

  it.each([
    ['a very long component name', 'B'.repeat(5000), '@/components/aicanvas/andromeda-pro/button'],
    ['a very long import path', 'Button', `${'../'.repeat(5000)}components/aicanvas/andromeda-pro/button`],
  ])('checks a component with %s', async (_, name, path) => {
    asPlan('free')
    const code = `import { Button as ${name} } from "${path}"\n<${name} nope="x" />`
    const result = await call('validate_usage', { code })
    expect(result.structuredContent?.issues).toEqual([expect.objectContaining({ line: 2, prop: 'nope' })])
  })

  // Measured against a one-word search, so a busy or slow machine does not change the outcome.
  it('searches 250 words in far less than 250 times the work of one', async () => {
    asPlan('free')
    const time = async (query: string) => {
      const started = performance.now()
      for (let i = 0; i < 5; i++) expect((await call('search_icons', { query })).isError).toBeFalsy()
      return performance.now() - started
    }
    await time('warm up')
    const one = await time('100')
    const many = await time(Array.from({ length: 250 }, (_, i) => (1296 + i).toString(36)).join(' '))
    expect(many / one).toBeLessThan(20)
  }, 60_000)

  it('initializes with instructions for the agent', async () => {
    asPlan('free')
    const res = await rpc('initialize', {
      protocolVersion: '2025-03-26',
      capabilities: {},
      clientInfo: { name: 'test', version: '0' },
    })
    const body = await res.json()
    expect(body.result.serverInfo.name).toBe('aicanvas')
    expect(body.result.instructions).toContain('get_install_command')
  })

  it('lists whoami next to the shared tools', async () => {
    asPlan('free')
    const res = await rpc('tools/list', {})
    const names = (await res.json()).result.tools.map((t: { name: string }) => t.name)
    expect(names).toContain('whoami')
    expect(names).toContain('get_install_command')
  })
})

describe('hosted MCP: AI agent sign-in', () => {
  const STORED_KEY = 'aic_' + 'a'.repeat(48)
  const AGENT = 'aicm_at_' + 'x'.repeat(43)

  beforeEach(() => {
    process.env.HOSTED_MCP_OAUTH = 'on'
    oauth.agentForAccessToken.mockReset()
    oauth.agentForAccessToken.mockResolvedValue({ grantId: 'grant-1', userId: 'user-1', key: STORED_KEY })
    oauth.endConnection.mockReset()
  })

  it('points an agent with no credential at the discovery document', async () => {
    const res = await rpc('tools/list', {}, null)
    expect(res.status).toBe(401)
    expect(res.headers.get('WWW-Authenticate')).toBe(
      'Bearer resource_metadata="https://mcp.aicanvas.me/.well-known/oauth-protected-resource"',
    )
  })

  it("serves a signed-in agent with the account's current API key", async () => {
    asPlan('free')
    const res = await rpc('tools/list', {}, `Bearer ${AGENT}`)
    expect(res.status).toBe(200)
    const sent = mockedGetEntitlement.mock.calls[0][0] as Request
    expect(sent.headers.get('authorization')).toBe(`Bearer ${STORED_KEY}`)
  })

  it('offers the disconnect tool to a signed-in agent only, and it ends that connection', async () => {
    asPlan('free')
    const names = async (auth: string) =>
      (await (await rpc('tools/list', {}, auth)).json()).result.tools.map((t: { name: string }) => t.name)
    expect(await names(`Bearer ${AGENT}`)).toContain('disconnect')
    expect(await names(`Bearer ${TOKEN}`)).not.toContain('disconnect')

    const res = await rpc('tools/call', { name: 'disconnect', arguments: {} }, `Bearer ${AGENT}`)
    expect(res.status).toBe(200)
    expect(oauth.endConnection).toHaveBeenCalledWith('grant-1')
  })

  it('refuses a Supabase session token: only our own tokens sign an agent in', async () => {
    const jwt = ['h', Buffer.from(JSON.stringify({ sub: 'user-1', client_id: 'c' })).toString('base64url'), 's'].join('.')
    const res = await rpc('tools/list', {}, `Bearer ${jwt}`)
    expect(res.status).toBe(401)
    expect(oauth.agentForAccessToken).not.toHaveBeenCalled()
    expect(mockedGetEntitlement).not.toHaveBeenCalled()
  })

  it('refuses a sign-in that has ended, and says how to sign in again', async () => {
    oauth.agentForAccessToken.mockResolvedValue(null)
    const res = await rpc('tools/list', {}, `Bearer ${AGENT}`)
    expect(res.status).toBe(401)
    expect(res.headers.get('WWW-Authenticate')).toContain('error="invalid_token"')
    expect(res.headers.get('WWW-Authenticate')).toContain('resource_metadata=')
    expect(mockedGetEntitlement).not.toHaveBeenCalled()
  })

  it('refuses a signed-in account that has no live API key', async () => {
    oauth.agentForAccessToken.mockResolvedValue({ grantId: 'grant-1', userId: 'user-1', key: null })
    const res = await rpc('tools/list', {}, `Bearer ${AGENT}`)
    expect(res.status).toBe(401)
    expect(mockedGetEntitlement).not.toHaveBeenCalled()
  })

  it('answers 503, never a sign-in prompt, when the connection cannot be read', async () => {
    oauth.agentForAccessToken.mockRejectedValue(new Error('db down'))
    const res = await rpc('tools/list', {}, `Bearer ${AGENT}`)
    expect(res.status).toBe(503)
  })

  it('takes keys only while HOSTED_MCP_OAUTH is off', async () => {
    delete process.env.HOSTED_MCP_OAUTH
    const res = await rpc('tools/list', {}, `Bearer ${AGENT}`)
    expect(res.status).toBe(401)
    expect(res.headers.get('WWW-Authenticate')).toBe('Bearer realm="aicanvas", error="invalid_request"')
    expect(oauth.agentForAccessToken).not.toHaveBeenCalled()
  })

  it('still takes an API key with sign-in on', async () => {
    asPlan('premium')
    const res = await rpc('tools/list', {})
    expect(res.status).toBe(200)
    expect(oauth.agentForAccessToken).not.toHaveBeenCalled()
  })
})

describe('hosted MCP: a free account', () => {
  beforeEach(() => asPlan('free'))

  itPremium('labels premium items locked and free items included, with no command on a locked one', async () => {
    const r = await call('list_components', { limit: 200 })
    const items = r.structuredContent!.components as Array<{ slug: string; access: string; installCommand?: string }>
    const premium = items.find((c) => c.slug === PREMIUM_SLUG)!
    const free = items.find((c) => c.slug === FREE_SLUG)!
    expect(premium.access).toBe('locked')
    expect(premium.installCommand).toBeUndefined()
    expect(free.access).toBe('included')
    expect(free.installCommand).toContain(`token=${TOKEN}`)
  })

  itPremium('returns a preview and an upgrade line for a locked component, never a placeholder as source', async () => {
    const r = await call('get_component', { slug: PREMIUM_SLUG })
    expect(r.isError).toBeFalsy()
    expect(r.content[0].text).toContain('(locked)')
    expect(r.content[0].text).toContain('https://aicanvas.me/pricing')
    expect(r.structuredContent!.code).toBeUndefined()
  })

  itPremium('search says how many results are locked and offers the upgrade', async () => {
    const r = await call('search_components', { query: PREMIUM_SLUG.replace(/-/g, ' '), limit: 50 })
    const locked = r.structuredContent!.locked as number
    expect(locked).toBeGreaterThan(0)
    expect(r.structuredContent!.upgradeUrl).toBe('https://aicanvas.me/pricing?ref=mcp')
    expect(r.content[0].text).toContain('cannot install')
    expect(r.content[0].text).toContain('Next: show the user')
  })

  itPremium('refuses an install command for a locked component', async () => {
    const r = await call('get_install_command', { slug: PREMIUM_SLUG })
    expect(r.isError).toBe(true)
    expect(r.content[0].text).toContain('https://aicanvas.me/pricing')
  })

  it('returns the real source of a free component through /r in process', async () => {
    process.env.FREE_ACCOUNT_GATE = 'on' // as in production: the gate resolves the caller
    const r = await call('get_component', { slug: FREE_SLUG })
    expect(r.isError).toBeFalsy()
    expect(String(r.structuredContent!.code)).toContain('export default')
    expect(r.structuredContent!.iconFiles).toEqual([])
    expect(vi.mocked(trackPull)).toHaveBeenCalledWith('user-1', FREE_SLUG, 'standalone')
  })

  it('hands out an install command that carries the key', async () => {
    const r = await call('get_install_command', { slug: FREE_SLUG })
    expect(r.structuredContent!.installCommand).toBe(
      `npx shadcn@latest add "https://aicanvas.me/r/${FREE_SLUG}.json?token=${TOKEN}"`,
    )
  })

  // A local or preview server must not hand out commands that pull from production.
  it('points the install command at the site the agent connected through', async () => {
    const res = await rpc('tools/call', { name: 'get_install_command', arguments: { slug: FREE_SLUG } }, `Bearer ${TOKEN}`, 'http://localhost:3021/api/mcp')
    const { result } = await res.json()
    expect(result.structuredContent.installCommand).toBe(
      `npx shadcn@latest add "http://localhost:3021/r/${FREE_SLUG}.json?token=${TOKEN}"`,
    )
  })

  it('says who is signed in and on which plan', async () => {
    const r = await call('whoami')
    expect(r.content[0].text).toContain('maria@example.com')
    expect(r.structuredContent).toEqual({ email: 'maria@example.com', plan: 'free' })
  })
})

describePremium('hosted MCP: a premium account', () => {
  beforeEach(() => asPlan('premium'))

  it('gets the real source of a premium component', async () => {
    const r = await call('get_component', { slug: PREMIUM_SLUG })
    expect(r.isError).toBeFalsy()
    expect(r.content[0].text).not.toContain('(locked)')
    expect(String(r.structuredContent!.code)).toContain('export default')
    expect(String(r.structuredContent!.code)).not.toContain('PREMIUM_NOTICE')
  })

  it('hands over the icon files a premium component imports', async () => {
    const r = await call('get_component', { slug: PREMIUM_SLUG })
    const files = r.structuredContent!.iconFiles as Array<{ path: string; content: string }>
    expect(files.map((f) => f.path)).toContain('components/icons/IconBase.tsx')
    expect(files.length).toBeGreaterThan(1)
    expect(files.every((f) => f.content.includes('export'))).toBe(true)
  })

  it('search reports nothing locked for a premium account', async () => {
    const r = await call('search_components', { query: PREMIUM_SLUG.replace(/-/g, ' '), limit: 50 })
    expect(r.structuredContent!.locked).toBe(0)
    expect(r.structuredContent!.upgradeUrl).toBeUndefined()
    expect(r.content[0].text).not.toContain('cannot install')
  })

  it('labels everything included', async () => {
    const r = await call('list_components', { limit: 200 })
    const items = r.structuredContent!.components as Array<{ access: string }>
    expect(items.every((c) => c.access === 'included')).toBe(true)
  })
})

describe('hosted MCP: icons', () => {
  it('refuses a paid style to a free account and points at the free Line style', async () => {
    asPlan('free')
    const r = await call('get_icon_install', { name: 'search', style: 'solid' })
    expect(r.isError).toBe(true)
    expect(r.content[0].text).toContain('https://aicanvas.me/pricing')
    expect(r.content[0].text).toContain('style "line"')
  })

  it('hands a free account the Line command with its key', async () => {
    asPlan('free')
    const r = await call('get_icon_install', { name: 'search' })
    expect(r.structuredContent!.installCommand).toBe(
      `npx shadcn@latest add "https://aicanvas.me/r/icon-search.json?token=${TOKEN}"`,
    )
  })

  it('hands a premium account a paid style with its key', async () => {
    asPlan('premium')
    const r = await call('get_icon_install', { name: 'search', style: 'solid-duotone' })
    expect(r.isError).toBeFalsy()
    expect(r.structuredContent!.installCommand).toBe(
      `npx shadcn@latest add "https://aicanvas.me/r/icon-search-solid-duotone.json?token=${TOKEN}"`,
    )
  })

  it('refuses 3D to a free account and names its own file to a premium one', async () => {
    asPlan('free')
    expect((await call('get_icon_install', { name: 'search', style: '3d' })).isError).toBe(true)
    if (!readFileSync(catalog, 'utf8').includes('"style":"3d"')) return
    asPlan('premium')
    const r = await call('get_icon_install', { name: 'search', style: '3d' })
    expect(r.structuredContent!.installCommand).toBe(`npx shadcn@latest add "https://aicanvas.me/r/icon-search-in-3d.json?token=${TOKEN}"`)
    expect(r.structuredContent!.importLine).toBe("import { Search3D } from '@/components/icons/search-in-3d'")
  })
})
