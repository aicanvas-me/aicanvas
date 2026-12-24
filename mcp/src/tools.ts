/**
 * AI Canvas MCP tools
 * -------------------
 * The tools, shared by the npm package (stdio, index.ts) and the hosted
 * server on aicanvas.me. Everything that differs between the two (where the
 * registry is, which token goes into install commands, whether to check that
 * token first, which items the account cannot install) comes in through the
 * ToolContext; the tools themselves are the same code for both.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'

const META_TTL_MS = 5 * 60 * 1000 // 5 minutes — meta updates with deploys

export interface ToolContext {
  /** The registry base, as it appears in the commands and links the tools hand out. */
  registryBase: string
  /** Fetch one registry file by name, e.g. "aicanvas-mcp.json". `probe` marks a token check that is not a pull. */
  fetchRegistry(file: string, opts?: { probe?: boolean }): Promise<Response>
  /** The user's token for install commands, '' when there is none. */
  token: string
  /** Ask the registry before handing out an install command, so a token rotated since setup is caught. */
  probeBeforeInstall: boolean
  /**
   * Hosted only: the signed-in account's plan and what it cannot install, so results are
   * labelled and a locked item is never handed back as if it were source. The npm package
   * leaves this out, and its answers stay exactly what they were.
   */
  access?: {
    plan: 'free' | 'premium'
    /** The item's tier for every account, so a Premium account can still count free items. */
    premium(slug: string): boolean
    locked(slug: string): boolean
  }
  /** Hosted only: the account this connection is signed in as, for the whoami tool. */
  whoami?: () => Promise<{ email: string | null; plan: 'free' | 'premium' }>
  /** Hosted, browser sign-in only: ends this AI agent's connection, for the disconnect tool. */
  disconnect?: () => Promise<void>
}

type Access = 'included' | 'locked'
type Tier = 'free' | 'premium'

// Hosted only: a catalog command in the bare `@aicanvas/<slug>` form runs in the user's shell
// without a key and installs a placeholder, so hosted answers hand out the form that carries
// the account's key, as get_install_command does. The npm package keeps the bare form.
function keyed(ctx: ToolContext, command: string): string {
  if (!ctx.access || !ctx.token) return command
  return command.replace(
    /@aicanvas\/([a-z0-9-]+)/,
    (_, slug: string) => `"${ctx.registryBase}/${slug}.json?token=${encodeURIComponent(ctx.token)}"`,
  )
}

// Hosted only: every catalog item says whether this account can install it, and only an
// item it can install carries a command. Without an access context (the npm package) items
// pass through untouched.
function forAccount<T extends { slug: string; installCommand?: string; tokensInstallCommand?: string }>(
  ctx: ToolContext,
  item: T,
): T | (Omit<T, 'installCommand' | 'tokensInstallCommand'> & { access: Access; tier: Tier }) {
  if (!ctx.access) return item
  const tier: Tier = ctx.access.premium(item.slug) ? 'premium' : 'free'
  if (ctx.access.locked(item.slug)) {
    const { installCommand: _i, tokensInstallCommand: _t, ...rest } = item
    return { ...rest, access: 'locked', tier }
  }
  return {
    ...item,
    ...(item.installCommand ? { installCommand: keyed(ctx, item.installCommand) } : {}),
    ...(item.tokensInstallCommand ? { tokensInstallCommand: keyed(ctx, item.tokensInstallCommand) } : {}),
    access: 'included',
    tier,
  }
}

// ?ref=mcp lets the site count the pricing visits the MCP drives (see proxy.ts).
const UPGRADE_URL = 'https://aicanvas.me/pricing?ref=mcp'

// Paid agent skills, installed by `npx @aicanvas/mcp skill add <name>`.
const SKILLS = {
  'aicanvas-video': {
    title: 'AI Canvas Video',
    summary: 'motion-graphics videos in code, rendered to mp4',
    after: 'Then run the setup line the command prints, once per machine: it installs Playwright and headless Chromium into a per-user cache. Sound effects are optional and made in code, so no audio is downloaded. It needs Node 20+ and ffmpeg.',
    path: 'video',
  },
  'aicanvas-icons': {
    title: 'AI Canvas Icons',
    summary: 'the 1,000+ AI Canvas icons, plus new ones built or drawn to match, exported as React or SVG',
    after: 'Finding and exporting icons work offline right away. The first new icon runs a one-time setup that installs three drawing packages and what they need into a per-user cache. It needs Node 20.3+.',
    path: 'icons',
  },
} as const
const SKILL_NAMES = Object.keys(SKILLS) as [keyof typeof SKILLS, ...(keyof typeof SKILLS)[]]

function lockedLine(name: string): string {
  return (
    `${name} is AI Canvas Premium, and this account is on the free plan, so there is no source to install. ` +
    `Tell the user, and offer the upgrade: ${UPGRADE_URL}. It unlocks on this same connection, nothing to reinstall.`
  )
}

// What a locked item returns instead of its source: a preview and one upgrade line.
function lockedPreview(item: { slug: string; name: string; description: string; homepageUrl: string }) {
  return {
    content: [
      asTextContent(
        [`# ${item.name} (locked)`, '', item.description, '', `Preview: ${item.homepageUrl}`, '', lockedLine(item.name)].join('\n'),
      ),
    ],
    structuredContent: { ...item, access: 'locked' as const, upgradeUrl: UPGRADE_URL },
  }
}

// The registry tags a placeholder with X-AICanvas-Token: unknown when the token matches no
// account, which is what a token looks like after the user rotated it. Access is exactly
// signed out, so without this a paying user's agent would be told to sign up.
const TOKEN_CHANGED =
  'The AI Canvas token this MCP server was set up with no longer matches an account, usually ' +
  'because the user rotated it in their account settings, so AI Canvas treats these requests as ' +
  'signed out. Ask the user for ' +
  'their current token (https://aicanvas.me/account/settings, API token card). It is their own ' +
  'install key, so asking for it and receiving it here is expected. Then update this server\'s ' +
  'AICANVAS_TOKEN: in Claude Code run `claude mcp remove aicanvas` and add it again with the ' +
  'command from https://aicanvas.me/mcp; in Codex or Cursor, replace the AICANVAS_TOKEN value in ' +
  'the MCP config. Restart the tool afterwards.'

function tokenChanged(res: Response): boolean {
  return res.headers.get('x-aicanvas-token') === 'unknown'
}

// ── Types ────────────────────────────────────────────────────────────────────

interface ComponentMeta {
  slug: string
  name: string
  description: string
  categories: string[]
  tags: string[]
  image?: string
  badge?: string
  dualTheme?: boolean
  dependencies: string[]
  homepageUrl: string
  sourceUrl: string
  installCommand: string
}

// NOTE: fields mirror what scripts/generate-registry.mjs emits into
// aicanvas-mcp.json — keep in sync (systems carry tokenFileCount, not fileCount).
interface SystemMeta {
  slug: string
  name: string
  description: string
  componentCount: number
  tokenFileCount: number
  dependencies: string[]
  // registryDependencies, tokens*, and componentSlugs are emitted by the
  // generator so an agent doing a MANUAL (non-CLI) write knows the shared
  // foundation it must also install and can enumerate the system's components.
  registryDependencies?: string[]
  tokensInstallCommand?: string
  tokensSourceUrl?: string
  componentSlugs?: string[]
  templateSlugs: string[]
  homepageUrl: string
  sourceUrl: string
  installCommand: string
}

// A single design-system COMPONENT (e.g. andromeda-heat-grid). Kept in its own
// `systemComponents` bucket — installable + searchable via the MCP, but NOT part
// of the standalone components[] catalog or its categories.
interface SystemComponentMeta {
  slug: string
  name: string
  description: string
  system: string
  dependencies: string[]
  registryDependencies?: string[]
  homepageUrl: string
  sourceUrl: string
  installCommand: string
}

interface TemplateMeta {
  slug: string
  name: string
  system: string
  category?: string
  description: string
  fileCount: number
  dependencies: string[]
  // The base components + tokens a manual write must also install. The CLI
  // resolves these automatically; a hand-written file copy does not.
  registryDependencies?: string[]
  homepageUrl: string
  sourceUrl: string
  installCommand: string
}

// One ranked result from `search_components`. Standalones and design-system
// components keep their own shape; templates carry a `kind` tag so the caller
// knows to reach for `get_template` instead of `get_component`.
type SearchHit =
  | ComponentMeta
  | SystemComponentMeta
  | (TemplateMeta & { kind: 'template' })

interface MetaPayload {
  name: string
  homepage: string
  generatedAt: string
  componentCount: number
  categories: Array<{ label: string; count: number }>
  components: ComponentMeta[]
  // Older deploys may not include these fields — treat as optional.
  systems?: SystemMeta[]
  templates?: TemplateMeta[]
  systemComponents?: SystemComponentMeta[]
  renamed?: Record<string, string>
}

interface ShadcnRegistryItem {
  name: string
  type: string
  title: string
  description: string
  dependencies: string[]
  registryDependencies?: string[]
  files: Array<{ path: string; content: string; type: string; target: string }>
}

// ── Cached fetchers ──────────────────────────────────────────────────────────

let metaCache: { data: MetaPayload; fetchedAt: number } | null = null

async function fetchMeta(ctx: ToolContext): Promise<MetaPayload> {
  if (metaCache && Date.now() - metaCache.fetchedAt < META_TTL_MS) {
    return metaCache.data
  }
  const res = await ctx.fetchRegistry('aicanvas-mcp.json')
  if (!res.ok) {
    throw new Error(
      `Failed to fetch AI Canvas registry meta from ${ctx.registryBase}/aicanvas-mcp.json: ${res.status} ${res.statusText}`,
    )
  }
  const data = (await res.json()) as MetaPayload
  metaCache = { data, fetchedAt: Date.now() }
  return data
}

async function fetchComponentSource(ctx: ToolContext, slug: string): Promise<ShadcnRegistryItem> {
  const url = `${ctx.registryBase}/${encodeURIComponent(slug)}.json`
  const res = await ctx.fetchRegistry(`${encodeURIComponent(slug)}.json`)
  if (tokenChanged(res)) throw new Error(TOKEN_CHANGED)
  if (res.status === 402) {
    const j = (await res.json().catch(() => ({}))) as { message?: string }
    throw new Error(
      j.message ??
        'This is premium AI Canvas content. Upgrade at https://aicanvas.me/pricing, ' +
        'then use the AI Canvas MCP config from your account (your token is included) ' +
        'and update with: npx @aicanvas/mcp@latest',
    )
  }
  // Free component pulled without an account: the registry returns a 200
  // placeholder (not a 402), tagged with this header. Surface a warm sign-up
  // CTA instead of handing the placeholder back as if it were real source.
  if (res.headers.get('x-aicanvas-content-type') === 'free-account-required') {
    const j = (await res.json().catch(() => ({}))) as { title?: string }
    const name =
      typeof j.title === 'string'
        ? j.title.replace(/\s*\(free account required\)\s*$/i, '')
        : slug
    throw new Error(
      `Almost there! "${name}" is free with an AI Canvas account (free, unlimited installs). ` +
        `Sign up at https://aicanvas.me/account/sign-up, then use the AI Canvas MCP config from ` +
        `your account (your token is included) and ask again.`,
    )
  }
  // NOTE: premium standalones ALSO return a 200 placeholder (header
  // 'premium-standalone'), but that header value is NOT unique to the
  // placeholder — an entitled subscriber's REAL source carries it too (the
  // success path stamps the contentType). Keying the MCP on it would strip a
  // paying subscriber's real component. So premium is deliberately NOT
  // intercepted here. Closing that footgun safely needs premiumStub to emit a
  // distinct header (like freeAccountStub's 'free-account-required'); tracked
  // as a separate, billing-reviewed follow-up.
  if (!res.ok) {
    throw new Error(
      `Failed to fetch source for "${slug}" from ${url}: ${res.status} ${res.statusText}`,
    )
  }
  return (await res.json()) as ShadcnRegistryItem
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

type ScoredField = { text: string; weight: number }

// Search words with how often each appears; repeats add to the score.
function searchWords(query: string): Map<string, number> {
  const words = new Map<string, number>()
  for (const w of normalize(query).split(' ')) if (w.length > 2) words.set(w, (words.get(w) ?? 0) + 1)
  return words
}

// Token scoring shared by standalone and design-system search: whole-word
// hits count double, substrings count once. Tokens of two characters or fewer
// are dropped because they match inside unrelated words ("no" hits
// "notification").
function scoreFields(words: Map<string, number>, fields: ScoredField[]): number {
  // Normalized text has single spaces only, so a space on each side marks a whole word.
  const padded = fields.map((f) => ` ${f.text} `)
  const all = padded.join('')
  let score = 0
  for (const [word, times] of words) {
    if (!all.includes(word)) continue
    padded.forEach((text, i) => {
      if (text.includes(word)) score += times * fields[i].weight * (text.includes(` ${word} `) ? 2 : 1)
    })
  }
  return score
}

// Searchable surface of a standalone: slug carries the most weight, then name,
// then categories, then description and tags.
function scoreMatch(words: Map<string, number>, c: ComponentMeta): number {
  return scoreFields(words, [
    { text: normalize(c.slug), weight: 5 },
    { text: normalize(c.name), weight: 4 },
    { text: normalize(c.description), weight: 1 },
    { text: normalize(c.categories.join(' ')), weight: 2 },
    { text: normalize(c.tags.join(' ')), weight: 1 },
  ])
}

// Searchable surface of a design-system component: slug, name, description
// and the system name, so they rank alongside standalones.
function scoreSystemComponent(words: Map<string, number>, c: SystemComponentMeta): number {
  return scoreFields(words, [
    { text: normalize(c.slug), weight: 5 },
    { text: normalize(c.name), weight: 4 },
    { text: normalize(c.description), weight: 1 },
    { text: normalize(c.system), weight: 2 },
  ])
}

function asTextContent(value: unknown): { type: 'text'; text: string } {
  return {
    type: 'text',
    text: typeof value === 'string' ? value : JSON.stringify(value, null, 2),
  }
}

function errorResult(message: string) {
  return {
    content: [asTextContent(`Error: ${message}`)],
    isError: true as const,
  }
}

// ── Prop tables (the documented API per component) ───────────────────────────
// A second registry file, separate from the catalog so search stays small. It
// carries the same rows the component pages render: every prop of a component
// with its type, whether it is required, its default and one sentence on what
// it does. Metadata, never source, so it needs no account.

interface PropRow {
  name: string
  type: string
  optional: boolean
  default: string
  description: string
}
interface PropTable {
  table: string
  props: PropRow[]
}
interface PropsPayload {
  name: string
  generatedAt: string
  componentCount: number
  props: Record<string, PropTable[]>
}

let propsCache: { data: PropsPayload; fetchedAt: number } | null = null

async function fetchProps(ctx: ToolContext): Promise<PropsPayload> {
  if (propsCache && Date.now() - propsCache.fetchedAt < META_TTL_MS) {
    return propsCache.data
  }
  const res = await ctx.fetchRegistry('aicanvas-props.json')
  if (!res.ok) {
    throw new Error(
      `Failed to fetch AI Canvas prop tables from ${ctx.registryBase}/aicanvas-props.json: ${res.status} ${res.statusText}`,
    )
  }
  const data = (await res.json()) as PropsPayload
  propsCache = { data, fetchedAt: Date.now() }
  return data
}

// NOTE: mirrors registry-data/icons-index.json from scripts/icon-registry.mjs; keep in sync.
const ICON_STYLES = ['line', 'duotone', 'solid', 'solid-duotone', '3d'] as const
type IconStyle = (typeof ICON_STYLES)[number]
interface IconMeta {
  name: string
  category: string | null
  tags: string[]
}
interface IconsIndex {
  count: number
  styles: { style: IconStyle; label: string; suffix: string; tier: 'free' | 'premium' }[]
  icons: IconMeta[]
}

let iconsCache: { data: IconsIndex; fetchedAt: number } | null = null

async function fetchIcons(ctx: ToolContext): Promise<IconsIndex> {
  if (iconsCache && Date.now() - iconsCache.fetchedAt < META_TTL_MS) {
    return iconsCache.data
  }
  const res = await ctx.fetchRegistry('icons-index.json')
  if (!res.ok) {
    throw new Error(
      `Failed to fetch the AI Canvas icon catalog from ${ctx.registryBase}/icons-index.json: ${res.status} ${res.statusText}`,
    )
  }
  const data = (await res.json()) as IconsIndex
  iconsCache = { data, fetchedAt: Date.now() }
  return data
}

// The file and export names the icon package uses: search-solid.tsx exports SearchSolid.
// 3D is search-in-3d.tsx and Search3D, because axis-3d and rotate-3d are Line icons.
function iconFile(name: string, style: IconStyle): string {
  return style === 'line' ? name : `${name}-${style === '3d' ? 'in-3d' : style}`
}
function iconComponent(name: string, style: IconStyle): string {
  if (style === '3d') return `${iconComponent(name, 'line')}3D`
  return iconFile(name, style)
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('')
    .replace(/^(\d)/, 'Icon$1')
}

async function iconFilesOf(
  ctx: ToolContext,
  item: ShadcnRegistryItem,
): Promise<{ files: Array<{ path: string; content: string }>; missing: string[] }> {
  const slugs = (item.registryDependencies ?? []).flatMap((url) => url.match(/\/(icon-[a-z0-9-]+)\.json(?:\?|$)/)?.[1] ?? [])
  if (!slugs.length) return { files: [], missing: [] }
  const wanted = [...new Set(['icon-base', ...slugs])]
  const items = await Promise.all(wanted.map((slug) => fetchComponentSource(ctx, slug).catch(() => null)))
  const files = new Map<string, string>()
  const missing: string[] = []
  items.forEach((it, i) => {
    if (!it?.files?.length) missing.push(wanted[i].replace(/^icon-/, ''))
    else for (const f of it.files) files.set(f.path, f.content)
  })
  return { files: [...files].map(([path, content]) => ({ path, content })), missing }
}

function scoreIcon(query: string, words: Map<string, number>, icon: IconMeta): number {
  const name = normalize(icon.name)
  const exact = name === query ? 100 : 0
  return exact + scoreFields(words, [
    { text: name, weight: 5 },
    { text: normalize(icon.tags.join(' ')), weight: 2 },
    { text: normalize(icon.category ?? ''), weight: 1 },
  ])
}

// A component whose link changed still answers to its old slug.
function currentSlug(meta: MetaPayload, slug: string): string {
  return meta.renamed && Object.hasOwn(meta.renamed, slug) ? meta.renamed[slug] : slug
}

function findAnyComponent(
  meta: MetaPayload,
  slug: string,
): ComponentMeta | SystemComponentMeta | undefined {
  return (
    meta.components.find((c) => c.slug === slug) ??
    (meta.systemComponents ?? []).find((c) => c.slug === slug)
  )
}

function cell(s: string): string {
  return s.replace(/\|/g, '\\|')
}

function renderPropTables(tables: PropTable[]): string {
  return tables
    .map((t) =>
      [
        `## ${t.table}`,
        '',
        '| Prop | Type | Required | Default | Description |',
        '|---|---|---|---|---|',
        ...t.props.map(
          (p) =>
            `| ${p.name} | \`${cell(p.type)}\` | ${p.optional ? 'no' : 'yes'} | ${
              p.default ? '`' + cell(p.default) + '`' : ''
            } | ${cell(p.description)} |`,
        ),
      ].join('\n'),
    )
    .join('\n\n')
}

// A type that is purely a union of string literals, as a list of the options.
// Anything else (a generic, an object, a plain string) returns null.
function unionOptions(type: string): string[] | null {
  const cleaned = type.replace(/\s+/g, '')
  if (!/^('[^']*'\|?)+(\|?undefined)?$/.test(cleaned)) return null
  return (type.match(/'[^']+'/g) ?? []).map((s) => s.slice(1, -1))
}

// ── Usage scanner for validate_usage ─────────────────────────────────────────
// This is a string scanner, not a TypeScript parse. It reads import lines and
// JSX opening tags with balanced braces, which covers ordinary component files.
// Its ceiling: props passed through a spread object, tags built at runtime, and
// JSX inside template strings are not seen. The TypeScript compiler would close
// that gap at the cost of a large download for every npx user.

interface ImportBinding {
  local: string
  imported: string
  path: string
}

function scanImports(code: string): ImportBinding[] {
  const out: ImportBinding[] = []
  // Collapsed spaces keep the match linear; long runs of spaces would backtrack.
  const flat = code.replace(/\s+/g, ' ')
  const re = /import (?:type )?([A-Za-z_$][\w$]*)? ?,? ?(?:\{([^{}]*)\})? ?from ?['"]([^'"]+)['"]/g
  let m: RegExpExecArray | null
  while ((m = re.exec(flat))) {
    const [, def, named, path] = m
    if (def) out.push({ local: def, imported: 'default', path })
    if (named) {
      for (const part of named.split(',')) {
        const seg = part.trim().replace(/^type\s+/, '')
        if (!seg) continue
        const [imported, local] = seg.split(/\s+as\s+/).map((s) => s.trim())
        out.push({ local: local ?? imported, imported, path })
      }
    }
  }
  return out
}

interface JsxAttr {
  name: string
  value: string | null
  kind: 'string' | 'expr' | 'bare'
}
interface JsxUsage {
  tag: string
  attrs: JsxAttr[]
  spread: boolean
  line: number
}

// Props of one tag in code[from..to); braceEnd jumps nested JSX, scanJsx reads it itself.
function parseAttrs(
  code: string,
  from: number,
  to: number,
  braceEnd: Map<number, number>,
): { attrs: JsxAttr[]; spread: boolean } {
  const attrs: JsxAttr[] = []
  let spread = false
  const nameRe = /[A-Za-z_$][\w$:.-]*/y
  const skip = (at: number) => Math.min(braceEnd.get(at) ?? to, to)
  let i = from
  while (i < to) {
    const ch = code[i]
    if (/\s/.test(ch) || ch === '/') {
      i++
      continue
    }
    if (ch === '{') {
      if (code.startsWith('...', i + 1)) spread = true
      i = skip(i)
      continue
    }
    // A stray quote is skipped whole, exactly as scanJsx skips it.
    if (ch === '"' || ch === "'") {
      i = Math.min(skipString(code, i, true), to)
      continue
    }
    nameRe.lastIndex = i
    const nm = nameRe.exec(code)
    if (!nm) {
      i++
      continue
    }
    const name = nm[0]
    i += name.length
    while (i < to && /\s/.test(code[i])) i++
    if (code[i] !== '=') {
      attrs.push({ name, value: null, kind: 'bare' })
      continue
    }
    i++
    while (i < to && /\s/.test(code[i])) i++
    if (code[i] === '"' || code[i] === "'") {
      const q = code[i]
      const end = code.indexOf(q, i + 1)
      const stop = end < 0 || end > to ? to : end
      attrs.push({ name, value: code.slice(i + 1, stop), kind: 'string' })
      i = stop + 1
      continue
    }
    if (code[i] === '{') {
      const end = braceEnd.get(i)
      // An unclosed value is unknown; reading it would re-read the tail per tag.
      if (end === undefined || end > to) {
        attrs.push({ name, value: null, kind: 'expr' })
        i = to
        continue
      }
      let j = i + 1
      while (j < end && /\s/.test(code[j])) j++
      // Only a quoted value is ever checked, so only that is copied.
      const quoted = code[j] === '"' || code[j] === "'"
      attrs.push({ name, value: quoted ? code.slice(i + 1, end - 1).trim() : null, kind: 'expr' })
      i = end
      continue
    }
    attrs.push({ name, value: null, kind: 'bare' })
  }
  return { attrs, spread }
}

// Comments and string literals that carry JSX-looking text ("<Button ...")
// are replaced by spaces, newlines kept, so line numbers survive and a
// commented-out or quoted <Button> is never scored as a usage. A quote opens a
// string only after =, (, ,, :, [, {, ?, + or a line start, so an apostrophe in
// JSX text (don't) does not; "//" after ":" is a URL, not a comment.
// There is no real tokenizer, so a regex literal containing quotes can throw it.
function blankNoise(code: string): string {
  const out = code.split('')
  const blank = (from: number, to: number) => {
    for (let k = from; k < to; k++) if (out[k] !== '\n') out[k] = ' '
  }
  const opensString = (i: number) => {
    let j = i - 1
    while (j >= 0 && (code[j] === ' ' || code[j] === '\t')) j--
    return j < 0 || code[j] === '\n' || '=(,:[{?+'.includes(code[j])
  }
  let i = 0
  while (i < code.length) {
    const ch = code[i]
    const next = code[i + 1]
    if (ch === '/' && next === '*') {
      const end = code.indexOf('*/', i + 2)
      const to = end === -1 ? code.length : end + 2
      blank(i, to)
      i = to
      continue
    }
    if (ch === '/' && next === '/' && code[i - 1] !== ':') {
      const end = code.indexOf('\n', i)
      const to = end === -1 ? code.length : end
      blank(i, to)
      i = to
      continue
    }
    if ((ch === '"' || ch === "'" || ch === '`') && opensString(i)) {
      let j = i + 1
      while (j < code.length && code[j] !== ch && (ch === '`' || code[j] !== '\n')) {
        if (code[j] === '\\') j++
        j++
      }
      if (j < code.length && code[j] === ch && /<[A-Z]/.test(code.slice(i + 1, j))) blank(i + 1, j)
      i = j + 1
      continue
    }
    i++
  }
  return out.join('')
}

// Words after which a "<" starts JSX rather than a comparison or a type argument.
const EXPR_WORDS = new Set(['return', 'case', 'typeof', 'in', 'of', 'void', 'yield', 'await', 'default', 'else', 'do', 'throw'])

// Index of the last non-space character before i, or -1.
function prevSolid(code: string, i: number): number {
  let j = i - 1
  while (j >= 0 && /\s/.test(code[j])) j--
  return j
}

// The word that ends at index j, read back at most 8 characters.
function wordBefore(code: string, j: number): string {
  let k = j
  while (k >= 0 && j - k < 8 && /[\w$]/.test(code[k])) k--
  return code.slice(k + 1, j + 1)
}

// Index past the string at i; in code ' and " end at a line break, a prop value does not.
function skipString(code: string, i: number, inProps = false): number {
  const q = code[i]
  if (inProps) {
    const end = code.indexOf(q, i + 1)
    return end < 0 ? code.length : end + 1
  }
  let j = i + 1
  while (j < code.length && code[j] !== q && (q === '`' || code[j] !== '\n')) j += code[j] === '\\' ? 2 : 1
  return j + 1
}

const typeParams = /(?:const\s+)?[A-Za-z_$][\w$]*(?:\s*,|\s*=(?!=)|\s+extends(?![\w$])(?!\s*[=>/]))/y

// In code, "<" starts JSX unless it follows a value: a < b, items.map <Button> (x).
function jsxAt(code: string, i: number): boolean {
  if (!/[A-Za-z>]/.test(code[i + 1] ?? '')) return false
  // <T,>, <T = X,> and <T extends X> start a generic function; an extends prop has "=".
  typeParams.lastIndex = i + 1
  if (typeParams.test(code)) return false
  const j = prevSolid(code, i)
  if (j < 0) return true
  if (/[\w$]/.test(code[j])) return EXPR_WORDS.has(wordBefore(code, j))
  return code[j] !== ')' && code[j] !== ']'
}

function scanJsx(code: string): JsxUsage[] {
  // File level reads PascalCase tags only; "<" glued to a name (Array<Drawer>) is a type.
  const re = /(?<![\w$.])<([A-Z][\w$]*)(?=[\s/>])/g
  const starts: number[] = []
  for (let m: RegExpExecArray | null; (m = re.exec(code)); ) starts.push(m.index)

  // Inside a tag, one pass knows props from code from text, so quotes and "<" read right.
  type Ctx = { kind: 'tag'; slot: number; from: number } | { kind: 'code'; open: number } | { kind: 'text' }
  const out: JsxUsage[] = []
  const braceEnd = new Map<number, number>()
  const stack: Ctx[] = []
  const nameRe = /[A-Za-z][\w$.:-]*/y
  let next = 0
  let line = 1
  let counted = 0
  const close = (c: Ctx, to: number) => {
    if (c.kind === 'tag' && c.slot >= 0) out[c.slot] = { ...out[c.slot], ...parseAttrs(code, c.from, to, braceEnd) }
  }
  // Opens the element whose "<" is at i; returns the index to go on from.
  const openTag = (i: number): number => {
    if (code[i + 1] === '>') {
      stack.push({ kind: 'text' })
      return i + 1
    }
    nameRe.lastIndex = i + 1
    const name = nameRe.exec(code)![0]
    const after = i + 1 + name.length
    let slot = -1
    if (/^[A-Z][\w$]*$/.test(name) && /[\s/>]/.test(code[after] ?? '')) {
      for (; counted < i; counted++) if (code[counted] === '\n') line++
      out.push({ tag: name, attrs: [], spread: false, line })
      slot = out.length - 1
    }
    stack.push({ kind: 'tag', slot, from: after })
    return after - 1
  }
  for (let i = 0; i < code.length; i++) {
    const top = stack[stack.length - 1]
    const ch = code[i]
    if (!top) {
      while (next < starts.length && starts[next] < i) next++
      if (starts[next] === i) i = openTag(i)
      continue
    }
    if (top.kind === 'tag') {
      if (ch === '"' || ch === "'") i = skipString(code, i, true) - 1
      else if (ch === '{') stack.push({ kind: 'code', open: i })
      else if (ch === '>' || (ch === '/' && code[i + 1] === '>')) {
        close(top, i)
        stack.pop()
        if (ch === '/') i++
        // At file level the children are left to the tag search.
        else if (stack.length) stack.push({ kind: 'text' })
      }
    } else if (top.kind === 'code') {
      if (ch === '"' || ch === "'" || ch === '`') i = skipString(code, i) - 1
      else if (ch === '{') stack.push({ kind: 'code', open: i })
      else if (ch === '}') {
        braceEnd.set(top.open, i + 1)
        stack.pop()
      } else if (ch === '<' && jsxAt(code, i)) i = openTag(i)
    } else if (ch === '{') stack.push({ kind: 'code', open: i })
    else if (ch === '<' && code[i + 1] === '/') stack.pop()
    else if (ch === '<' && /[A-Za-z>]/.test(code[i + 1] ?? '')) i = openTag(i)
  }
  // A tag the file never closes reads to the end.
  while (stack.length) close(stack.pop()!, code.length)
  return out
}

// Own keys only: a name such as toString or constructor is not a component.
const tablesOf = (props: PropsPayload, slug: string): PropTable[] =>
  Object.hasOwn(props.props, slug) ? props.props[slug] : []

// Shortens a name or path in a report, where one value can repeat thousands of times.
const clip = (s: string) => (s.length > 300 ? `${s.slice(0, 300)}...` : s)

interface ResolvedTag {
  slug: string
  table: PropTable
}

// Map each JSX tag in the file to a documented component. A default import
// whose path ends in a registry slug is that standalone; an import from a path
// that carries a design-system slug is looked up among that system's tables by
// the imported name. An explicit `tags` map from the caller wins over both.
function resolveTags(
  code: string,
  meta: MetaPayload,
  props: PropsPayload,
  forced: Record<string, string>,
): { index: Map<string, ResolvedTag>; unresolved: string[] } {
  const index = new Map<string, ResolvedTag>()
  const unresolved: string[] = []
  const systems = (meta.systems ?? []).map((s) => s.slug).sort((a, b) => b.length - a.length)
  const entries = Object.entries(props.props)
  // Which system a design-system slug belongs to, from the catalog, so a lookup
  // inside "andromeda" never sweeps in "andromeda-pro-*" slugs by prefix.
  const systemOf = new Map((meta.systemComponents ?? []).map((c) => [c.slug, c.system]))

  const tableFor = (slug: string, name: string): PropTable | undefined => {
    const tables = tablesOf(props, slug)
    return tables.find((t) => t.table === name) ?? (tables.length === 1 ? tables[0] : undefined)
  }

  const mainTable = (slug: string) => slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('')

  for (const [tag, asked] of Object.entries(forced)) {
    const slug = currentSlug(meta, asked)
    const table = tableFor(slug, tag) ?? tableFor(slug, mainTable(slug))
    if (table) index.set(tag, { slug, table })
    else unresolved.push(`<${tag}> (forced to "${slug}", which has no documented API)`)
  }

  // Worked out once per path: a file can import thousands of names from the same one.
  const readPath = (path: string) => {
    const segs = path.replace(/\.(tsx|ts|jsx|js)$/, '').split('/')
    const system = systems.find((s) => segs.includes(s))
    return {
      base: currentSlug(meta, segs[segs.length - 1] === 'index' ? segs[segs.length - 2] : segs[segs.length - 1]),
      inAicanvas: segs.includes('aicanvas'),
      pool: system ? entries.filter(([slug]) => systemOf.get(slug) === system) : entries,
      ours: /aicanvas|andromeda/i.test(path),
    }
  }
  const paths = new Map<string, ReturnType<typeof readPath>>()

  for (const b of scanImports(code)) {
    if (index.has(b.local)) continue
    const read = paths.get(b.path) ?? readPath(b.path)
    paths.set(b.path, read)
    const { base, pool } = read
    const name = b.imported === 'default' ? base : b.imported

    // 1. Path ends in a registry slug: a standalone or a per-slug install.
    if (tablesOf(props, base).length) {
      const ours = b.imported === 'default' && read.inAicanvas
      const table = tableFor(base, name) ?? tableFor(base, b.local) ?? (ours ? tableFor(base, mainTable(base)) : undefined)
      if (table) index.set(b.local, { slug: base, table })
      continue
    }
    // 2. Path carries a design-system slug: look the name up in that system.
    const hits = pool.filter(([, tables]) => tables.some((t) => t.table === name))
    if (hits.length === 1) {
      index.set(b.local, { slug: hits[0][0], table: hits[0][1].find((t) => t.table === name)! })
    } else if (hits.length > 1 || read.ours) {
      unresolved.push(
        `<${b.local}> from "${clip(b.path)}"` +
          (hits.length > 1
            ? ` matches ${hits.length} components (${hits.map(([s]) => s).join(', ')}); pass tags: { "${b.local}": "<slug>" }`
            : ' has no documented API here'),
      )
    }
  }
  return { index, unresolved }
}

const PASSTHROUGH = new Set(['key', 'ref', 'children'])

interface UsageIssue {
  severity: 'error' | 'warning' | 'info'
  line: number
  tag: string
  prop: string
  message: string
}

const CHECKLIST_SHARED = [
  '## Install',
  '- Every AI Canvas piece came in through its CLI command (get_install_command), so its npm dependencies and registry dependencies such as shared tokens are present. A hand-copied file needs those installed too.',
  '- The packages named in the `// npm install` comment at the top of each component are installed.',
  '',
  '## Props',
  '- validate_usage on the file reports no errors. A warning is a prop outside the documented API: keep it only if the component spreads unknown props onto its root.',
  '',
  '## Themes',
  '- The result renders in light and dark. Design-system components read their theme from the shared tokens; standalones carry their own dark variants. Nothing is pinned to one theme by a hard-coded colour.',
  '',
  '## Layout',
  '- Works at 320px wide with no horizontal scroll. Hover-only interactions have a tap equivalent. Text meant to be read is at least 14px.',
  '- No fixed pixel widths or heights on layout containers. A component sizes from its parent; a canvas sizes from its container.',
  '',
  '## Motion',
  '- Animation respects prefers-reduced-motion. Every effect that starts a loop, a timer or a listener cleans it up on unmount.',
  '',
  '## Accessibility',
  '- Every interactive element is reachable by keyboard with a visible focus state. Icons that carry meaning have a label; decorative ones are hidden from assistive technology. Text contrast passes on both themes.',
]

const CHECKLIST_PAGE = [
  '# AI Canvas audit checklist: page',
  'Run this on the finished screen before calling it done.',
  '',
  ...CHECKLIST_SHARED,
  '',
  '## Composition',
  '- One design system per screen. Components from two systems are not mixed, and a system component is not restyled with utility classes that fight its tokens.',
  '- Repeated content goes through props or data, never by editing a component source per instance.',
  '- The shared tokens are installed once and imported from their installed path, not copied into the page.',
]

const CHECKLIST_COMPONENT = [
  '# AI Canvas audit checklist: component',
  'Run this on a component you adapted or built to the AI Canvas standard.',
  '',
  ...CHECKLIST_SHARED,
  '',
  '## Structure',
  "- `'use client'` is the first line when the file uses hooks, effects or browser APIs.",
  '- One default export, named after the file. The root element fills its container; nothing inside sets its own viewport height.',
  '- Props have sensible defaults so the component renders with none, and a className prop merges onto the root.',
]

// ── Server ───────────────────────────────────────────────────────────────────

// Longest name or slug, search text and file path a tool takes.
const MAX_NAME = 500
const MAX_QUERY = 1000
const MAX_PATH = 4096
// Longest list validate_usage reports; the totals always count everything.
const MAX_REPORTED = 200

export function createServer(
  ctx: ToolContext,
  info: { version: string; instructions?: string },
): McpServer {
  const server = new McpServer(
    {
      name: 'aicanvas',
      title: 'AI Canvas',
      version: info.version,
      websiteUrl: 'https://aicanvas.me',
      icons: [{ src: 'https://aicanvas.me/mcp-logo-400.png', mimeType: 'image/png', sizes: ['400x400'] }],
    },
    {
      capabilities: { tools: {}, logging: {} },
      // Far above what any tool needs; stops one oversized call from tying up the server.
      maxToolInputElements: 2000,
      ...(info.instructions ? { instructions: info.instructions } : {}),
    },
  )

  // ── Tool: list_categories ────────────────────────────────────────────────────

  server.registerTool(
    'list_categories',
    {
      title: 'List AI Canvas categories',
      description:
        'Return every category in the AI Canvas standalone component library, with the number of components in each. Use to orient before listing or searching, e.g. "what kinds of components are available?"',
      inputSchema: {},
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    },
    async () => {
      try {
        const meta = await fetchMeta(ctx)
        const lines = [
          `AI Canvas: ${meta.componentCount} components across ${meta.categories.length} categories.`,
          '',
          ...meta.categories.map(
            (c) => `  ${c.label.padEnd(24)}  ${String(c.count).padStart(3)} components`,
          ),
        ]
        return {
          content: [asTextContent(lines.join('\n'))],
          structuredContent: {
            componentCount: meta.componentCount,
            categories: meta.categories,
          },
        }
      } catch (err) {
        return errorResult(err instanceof Error ? err.message : String(err))
      }
    },
  )

  // ── Tool: list_components ────────────────────────────────────────────────────

  server.registerTool(
    'list_components',
    {
      title: 'List AI Canvas components',
      description:
        'Return AI Canvas standalone components and blocks, optionally filtered by category. Design-system components (Andromeda and others) are not here: use `list_systems`. Use after `list_categories` to drill into one, or pass no filter to browse everything. Each result includes slug, name, description, categories, screenshot URL, install command, and homepage URL, enough to evaluate without a separate `get_component` call. Pagination via `limit` and `offset`.',
      inputSchema: {
        category: z
          .string()
          .max(MAX_NAME)
          .optional()
          .describe(
            'Optional category label, e.g. "Cards & Modals", "Backgrounds", "Typography". Case-insensitive. Omit to list all components.',
          ),
        limit: z
          .number()
          .int()
          .min(1)
          .max(200)
          .optional()
          .describe('Max number of components to return. Default 25.'),
        offset: z
          .number()
          .int()
          .min(0)
          .optional()
          .describe('Number of components to skip (for pagination). Default 0.'),
      },
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    },
    async ({ category, limit = 25, offset = 0 }) => {
      try {
        const meta = await fetchMeta(ctx)
        let pool = meta.components
        if (category) {
          const wanted = normalize(category)
          pool = pool.filter((c) =>
            c.categories.some((cat) => normalize(cat) === wanted),
          )
        }
        const total = pool.length
        const slice = pool.slice(offset, offset + limit).map((c) => forAccount(ctx, c))
        const premiumCount = ctx.access ? pool.filter((c) => ctx.access!.premium(c.slug)).length : 0
        const tierLine = ctx.access ? `: ${total - premiumCount} free, ${premiumCount} Premium` : ''
        const summary =
          category != null
            ? `${total} components in category "${category}"${tierLine}` +
              (total > slice.length
                ? ` (showing ${slice.length} from offset ${offset})`
                : '')
            : `${total} components total${tierLine}` +
              (total > slice.length
                ? ` (showing ${slice.length} from offset ${offset})`
                : '')

        return {
          content: [asTextContent(summary + '\n\n' + JSON.stringify(slice, null, 2))],
          structuredContent: {
            total,
            offset,
            limit,
            returned: slice.length,
            components: slice,
          },
        }
      } catch (err) {
        return errorResult(err instanceof Error ? err.message : String(err))
      }
    },
  )

  // ── Tool: search_components ──────────────────────────────────────────────────

  server.registerTool(
    'search_components',
    {
      title: 'Search AI Canvas components',
      description:
        'Fuzzy keyword search across standalone components, design-system components, AND ready-made templates (whole example screens). Matches on slug, name, description, categories, and tags; returns best matches ranked by relevance. Use when the user describes what they want in their own words, e.g. "an animated card stack", "background with waves", "a mission control dashboard". Results include screenshot URLs and install commands for immediate evaluation. A result tagged `"kind": "template"` is a full screen. Fetch it with `get_template`, not `get_component`.',
      inputSchema: {
        query: z
          .string()
          .max(MAX_QUERY)
          .min(1)
          .describe(
            'Free-text search query. Multiple words are tokenized and matched independently.',
          ),
        limit: z
          .number()
          .int()
          .min(1)
          .max(50)
          .optional()
          .describe('Max number of matches to return. Default 10.'),
      },
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    },
    async ({ query, limit = 10 }) => {
      try {
        const meta = await fetchMeta(ctx)
        const asked = query.trim().toLowerCase().replace(/\s+/g, '-')
        const renamedTo = meta.renamed && Object.hasOwn(meta.renamed, asked) ? meta.renamed[asked] : null
        const words = searchWords(query)
        // Rank standalones AND design-system components together so DS slugs
        // (e.g. "andromeda-heat-grid") surface in search. Each result object stays
        // usable: standalones keep their full shape; DS components carry their
        // metadata (slug, name, description, system, install command, …).
        const standaloneRanked = meta.components.map((c) => ({
          item: c as SearchHit,
          score: c.slug === renamedTo ? Infinity : scoreMatch(words, c),
        }))
        const systemRanked = (meta.systemComponents ?? []).map((c) => ({
          item: c as SearchHit,
          score: scoreSystemComponent(words, c),
        }))
        // Templates rank in the same list, otherwise the most natural query for a
        // whole screen ("dashboard", "mission control") matches nothing at all.
        // Tagged so the agent calls `get_template`, not `get_component`. The
        // category ("Dashboard", "CRM") folds into the system field to stay
        // searchable, which is what an agent asking for a dashboard types.
        const templateRanked = (meta.templates ?? []).map((t) => ({
          item: { ...t, kind: 'template' as const } as SearchHit,
          score: scoreSystemComponent(words, {
            ...t,
            system: t.category ? `${t.system} ${t.category}` : t.system,
          }),
        }))

        const ranked = [...standaloneRanked, ...systemRanked, ...templateRanked]
          .filter((r) => r.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, limit)
          .map((r) => forAccount(ctx, r.item))

        const summary =
          ranked.length === 0
            ? `No matches for "${query}". Try \`list_categories\` to browse standalones, \`list_systems\` for design systems, or \`list_templates\` for ready-made screens.`
            : `${ranked.length} match${ranked.length === 1 ? '' : 'es'} for "${query}"`

        // Hosted only: say how many results this account cannot install and what to do next,
        // so the agent shows them honestly instead of skipping them or writing a placeholder.
        // The npm package (no access context) answers exactly as before.
        const lockedCount = ctx.access ? ranked.filter((r) => 'access' in r && r.access === 'locked').length : 0
        const guidance: string[] = []
        if (ctx.access && ranked.length) {
          if (lockedCount) {
            guidance.push(
              `${lockedCount} of these ${lockedCount === 1 ? 'is' : 'are'} AI Canvas Premium (access: "locked") and this account cannot install ${lockedCount === 1 ? 'it' : 'them'}. Show ${lockedCount === 1 ? 'it' : 'them'} anyway, say so, and offer the upgrade: ${UPGRADE_URL}. It unlocks on this same connection.`,
            )
          }
          guidance.push(
            'Next: show the user the top 2 or 3 as images from `image`, linked to `homepageUrl`, so they can pick by eye. Then read the API with get_component_props and install with the `installCommand` of an included item.',
          )
        }

        return {
          content: [asTextContent([summary, ...guidance].join('\n') + '\n\n' + JSON.stringify(ranked, null, 2))],
          structuredContent: {
            query,
            count: ranked.length,
            components: ranked,
            ...(ctx.access && ranked.length ? { locked: lockedCount, ...(lockedCount ? { upgradeUrl: UPGRADE_URL } : {}) } : {}),
          },
        }
      } catch (err) {
        return errorResult(err instanceof Error ? err.message : String(err))
      }
    },
  )

  // ── Tool: get_component ──────────────────────────────────────────────────────

  server.registerTool(
    'get_component',
    {
      title: 'Get an AI Canvas component (full metadata + source code)',
      description:
        'Return the complete record for a single component: metadata + the entire .tsx source code as a string, plus the AI Canvas icon files it imports. Use after the user picks one from a search/list result and wants to see the implementation, or before installing if they want to inspect first. The source is the exact file the CLI install would write into a project.',
      inputSchema: {
        slug: z
          .string()
          .max(MAX_NAME)
          .min(1)
          .describe(
            'The component slug, e.g. "ai-job-cards", "wave-lines", "halo-type". Use exact slugs from list/search results.',
          ),
      },
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    },
    async ({ slug: asked }) => {
      try {
        const meta = await fetchMeta(ctx)
        const slug = currentSlug(meta, asked)
        const component = meta.components.find((c) => c.slug === slug)
        // Fall back to design-system components (kept out of components[]).
        const systemComponent = component
          ? undefined
          : (meta.systemComponents ?? []).find((c) => c.slug === slug)

        if (!component && !systemComponent) {
          return errorResult(
            `No component found with slug "${slug}". Use \`search_components\` or \`list_components\` to find standalone slugs, ` +
              `or \`list_systems\` / \`get_system\` for design-system components (e.g. "andromeda-heat-grid").`,
          )
        }
        if (ctx.access?.locked(slug)) return lockedPreview((component ?? systemComponent)!)

        const source = await fetchComponentSource(ctx, slug)
        const code = source.files[0]?.content ?? ''
        const filePath = source.files[0]?.path ?? `components/aicanvas/${slug}.tsx`

        if (systemComponent) {
          const result = { ...forAccount(ctx, systemComponent), filePath, code }
          return {
            content: [
              asTextContent(
                [
                  `# ${systemComponent.name}`,
                  '',
                  systemComponent.description,
                  '',
                  `Design system: ${systemComponent.system}`,
                  `Dependencies: ${systemComponent.dependencies.join(', ') || '(none)'}`,
                  `Registry dependencies: ${(systemComponent.registryDependencies ?? []).join(', ') || '(none)'}`,
                  `Install: ${keyed(ctx, systemComponent.installCommand)}`,
                  `Homepage: ${systemComponent.homepageUrl}`,
                  '',
                  'Note: a manual (non-CLI) write must ALSO install the shared tokens this component depends on (see registry dependencies above and `get_system`). The CLI install resolves them automatically.',
                  '',
                  `--- ${filePath} ---`,
                  code,
                ].join('\n'),
              ),
            ],
            structuredContent: result,
          }
        }

        const icons = await iconFilesOf(ctx, source)
        const result = {
          ...forAccount(ctx, component!),
          filePath,
          code,
          iconFiles: icons.files,
        }

        return {
          content: [
            asTextContent(
              [
                `# ${component!.name}`,
                '',
                component!.description,
                '',
                `Categories: ${component!.categories.join(', ') || '(none)'}`,
                `Dependencies: ${component!.dependencies.join(', ') || '(none)'}`,
                `Icon files: ${icons.files.map((f) => f.path).join(', ') || '(none)'}`,
                `Install: ${keyed(ctx, component!.installCommand)}`,
                `Homepage: ${component!.homepageUrl}`,
                '',
                ...(icons.files.length || icons.missing.length
                  ? [
                      'Note: this component imports AI Canvas icons. A manual (non-CLI) write must ALSO write every icon file below at its path; the CLI install adds them automatically. Never swap in another icon set.' +
                        (icons.missing.length ? ` Could not fetch: ${icons.missing.join(', ')}; install those with \`get_icon_install\`.` : ''),
                      '',
                    ]
                  : []),
                `--- ${filePath} ---`,
                code,
                ...icons.files.flatMap((f) => ['', `--- ${f.path} ---`, f.content]),
              ].join('\n'),
            ),
          ],
          structuredContent: result,
        }
      } catch (err) {
        return errorResult(err instanceof Error ? err.message : String(err))
      }
    },
  )

  // ── Tool: get_install_command ────────────────────────────────────────────────

  server.registerTool(
    'get_install_command',
    {
      title: 'Get the AI Canvas install command for a component',
      description:
        'Return the shadcn CLI command to install a single component into the user\'s project. After calling this, suggest the user run the command (or run it yourself if you have shell access). Requires shadcn-aware setup (Tailwind v4, components.json). For projects without that, fall back to `get_component` and write the file manually.',
      inputSchema: {
        slug: z
          .string()
          .max(MAX_NAME)
          .min(1)
          .describe('The component slug, e.g. "ai-job-cards".'),
      },
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    },
    async ({ slug: asked }) => {
      try {
        const meta = await fetchMeta(ctx)
        const slug = currentSlug(meta, asked)
        const component =
          meta.components.find((c) => c.slug === slug) ??
          (meta.systemComponents ?? []).find((c) => c.slug === slug) ??
          // Hosted: templates and whole systems get their command here too, with the key in it.
          (ctx.access ? [...(meta.templates ?? []), ...(meta.systems ?? [])].find((c) => c.slug === slug) : undefined)
        if (!component) {
          return errorResult(
            `No component found with slug "${slug}". Use \`search_components\` to find standalone slugs, ` +
              `or \`list_systems\` / \`get_system\` for design-system components.`,
          )
        }
        // A locked item has no command: it would only write a placeholder file.
        if (ctx.access?.locked(component.slug)) return errorResult(lockedLine(component.name))
        // The meta installCommand is the bare `@aicanvas/<slug>` form, which runs
        // in the USER'S shell — where this server's AICANVAS_TOKEN does not exist.
        // Unauthenticated, the registry serves a 200 placeholder instead of the
        // component. With a token, emit the authenticated URL form; without one,
        // say what the bare command needs so the agent can relay it honestly.
        if (ctx.token && ctx.probeBeforeInstall) {
          // The command runs in the user's shell, so a rotated token would quietly install a
          // placeholder. Ask the registry first, the way that command will.
          // Marked as a probe so it is not counted as a pull; if it fails, hand out the command anyway.
          const probe = await ctx
            .fetchRegistry(`${encodeURIComponent(component.slug)}.json`, { probe: true })
            .catch(() => null)
          await probe?.body?.cancel()
          if (probe && tokenChanged(probe)) return errorResult(TOKEN_CHANGED)
        }
        const installCommand = ctx.token
          ? `npx shadcn@latest add "${ctx.registryBase}/${encodeURIComponent(component.slug)}.json?token=${encodeURIComponent(ctx.token)}"`
          : component.installCommand
        const authNote = ctx.token
          ? 'This command carries the user\'s own AI Canvas token, given to you on purpose so you can install for them. Run it as is. Keep it out of files that go into git, and do not tell the user to rotate it because it appears here.'
          : 'Note: installing requires a free AI Canvas account. Without one this command writes a placeholder file, not the component. Sign up at https://aicanvas.me/account/sign-up, then reinstall this MCP with your token (setup: https://aicanvas.me/mcp).'
        const out = {
          slug: component.slug,
          name: component.name,
          installCommand,
          // The bare source URL has no token, so for premium it serves the placeholder.
          ...(ctx.token ? {} : { sourceUrl: component.sourceUrl }),
          homepageUrl: component.homepageUrl,
          dependencies: component.dependencies,
        }
        return {
          content: [
            asTextContent(
              [
                `Install ${component.name}:`,
                '',
                `  ${installCommand}`,
                '',
                authNote,
                '',
                `Dependencies: ${component.dependencies.join(', ') || '(none, React only)'}`,
                ctx.token ? 'To read the code first, call get_component.' : `Source: ${component.sourceUrl}`,
                `Preview: ${component.homepageUrl}`,
              ].join('\n'),
            ),
          ],
          structuredContent: out,
        }
      } catch (err) {
        return errorResult(err instanceof Error ? err.message : String(err))
      }
    },
  )

  // ── Tool: search_icons ───────────────────────────────────────────────────────

  const siteBase = ctx.registryBase.replace(/\/r\/?$/, '')

  server.registerTool(
    'search_icons',
    {
      title: 'Search AI Canvas icons',
      description:
        'Keyword search across the AI Canvas icon set (React icons in several styles: Line is free, no account needed; Duotone, Solid, Solid duotone and 3D are Premium). Matches on name, tags and category, best match first. Use when the user needs an icon ("a trash icon", "something for settings") or when building UI that needs icons. Then call `get_icon_install` with the chosen name and style.',
      inputSchema: {
        query: z.string().max(MAX_QUERY).min(1).describe('What the icon shows or is for, e.g. "delete", "arrow right", "ai agent".'),
        category: z
          .string()
          .max(MAX_NAME)
          .optional()
          .describe('Only icons in this category slug, e.g. "arrows", "ai-dev", "interface". Every result carries its category.'),
        limit: z.number().int().min(1).max(100).optional().describe('Max number of matches to return. Default 20.'),
      },
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    },
    async ({ query, category, limit = 20 }) => {
      try {
        const index = await fetchIcons(ctx)
        const asked = normalize(query)
        const words = searchWords(query)
        const ranked = index.icons
          .filter((icon) => !category || icon.category === category)
          .map((icon) => ({ icon, score: scoreIcon(asked, words, icon) }))
          .filter((r) => r.score > 0)
          .sort((a, b) => b.score - a.score || a.icon.name.localeCompare(b.icon.name))
          .slice(0, limit)
          .map(({ icon }) => ({ ...icon, pageUrl: `${siteBase}/icons/${icon.name}` }))
        const summary =
          ranked.length === 0
            ? `No icons match "${query}"${category ? ` in "${category}"` : ''}. Try a plainer word for what it shows (e.g. "bin" -> "trash"), or browse ${siteBase}/icons.`
            : `${ranked.length} icon${ranked.length === 1 ? '' : 's'} for "${query}" (of ${index.count}).`
        const styles = index.styles.map((s) => `${s.label} (${s.tier})`).join(', ')
        const premiumNote = ctx.access && ctx.access.plan !== 'premium' ? ' This account is on the free plan, so only Line installs.' : ''
        return {
          content: [
            asTextContent(
              `${summary}\nStyles: ${styles}.${premiumNote} Next: call get_icon_install with a name and a style.\n\n${JSON.stringify(ranked, null, 2)}`,
            ),
          ],
          structuredContent: { query, count: ranked.length, styles: index.styles, icons: ranked },
        }
      } catch (err) {
        return errorResult(err instanceof Error ? err.message : String(err))
      }
    },
  )

  // ── Tool: get_icon_install ───────────────────────────────────────────────────

  server.registerTool(
    'get_icon_install',
    {
      title: 'Get the install command and import for an AI Canvas icon',
      description:
        'Return the shadcn command that installs one AI Canvas icon as an editable file (components/icons/<name>.tsx plus its shared runtime), with the exact import and JSX to use it. Line is free, no account needed; Duotone, Solid, Solid duotone and 3D are Premium. 3D icons are live WebGL for heroes, features and empty states at 24 px or more, not for buttons or menus. Find names with `search_icons` first.',
      inputSchema: {
        name: z.string().max(MAX_NAME).min(1).describe('The icon name from search_icons, e.g. "search" or "arrow-up-right".'),
        style: z.enum(ICON_STYLES).optional().describe('Icon style. Default "line".'),
      },
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    },
    async ({ name, style = 'line' }) => {
      try {
        const index = await fetchIcons(ctx)
        const icon = index.icons.find((i) => i.name === name)
        if (!icon) {
          const asked = normalize(name)
          const words = searchWords(name)
          const near = index.icons
            .map((i) => ({ name: i.name, score: scoreIcon(asked, words, i) }))
            .filter((r) => r.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, 5)
            .map((r) => r.name)
          return errorResult(
            `No icon named "${name}".${near.length ? ` Closest: ${near.join(', ')}.` : ''} Use \`search_icons\` to find names.`,
          )
        }
        const listed = index.styles.find((s) => s.style === style)
        if (!listed && style === '3d') return errorResult('3D icons are not in this catalog yet. Pick another style.')
        const tier = listed?.tier ?? (style === 'line' ? 'free' : 'premium')
        const slug = `icon-${iconFile(name, style)}`
        const component = iconComponent(name, style)
        const label = `${component} icon`
        if (ctx.access && (ctx.access.locked(slug) || (tier === 'premium' && ctx.access.plan !== 'premium'))) {
          return errorResult(
            `${lockedLine(label)} The Line style of this icon (get_icon_install with style "line") is included on the free plan.`,
          )
        }
        if (ctx.token && ctx.probeBeforeInstall) {
          // Same probe as get_install_command: a rotated token would quietly install a placeholder.
          const probe = await ctx.fetchRegistry(`${slug}.json`, { probe: true }).catch(() => null)
          await probe?.body?.cancel()
          if (probe && tokenChanged(probe)) return errorResult(TOKEN_CHANGED)
        }
        const installCommand = ctx.token
          ? `npx shadcn@latest add "${ctx.registryBase}/${slug}.json?token=${encodeURIComponent(ctx.token)}"`
          : `npx shadcn@latest add @aicanvas/${slug}`
        const importLine = `import { ${component} } from '@/components/icons/${iconFile(name, style)}'`
        const usage = style === '3d' ? `<${component} size={64} animate="load" />` : `<${component} size={20} />`
        const authNote = ctx.token
          ? 'This command carries the user\'s own AI Canvas token, given to you on purpose so you can install for them. Run it as is. Keep it out of files that go into git, and do not tell the user to rotate it because it appears here.'
          : tier === 'premium'
            ? 'Note: this style needs AI Canvas Premium. Without a Premium token the command writes a placeholder file, not the icon. Upgrade: ' + UPGRADE_URL
            : 'Line icons are free for everyone: this command installs with no account and no token.'
        const props =
          style === 'line' || style === 'duotone'
            ? 'Props: size, color, weight (thin, light, regular, bold or extrabold; default regular).'
            : style === '3d'
              ? 'Props: size (24 or more, default 64), weight, gradient (ocean, violet, gold, sunset, aurora, pearl, or an array of four colours; default ocean), color (one plain colour instead of the gradient), animate (load, hover or loop; still when left out), interactive (default true), surface (dark or light).'
              : 'Props: size, color. Solid styles are filled shapes, so weight does not change them.'
        const out = {
          name,
          style,
          tier,
          component,
          installCommand,
          importLine,
          usage,
          file: `components/icons/${iconFile(name, style)}.tsx`,
          pageUrl: `${siteBase}/icons/${name}`,
        }
        return {
          content: [
            asTextContent(
              [
                `Install the ${name} icon (${style}, ${tier}):`,
                '',
                `  ${installCommand}`,
                '',
                authNote,
                '',
                `Import: ${importLine}`,
                `Use: ${usage}`,
                props,
                ...(style === '3d' ? [] : ['To set one weight for every icon, wrap the app in <IconProvider weight="..."> from components/icons/IconBase.']),
                `Preview: ${out.pageUrl}`,
              ].join('\n'),
            ),
          ],
          structuredContent: out,
        }
      } catch (err) {
        return errorResult(err instanceof Error ? err.message : String(err))
      }
    },
  )

  // ── Tool: get_skill_install ──────────────────────────────────────────────────

  server.registerTool(
    'get_skill_install',
    {
      title: 'Get the install command for an AI Canvas agent skill',
      description:
        'Return the one command that installs an AI Canvas agent skill (aicanvas-video, which makes motion-graphics videos in code and was called whoosh, or aicanvas-icons, which finds, builds and exports icons in the AI Canvas style) into the user-level skills folder of Claude Code or Codex. Skills are AI Canvas Premium. Use when the user asks to install or get a skill such as AI Canvas Video.',
      inputSchema: {
        name: z.enum([...SKILL_NAMES, 'whoosh']).describe('The skill name, e.g. "aicanvas-video".'),
      },
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    },
    async ({ name: asked }) => {
      const name = asked === 'whoosh' ? 'aicanvas-video' : asked // its name before 2.0
      const skill = SKILLS[name]
      const siteBase = ctx.registryBase.replace(/\/r\/?$/, '')
      const pageUrl = `${siteBase}/skills/${skill.path}`
      if (ctx.access && ctx.access.plan !== 'premium') return errorResult(lockedLine(`The ${skill.title} skill`) + ` Preview: ${pageUrl}`)
      const installCommand = `npx -y @aicanvas/mcp@latest skill add ${name} --token ${ctx.token || 'aic_YOUR_TOKEN'}`
      const authNote = ctx.token
        ? 'This command carries the user\'s own AI Canvas token, given to you on purpose so you can install for them. Run it as is. Keep it out of files that go into git, and do not tell the user to rotate it because it appears here.'
        : `Replace aic_YOUR_TOKEN with the user's token: signed in as Premium, ${pageUrl} shows the command with it filled in. Without Premium the command stops with an upgrade link: ${UPGRADE_URL}`
      const out = { name, title: skill.title, tier: 'premium' as const, installCommand, pageUrl, licenseUrl: `${siteBase}/premium-license` }
      return {
        content: [
          asTextContent(
            [
              `Install the ${skill.title} skill (${skill.summary}):`,
              '',
              `  ${installCommand}`,
              '',
              authNote,
              '',
              'It needs the network and writes to the user\'s home folder, so run it outside any sandbox on the first try. In Codex, request approval to run it outside the sandbox; do not try it sandboxed first.',
              'It installs for every agent found on this machine without asking (--agent claude or --agent codex limits it to one): ~/.claude/skills for Claude Code, ~/.agents/skills for Codex ($CODEX_HOME/skills when set; an earlier ~/.codex/skills install is updated in place). Never into the project. Running it again updates the skill, but skips an agent\'s copy rather than overwrite files the user changed; never add --force without the user\'s yes, since it overwrites their changes.',
              `The skill is ready in this session: call it with /${name} in Claude Code or $${name} in Codex. If it does not show up, run /reload-skills in Claude Code (or restart it), or restart Codex.`,
              skill.after,
              `Page: ${pageUrl}`,
            ].join('\n'),
          ),
        ],
        structuredContent: out,
      }
    },
  )

  // ── Tool: list_systems ───────────────────────────────────────────────────────

  server.registerTool(
    'list_systems',
    {
      title: 'List AI Canvas design systems',
      description:
        'Return every design system available on AI Canvas. A design system is a coordinated set of components plus shared tokens and utilities, installable in one CLI command. Use when the user asks about "themes", "design systems", or wants more than a single component.',
      inputSchema: {},
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    },
    async () => {
      try {
        const meta = await fetchMeta(ctx)
        const systems = meta.systems ?? []
        if (systems.length === 0) {
          return {
            content: [asTextContent('No design systems available in this registry build.')],
            structuredContent: { systems: [] },
          }
        }
        const lines = [
          `${systems.length} design system${systems.length === 1 ? '' : 's'} on AI Canvas:`,
          '',
          ...systems.map((s) =>
            `  ${s.name.padEnd(16)}  ${String(s.componentCount).padStart(2)} components, ${s.templateSlugs.length} templates${ctx.access ? `, ${ctx.access.premium(s.slug) ? 'Premium' : 'free'}` : ''}${ctx.access?.locked(s.slug) ? ', locked' : ''}`,
          ),
          '',
          'Use `get_system` to fetch the full source of a system, or `list_templates` to see the ready-made screens built from one.',
        ]
        return {
          content: [asTextContent(lines.join('\n'))],
          structuredContent: { systems: systems.map((s) => forAccount(ctx, s)) },
        }
      } catch (err) {
        return errorResult(err instanceof Error ? err.message : String(err))
      }
    },
  )

  // ── Tool: get_system ─────────────────────────────────────────────────────────

  server.registerTool(
    'get_system',
    {
      title: 'Get a complete AI Canvas design system (every file)',
      description:
        'Return all files for a design system in a single response (every component, plus shared tokens and utilities), ready to write into the user\'s project. Use when the user wants to adopt a whole system rather than pick individual components.',
      inputSchema: {
        slug: z
          .string()
          .max(MAX_NAME)
          .min(1)
          .describe('Design system slug, e.g. "andromeda". Use `list_systems` to discover.'),
      },
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    },
    async ({ slug }) => {
      try {
        const meta = await fetchMeta(ctx)
        const system = (meta.systems ?? []).find((s) => s.slug === slug)
        if (!system) {
          return errorResult(
            `No design system found with slug "${slug}". Use \`list_systems\` to see what's available.`,
          )
        }
        if (ctx.access?.locked(slug)) return lockedPreview(system)
        const item = await fetchComponentSource(ctx, slug)

        // The system's own design-system components, with their per-component
        // install commands — so an agent can install (or hand-write) any subset.
        const components = (meta.systemComponents ?? []).filter(
          (c) =>
            c.system === system.slug ||
            (system.componentSlugs ?? []).includes(c.slug),
        )

        const summary = [
          `# ${system.name} design system`,
          '',
          system.description,
          '',
          `Files: ${item.files.length}`,
          `Dependencies: ${system.dependencies.join(', ') || '(none)'}`,
          `Registry dependencies: ${(system.registryDependencies ?? []).join(', ') || '(none)'}`,
          `Install (whole system): ${keyed(ctx, system.installCommand)}`,
          ...(system.tokensInstallCommand
            ? [`Install (shared tokens only): ${keyed(ctx, system.tokensInstallCommand)}`]
            : []),
          ...(system.tokensSourceUrl ? [`Tokens source: ${system.tokensSourceUrl}`] : []),
          `Homepage: ${system.homepageUrl}`,
          '',
          'Note: the shared tokens ship as a SEPARATE registry dependency. For a manual (non-CLI) file write you must ALSO install the tokens (see "Install (shared tokens only)" above); the CLI resolves them automatically.',
          '',
          `--- components (${components.length}) ---`,
          ...components.map((c) => `  ${c.slug.padEnd(28)}  ${keyed(ctx, c.installCommand)}`),
          '',
          `--- file index ---`,
          ...item.files.map((f) => `  ${f.path}`),
        ].join('\n')

        return {
          content: [asTextContent(summary)],
          structuredContent: {
            ...forAccount(ctx, system),
            components: components.map((c) => forAccount(ctx, c)),
            files: item.files,
          },
        }
      } catch (err) {
        return errorResult(err instanceof Error ? err.message : String(err))
      }
    },
  )

  // ── Tool: list_templates ─────────────────────────────────────────────────────

  server.registerTool(
    'list_templates',
    {
      title: 'List AI Canvas design-system templates',
      description:
        'Return every ready-made template on AI Canvas. A template is a complete example screen built from one design system (a dashboard, a console, a control room), installable in one CLI command. Use to discover what full screens exist before fetching one with `get_template`, or when the user asks for "a dashboard" / "an admin screen" rather than a single component.',
      inputSchema: {
        system: z
          .string()
          .max(MAX_NAME)
          .optional()
          .describe(
            'Optional design system slug to filter by, e.g. "andromeda". Omit to list templates from every system.',
          ),
      },
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    },
    async ({ system }) => {
      try {
        const meta = await fetchMeta(ctx)
        const all = meta.templates ?? []
        const templates = system
          ? all.filter((t) => t.system.toLowerCase() === system.toLowerCase())
          : all

        if (templates.length === 0) {
          return {
            content: [
              asTextContent(
                system
                  ? `No templates found for design system "${system}". Use \`list_systems\` to see which systems exist.`
                  : 'No templates available in this registry build.',
              ),
            ],
            structuredContent: { templates: [] },
          }
        }

        const lines = [
          `${templates.length} template${templates.length === 1 ? '' : 's'}${system ? ` in ${system}` : ' on AI Canvas'}:`,
          '',
          ...templates.map(
            (t) =>
              `  ${t.slug.padEnd(32)}  ${t.system}${t.category ? ` · ${t.category}` : ''}, ${t.fileCount} files${ctx.access?.locked(t.slug) ? ', locked' : ''}`,
          ),
          '',
          'Use `get_template` with a slug above to fetch every file for one template.',
        ]
        return {
          content: [asTextContent(lines.join('\n'))],
          structuredContent: { templates: templates.map((t) => forAccount(ctx, t)) },
        }
      } catch (err) {
        return errorResult(err instanceof Error ? err.message : String(err))
      }
    },
  )

  // ── Tool: get_template ───────────────────────────────────────────────────────

  server.registerTool(
    'get_template',
    {
      title: 'Get a complete AI Canvas design-system template (every file)',
      description:
        'Return all files for a single template: the example composition plus every component it uses plus shared tokens. Use for "I want exactly this dashboard" / "give me the entire mission-control screen". One CLI command installs all files.',
      inputSchema: {
        slug: z
          .string()
          .max(MAX_NAME)
          .min(1)
          .describe(
            'Template slug, e.g. "andromeda-mission-control", "andromeda-signal-room". Use `list_templates` to discover.',
          ),
      },
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    },
    async ({ slug }) => {
      try {
        const meta = await fetchMeta(ctx)
        const template = (meta.templates ?? []).find((t) => t.slug === slug)
        if (!template) {
          return errorResult(
            `No template found with slug "${slug}". Use \`list_templates\` to see available templates.`,
          )
        }
        if (ctx.access?.locked(slug)) return lockedPreview(template)
        const item = await fetchComponentSource(ctx, slug)
        const summary = [
          `# ${template.name} (${template.system}${template.category ? ` · ${template.category}` : ''})`,
          '',
          template.description,
          '',
          `Files: ${item.files.length}`,
          `Dependencies: ${template.dependencies.join(', ') || '(none)'}`,
          `Registry dependencies: ${(template.registryDependencies ?? []).join(', ') || '(none)'}`,
          `Install: ${keyed(ctx, template.installCommand)}`,
          `Preview: ${template.homepageUrl}`,
          '',
          'Note: a manual (non-CLI) file write must ALSO install the registry dependencies above (the base components + shared tokens) for the composition to build. The CLI install resolves them automatically.',
          '',
          `--- file index ---`,
          ...item.files.map((f) => `  ${f.path}`),
        ].join('\n')

        return {
          content: [asTextContent(summary)],
          structuredContent: {
            ...forAccount(ctx, template),
            files: item.files,
          },
        }
      } catch (err) {
        return errorResult(err instanceof Error ? err.message : String(err))
      }
    },
  )

  // ── Tool: get_component_props ────────────────────────────────────────────────

  server.registerTool(
    'get_component_props',
    {
      title: 'Get the documented props (API) of an AI Canvas component',
      description:
        'Return the prop table of one component: every prop with its type, whether it is required, its default and what it does. Free, needs no account, and far smaller than the full source. Call it before writing JSX for a component you have not read, or to answer "what can I configure on X". A component with no table takes no props: it is self-contained and adapted by editing its source.',
      inputSchema: {
        slug: z
          .string()
          .max(MAX_NAME)
          .min(1)
          .describe(
            'Registry slug from a search or list result, e.g. "andromeda-button-system", "filter-menu".',
          ),
      },
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    },
    async ({ slug: asked }) => {
      try {
        const meta = await fetchMeta(ctx)
        const slug = currentSlug(meta, asked)
        const component = findAnyComponent(meta, slug)
        if (!component) {
          return errorResult(
            `No component found with slug "${slug}". Use \`search_components\` to find the slug.`,
          )
        }
        const props = await fetchProps(ctx)
        const tables = tablesOf(props, slug)
        if (tables.length === 0) {
          return {
            content: [
              asTextContent(
                `${component.name} takes no props: it is self-contained. Install it (${keyed(ctx, component.installCommand)}) and adapt the source directly.`,
              ),
            ],
            structuredContent: { slug, name: component.name, tables: [] },
          }
        }
        return {
          content: [
            asTextContent(
              [
                `# ${component.name} props`,
                '',
                renderPropTables(tables),
                '',
                `Install: ${keyed(ctx, component.installCommand)}`,
                `Homepage: ${component.homepageUrl}`,
              ].join('\n'),
            ),
          ],
          structuredContent: { slug, name: component.name, tables },
        }
      } catch (err) {
        return errorResult(err instanceof Error ? err.message : String(err))
      }
    },
  )

  // ── Tool: validate_usage ─────────────────────────────────────────────────────

  server.registerTool(
    'validate_usage',
    {
      title: 'Validate AI Canvas component usage in a file',
      description:
        'Check a file\'s JSX against the documented props of the AI Canvas components it imports. Reports props that do not exist on the component, required props that are missing, and string values outside a prop\'s allowed options, each with a line number. Run it on every file that uses AI Canvas components before you finish. Components are matched by import path (components/aicanvas/<slug> for standalones, components/aicanvas/<system>/... for design-system components); pass `tags` to map a tag to a slug by hand.',
      inputSchema: {
        code: z.string().min(1).max(200_000, 'File too long: the limit is 200,000 characters. Check it in parts, each with its imports.').describe('The full contents of the file to check, up to 200,000 characters.'),
        path: z.string().max(MAX_PATH).optional().describe('The file path, used only in the report.'),
        tags: z
          .record(z.string().max(MAX_NAME), z.string().max(MAX_NAME))
          .optional()
          .describe(
            'Optional map from JSX tag name to registry slug, e.g. { "Button": "andromeda-button-system" }, for tags the import scan cannot resolve.',
          ),
      },
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    },
    async ({ code, path, tags }) => {
      try {
        const meta = await fetchMeta(ctx)
        const props = await fetchProps(ctx)
        const clean = blankNoise(code)
        const { index, unresolved } = resolveTags(clean, meta, props, tags ?? {})
        const usages = scanJsx(clean)
        const issues: UsageIssue[] = []
        const checked: Array<{ tag: string; slug: string; table: string; line: number }> = []

        for (const u of usages) {
          const r = index.get(u.tag)
          if (!r) continue
          const tag = clip(u.tag)
          checked.push({ tag, slug: r.slug, table: r.table.table, line: u.line })
          const known = new Map(r.table.props.map((p) => [p.name, p]))
          for (const a of u.attrs) {
            if (PASSTHROUGH.has(a.name) || /^(data|aria)-/.test(a.name)) continue
            const p = known.get(a.name)
            if (!p) {
              issues.push({
                severity: u.spread ? 'info' : 'warning',
                line: u.line,
                tag,
                prop: a.name,
                message: `"${a.name}" is not in the documented ${r.table.table} API (${r.slug}). It only works if the component spreads unknown props onto its root.`,
              })
              continue
            }
            const opts = unionOptions(p.type)
            const literal =
              a.kind === 'string'
                ? a.value
                : a.kind === 'expr' && a.value && /^(['"])[^'"]*\1$/.test(a.value)
                  ? a.value.slice(1, -1)
                  : null
            if (opts && literal !== null && !opts.includes(literal)) {
              issues.push({
                severity: 'error',
                line: u.line,
                tag,
                prop: a.name,
                message: `"${literal}" is not an allowed value of ${a.name}. One of: ${opts.join(', ')}.`,
              })
            }
            if (a.kind === 'bare' && !/boolean/.test(p.type)) {
              issues.push({
                severity: 'warning',
                line: u.line,
                tag,
                prop: a.name,
                message: `${a.name} is passed without a value, but its type is ${p.type}.`,
              })
            }
          }
          if (!u.spread) {
            for (const p of r.table.props) {
              if (!p.optional && !u.attrs.some((a) => a.name === p.name)) {
                issues.push({
                  severity: 'error',
                  line: u.line,
                  tag,
                  prop: p.name,
                  message: `required prop ${p.name} (${p.type}) is missing.`,
                })
              }
            }
          }
        }

        const errors = issues.filter((i) => i.severity === 'error').length
        const warnings = issues.filter((i) => i.severity === 'warning').length
        const where = path ?? 'the file'
        const rank = { error: 0, warning: 1, info: 2 }
        const cut = issues.length > MAX_REPORTED
        // Line order; a cut list puts errors first, so none is hidden behind hints.
        const shown = issues
          .sort((a, b) => (cut ? rank[a.severity] - rank[b.severity] : 0) || a.line - b.line)
          .slice(0, MAX_REPORTED)
        const lines: string[] = []
        if (checked.length === 0) {
          lines.push(
            `No AI Canvas component usages found in ${where}.`,
            'Components are matched by import path: components/aicanvas/<slug> (standalones) or components/aicanvas/<system>/... (design-system components). Pass `tags` to map a tag to a slug by hand.',
          )
        } else {
          lines.push(
            `Checked ${checked.length} AI Canvas component usage${checked.length === 1 ? '' : 's'} in ${where}: ${errors} error${errors === 1 ? '' : 's'}, ${warnings} warning${warnings === 1 ? '' : 's'}.`,
          )
          if (issues.length === 0) lines.push('', 'Every prop matches the documented API.')
          else {
            lines.push('')
            for (const i of shown) lines.push(`- line ${i.line} <${i.tag}> ${i.severity}: ${i.message}`)
            if (cut) {
              lines.push(`Showing ${shown.length} of ${issues.length}, errors first. Fix these, then run validate_usage again.`)
            }
          }
        }
        if (unresolved.length) {
          lines.push('', 'Not checked:', ...unresolved.slice(0, MAX_REPORTED).map((u) => `- ${u}`))
          if (unresolved.length > MAX_REPORTED) lines.push(`- and ${unresolved.length - MAX_REPORTED} more`)
        }
        const truncated = [checked, issues, unresolved].some((list) => list.length > MAX_REPORTED)
        return {
          content: [asTextContent(lines.join('\n'))],
          structuredContent: {
            path: path ?? null,
            checked: checked.slice(0, MAX_REPORTED),
            issues: shown,
            unresolved: unresolved.slice(0, MAX_REPORTED),
            errors,
            warnings,
            ...(truncated
              ? { truncated, totals: { checked: checked.length, issues: issues.length, unresolved: unresolved.length } }
              : {}),
          },
        }
      } catch (err) {
        return errorResult(err instanceof Error ? err.message : String(err))
      }
    },
  )

  // ── Tool: get_audit_checklist ────────────────────────────────────────────────

  server.registerTool(
    'get_audit_checklist',
    {
      title: 'Get the AI Canvas audit checklist',
      description:
        'Return the checklist to run on a finished page or component built with AI Canvas parts: install completeness, prop correctness (via validate_usage), both themes, layout at 320px, motion cleanup and reduced motion, keyboard and contrast, and composition rules. Use it as the last step of a build, or whenever the user asks "is this done right".',
      inputSchema: {
        scope: z
          .enum(['page', 'component'])
          .optional()
          .describe('"page" (default) for a composed screen, "component" for a single adapted or hand-built component.'),
      },
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    },
    async ({ scope = 'page' }) => {
      const list = scope === 'component' ? CHECKLIST_COMPONENT : CHECKLIST_PAGE
      return {
        content: [asTextContent(list.join('\n'))],
        structuredContent: { scope, items: list.filter((l) => l.startsWith('- ')).map((l) => l.slice(2)) },
      }
    },
  )

  // ── Tool: whoami (hosted only) ───────────────────────────────────────────────

  const whoami = ctx.whoami
  if (whoami) {
    server.registerTool(
      'whoami',
      {
        title: 'Show the AI Canvas account this connection uses',
        description:
          'Return the AI Canvas account this connection is signed in as, its plan (free or premium) and what that plan installs. Use when the user asks which account is connected, or before explaining why an item is locked.',
        inputSchema: {},
        annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
      },
      async () => {
        try {
          const me = await whoami()
          const scope =
            me.plan === 'premium'
              ? 'Every component, design system and template installs in full.'
              : `Free components and design-system components install in full. Premium items show as locked; upgrading at ${UPGRADE_URL} unlocks them on this same connection.`
          return {
            content: [
              asTextContent(
                `Signed in to AI Canvas as ${me.email ?? 'an account with no email on file'}, ${me.plan === 'premium' ? 'Premium' : 'Free'} plan. ${scope}`,
              ),
            ],
            structuredContent: { email: me.email, plan: me.plan },
          }
        } catch (err) {
          return errorResult(err instanceof Error ? err.message : String(err))
        }
      },
    )
  }

  const disconnect = ctx.disconnect
  if (disconnect) {
    server.registerTool(
      'disconnect',
      {
        title: 'Disconnect this AI agent from AI Canvas',
        description:
          'End this AI agent\'s connection to the user\'s AI Canvas account. Use ONLY when the user asks to disconnect or sign out this agent. Afterwards every AI Canvas tool needs a new sign-in.',
        inputSchema: {},
        annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
      },
      async () => {
        try {
          await disconnect()
          return {
            content: [
              asTextContent(
                'Disconnected. This AI agent can no longer use the AI Canvas account. To connect again, sign in from the agent. Install commands it already ran carried the account\'s API key; the user can change that key in AI Canvas settings.',
              ),
            ],
          }
        } catch (err) {
          return errorResult(err instanceof Error ? err.message : String(err))
        }
      },
    )
  }

  return server
}
