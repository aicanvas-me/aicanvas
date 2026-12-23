/**
 * `aicanvas-mcp skill add <slug>`: installs a paid AI Canvas agent skill into the
 * user-level skills folder of every agent found (or the one --agent names), never
 * into a project. It never asks: an agent's shell has no terminal to answer in.
 *
 * Token: --token, then AICANVAS_TOKEN, then AICANVAS_TOKEN in ./.env.local.
 * The token travels in an Authorization header, never in the address.
 * A reinstall updates the skill but stops before overwriting a file the user changed,
 * or added where the skill now ships one (--force overwrites). Other added files stay.
 */

import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, readlinkSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { inflateRawSync } from 'node:zlib'

const TOKEN_RE = /^aic_[0-9a-f]{48}$/
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MANIFEST = '.aicanvas-skill.json'
const MAX_FILES = 2000
// Skills that changed name: the old name installs the new skill.
const RENAMED: Record<string, string> = { whoosh: 'aicanvas-video' }
const oldNames = (slug: string) => Object.keys(RENAMED).filter((o) => RENAMED[o] === slug)
const MAX_BYTES = 64 * 1024 * 1024

type Options = { siteBase: string; userAgent: string }
type Entry = { path: string; data: Buffer }
type Installed = { slug: string; version: string | null; files: Record<string, string> }

const AGENTS: Record<string, { label: string; call: string; reload: string; home: () => string; skills: (slug: string) => string }> = {
  claude: {
    label: 'Claude Code', call: '/', reload: 'run /reload-skills in Claude Code (or restart it)',
    home: () => process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'),
    skills: () => join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), 'skills'),
  },
  codex: {
    label: 'Codex', call: '$', reload: 'restart Codex',
    home: () => process.env.CODEX_HOME || join(homedir(), '.codex'),
    skills: codexSkills,
  },
}

// Codex reads ~/.agents/skills; a set CODEX_HOME, or an earlier install in ~/.codex/skills, stays where it is.
function codexSkills(slug: string): string {
  if (process.env.CODEX_HOME) return join(process.env.CODEX_HOME, 'skills')
  const earlier = join(homedir(), '.codex', 'skills')
  return [slug, ...oldNames(slug)].some((s) => readInstalled(join(earlier, s))) ? earlier : join(homedir(), '.agents', 'skills')
}

const HELP = `Install an AI Canvas Premium agent skill.

  npx -y @aicanvas/mcp@latest skill add <name> --token aic_...

Options
  --token <aic_...>   your AI Canvas install token (or set AICANVAS_TOKEN)
  --agent <name>      claude, codex or all (default: every agent found)
  --dir <path>        install into this skills folder instead
  --force             overwrite files you changed, or added where the skill ships one

The skill goes into your user-level skills folder (~/.claude/skills for Claude Code,
~/.agents/skills for Codex), never into a project. Running it again updates the skill.`

class Stop extends Error {}
const stop = (msg: string): never => { throw new Stop(msg) }
const sha256 = (b: Buffer | Uint8Array) => createHash('sha256').update(b).digest('hex')
// Codex sets CODEX_SANDBOX in its sandbox, which blocks the network and the home folder.
const sandboxHint = () => process.env.CODEX_SANDBOX
  ? 'Codex\'s sandbox is probably blocking this install. Run the same command again with approval to run outside the sandbox, or run it in your own terminal.'
  : 'If an agent runs this in a sandbox, run the same command again outside the sandbox, or in your own terminal.'

const VALUE_FLAGS = ['token', 'agent', 'dir']

function parseArgs(argv: string[]) {
  const flags: Record<string, string | true> = {}
  const rest: string[] = []
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--force') flags.force = true
    else if (a === '--help' || a === '-h') flags.help = true
    else if (a.startsWith('-')) {
      const [key, inline] = a.replace(/^-+/, '').split(/=(.*)/s)
      if (!VALUE_FLAGS.includes(key)) stop(`Unknown option ${a}. Run: skill --help`)
      const value = inline ?? argv[++i]
      if (value === undefined || value.startsWith('--')) stop(`--${key} needs a value.`)
      flags[key] = value
    } else rest.push(a)
  }
  return { flags, rest }
}

function readToken(flag: string | true | undefined): string {
  const fromEnvFile = () => {
    try {
      const m = readFileSync(join(process.cwd(), '.env.local'), 'utf8').match(/^\s*AICANVAS_TOKEN\s*=\s*["']?([^"'\s#]+)/m)
      return m?.[1] ?? ''
    } catch { return '' }
  }
  const token = (typeof flag === 'string' ? flag : '') || process.env.AICANVAS_TOKEN || fromEnvFile()
  if (!token) {
    stop('No token. Copy the install command from the skill\'s page on aicanvas.me (signed in as Premium), or pass --token aic_...')
  }
  if (!TOKEN_RE.test(token)) stop('That token does not look like an AI Canvas token (aic_ followed by 48 characters).')
  return token
}

/** Reads the zips our server builds: stored or deflated, no zip64, no encryption. */
export function unzip(buf: Buffer): Entry[] {
  let eocd = -1
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 65535); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break }
  }
  if (eocd < 0) stop('The download is not a zip file.')
  const count = buf.readUInt16LE(eocd + 10)
  let p = buf.readUInt32LE(eocd + 16)
  if (count > MAX_FILES) stop('The download has too many files.')
  const out: Entry[] = []
  let total = 0
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) stop('The download is a damaged zip file.')
    const flags = buf.readUInt16LE(p + 8)
    const method = buf.readUInt16LE(p + 10)
    const size = buf.readUInt32LE(p + 20)
    const raw = buf.readUInt32LE(p + 24)
    const nameLen = buf.readUInt16LE(p + 28)
    const extraLen = buf.readUInt16LE(p + 30)
    const commentLen = buf.readUInt16LE(p + 32)
    const local = buf.readUInt32LE(p + 42)
    const name = buf.subarray(p + 46, p + 46 + nameLen).toString('utf8')
    p += 46 + nameLen + extraLen + commentLen
    if (flags & 1) stop('The download is encrypted.')
    if (size === 0xffffffff || raw === 0xffffffff || local === 0xffffffff) stop('The download uses zip64, which is not supported.')
    if (name.endsWith('/')) continue
    if (buf.readUInt32LE(local) !== 0x04034b50) stop('The download is a damaged zip file.')
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28)
    const body = buf.subarray(start, start + size)
    if (raw > MAX_BYTES - total) stop('The download is larger than any skill should be.')
    const cap = { maxOutputLength: Math.max(raw, 1) }
    const data = method === 0 ? Buffer.from(body) : method === 8 ? inflateRawSync(body, cap) : stop(`Unsupported zip method ${method}.`)
    if (data.length !== raw) stop('The download is a damaged zip file.')
    total += data.length
    if (total > MAX_BYTES) stop('The download is larger than any skill should be.')
    out.push({ path: name, data })
  }
  return out
}

/** Zip path to path parts inside the skill folder; refuses any that could escape it. */
export function safeParts(zipPath: string, slug: string): string[] {
  const parts = zipPath.split('/')
  if (parts[0] !== slug || parts.length < 2) stop(`Unexpected file in the download: ${zipPath}`)
  const inner = parts.slice(1)
  for (const s of inner) {
    if (!s || s === '.' || s === '..' || /[\\:\0]/.test(s) || /[. ]$/.test(s)) stop(`Unsafe file name in the download: ${zipPath}`)
  }
  return inner
}

function walk(dir: string, base = dir): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = join(dir, e.name)
    if (e.isSymbolicLink()) return [relative(base, full).split(sep).join('/')]
    return e.isDirectory() ? walk(full, base) : [relative(base, full).split(sep).join('/')]
  })
}

function readInstalled(dest: string): Installed | null {
  try { return JSON.parse(readFileSync(join(dest, MANIFEST), 'utf8')) as Installed } catch { return null }
}

// Deleted: restored. Unreadable, or now a link or folder: changed.
function changedFiles(dest: string, before: Installed): string[] {
  return Object.entries(before.files).filter(([f, h]) => {
    const p = join(dest, ...f.split('/'))
    try { if (!lstatSync(p).isFile()) return true } catch (e) { return (e as NodeJS.ErrnoException).code !== 'ENOENT' }
    try { return sha256(readFileSync(p)) !== h } catch { return true }
  }).map(([f]) => f)
}

/** After an install under a new name: removes the old-name copy, unless it holds the user's own work. */
function removeOldNames(skillsDir: string, slug: string) {
  for (const o of oldNames(slug)) {
    const dir = join(skillsDir, o)
    if (!existsSync(dir) || isSymlink(dir)) continue
    try {
      const before = readInstalled(dir)
      const own = before ? walk(dir).filter((f) => f !== MANIFEST && !/(^|\/)\.DS_Store$/.test(f) && !Object.hasOwn(before.files, f)) : []
      if (!before || own.length || changedFiles(dir, before).length) {
        console.log(`${o} is now ${slug}. The old copy in ${dir} has files of your own, so it was left there: move them out, then delete it.`)
        continue
      }
      rmSync(dir, { recursive: true, force: true })
      console.log(`${o} is now ${slug}: the old copy in ${dir} was removed.`)
    } catch (e) { console.error(`Could not remove the old ${o} copy in ${dir} (${(e as Error).message}); delete it by hand.`) }
  }
}

function retryRename(from: string, to: string) {
  // Windows antivirus and indexers can hold a fresh folder for a moment.
  for (let i = 1; ; i++) {
    try { renameSync(from, to); return } catch (e) {
      if (i === 10) throw e
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200 * i)
    }
  }
}

type Plan = { skillsDir: string; dest: string; keep: string[] }

/** Checks one target and lists the user's files to carry over; writes nothing. */
function planInstall(skillsDir: string, slug: string, files: Record<string, string>, force: boolean): Plan {
  const dest = join(skillsDir, slug)
  let keep: string[] = []
  if (existsSync(dest) || isSymlink(dest)) {
    if (isSymlink(dest) || !statSync(dest).isDirectory()) {
      if (!force) stop(`${dest} is a link or a file, not an installed copy. Move it away, or add --force to replace it.`)
    } else {
      const before = readInstalled(dest)
      if (!before && !force) stop(`${dest} exists but was not installed by this command. Move it away, or add --force to replace it.`)
      if (before) {
        const changed = changedFiles(dest, before)
        if (changed.length && !force) {
          stop(`You changed ${changed.length} file(s) in ${dest}:\n  ${changed.join('\n  ')}\nCopy your changes somewhere safe, then add --force to update.`)
        }
        // Files the user added (renders, their own notes) are not ours: carry them over.
        const added = walk(dest).filter((f) => f !== MANIFEST && !Object.hasOwn(before.files, f))
        // Lower case: macOS and Windows disks treat news.md and NEWS.md as one file.
        // A user path clashes where a shipped path equals it, sits inside it, or holds it.
        const shipped = Object.keys(files).map((f) => f.toLowerCase())
        const clashes = (f: string) => { const l = f.toLowerCase(); return shipped.some((s) => s === l || l.startsWith(s + '/') || s.startsWith(l + '/')) }
        const clash = added.filter(clashes)
        if (clash.length && !force) {
          stop(`This version adds files where you have your own:\n  ${clash.join('\n  ')}\nMove them, or add --force to replace them.`)
        }
        keep = added.filter((f) => !clashes(f))
      }
    }
  }
  return { skillsDir, dest, keep }
}

function installInto({ skillsDir, dest, keep }: Plan, slug: string, version: string | null, entries: Entry[], files: Record<string, string>): string {
  mkdirSync(skillsDir, { recursive: true })
  const tmp = join(skillsDir, `.${slug}.new-${process.pid}`)
  const old = join(skillsDir, `.${slug}.old-${process.pid}`)
  rmSync(tmp, { recursive: true, force: true })
  try {
    const root = resolve(tmp)
    for (const e of entries) {
      const target = resolve(root, ...safeParts(e.path, slug))
      if (!target.startsWith(root + sep)) stop(`Unsafe file name in the download: ${e.path}`)
      mkdirSync(dirname(target), { recursive: true })
      writeFileSync(target, e.data)
    }
    for (const f of keep) {
      const from = join(dest, ...f.split('/'))
      const to = join(tmp, ...f.split('/'))
      mkdirSync(dirname(to), { recursive: true })
      // Copied, not moved: if the swap fails the old folder must still hold them.
      if (!isSymlink(from)) copyFileSync(from, to)
      else {
        const dir = (() => { try { return statSync(from).isDirectory() } catch { return false } })()
        // A Windows junction needs an absolute target: resolve it where the link lives now.
        const link = readlinkSync(from)
        const junction = dir && process.platform === 'win32'
        const target = junction && !isAbsolute(link) ? resolve(dirname(from), link) : link
        try { symlinkSync(target, to, dir ? 'junction' : 'file') } catch (e) {
          stop(`Could not carry over your link ${f} (${(e as Error).message}). Move it out, then run again.`)
        }
      }
    }
    writeFileSync(join(tmp, MANIFEST), JSON.stringify({ slug, version, files } satisfies Installed, null, 1) + '\n')
    if (existsSync(dest) || isSymlink(dest)) retryRename(dest, old)
    retryRename(tmp, dest)
  } catch (e) {
    // A failed swap puts the previous install back where it was.
    if (!existsSync(dest) && !isSymlink(dest) && (existsSync(old) || isSymlink(old))) {
      try { retryRename(old, dest) } catch { console.error(`Your previous install is in ${old}`) }
    }
    rmSync(tmp, { recursive: true, force: true })
    throw e
  }
  // The new version is in place; a leftover old copy is only clutter.
  try { rmSync(old, { recursive: true, force: true }) } catch { console.error(`Could not remove the previous copy in ${old}; delete it by hand.`) }
  return dest
}

function isSymlink(p: string): boolean {
  try { return lstatSync(p).isSymbolicLink() } catch { return false }
}

function chooseTargets(flags: Record<string, string | true>, slug: string): { id?: string; label: string; call?: string; reload?: string; dir: string }[] {
  if (typeof flags.dir === 'string') {
    return [{ label: flags.dir, dir: resolve(flags.dir.replace(/^~(?=$|[\\/])/, homedir())) }]
  }
  const all = Object.entries(AGENTS).map(([id, a]) => ({ id, label: a.label, call: a.call, reload: a.reload, home: a.home(), dir: a.skills(slug) }))
  if (typeof flags.agent === 'string') {
    if (flags.agent === 'all') return all
    const hit = all.find((a) => a.id === flags.agent)
    return hit ? [hit] : stop(`--agent must be ${Object.keys(AGENTS).join(', ')} or all.`)
  }
  const found = all.filter((a) => existsSync(a.home))
  return found.length ? found : [all[0]]
}

async function download(slug: string, token: string, opts: Options) {
  const url = `${opts.siteBase}/api/skills/${encodeURIComponent(slug)}/download`
  let res: Response
  try {
    res = await fetch(url, { headers: { Authorization: `Bearer ${token}`, 'User-Agent': opts.userAgent, Accept: 'application/zip' } })
  } catch (e) {
    const cause = ((e as Error).cause as { code?: string } | undefined)?.code
    return stop(`Could not reach ${opts.siteBase} (${cause ?? (e as Error).message}). Check the connection.\n${sandboxHint()}`)
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { message?: string; upgrade?: string } | null
    stop(`${body?.message ?? `Download failed (HTTP ${res.status}).`}${body?.upgrade ? `\nPlans: ${body.upgrade}` : ''}`)
  }
  const zip = Buffer.from(await res.arrayBuffer())
  const want = res.headers.get('x-aicanvas-skill-sha256')
  if (want && sha256(zip) !== want) stop('The download was damaged on the way (its fingerprint does not match). Run the command again.')
  return { zip, version: res.headers.get('x-aicanvas-skill-version') || null }
}

/** Runs `skill ...`; returns the process exit code. */
export async function runSkillCommand(argv: string[], opts: Options): Promise<number> {
  try {
    const { flags, rest } = parseArgs(argv)
    if (flags.help || rest.length === 0) { console.log(HELP); return rest.length === 0 && !flags.help ? 1 : 0 }
    const [action, name] = rest
    if (action !== 'add' || !name || rest.length > 2) stop(`Unknown command. ${HELP}`)
    if (!SLUG_RE.test(name)) stop(`"${name}" is not a skill name.`)
    const slug = Object.hasOwn(RENAMED, name) ? RENAMED[name] : name
    const token = readToken(flags.token)
    const targets = chooseTargets(flags, slug)
    const { zip, version } = await download(slug, token, opts)
    const entries = unzip(zip)
    if (!entries.some((e) => e.path === `${slug}/SKILL.md`)) stop('The download has no SKILL.md.')
    const files: Record<string, string> = {}
    for (const e of entries) files[safeParts(e.path, slug).join('/')] = sha256(e.data)
    // Each agent on its own: a stop in one leaves the others installing.
    const done: typeof targets = []
    const skipped: { id?: string; label: string; why: string }[] = []
    let blocked = false
    for (const t of targets) {
      try {
        const dest = installInto(planInstall(t.dir, slug, files, flags.force === true), slug, version, entries, files)
        console.log(`Installed ${slug}${version ? ` ${version}` : ''} for ${t.label}: ${dest}`)
        removeOldNames(t.dir, slug)
        done.push(t)
      } catch (e) {
        if (e instanceof Stop) { skipped.push({ id: t.id, label: t.label, why: e.message }); continue }
        const code = (e as NodeJS.ErrnoException).code
        if (code === 'EPERM' || code === 'EACCES' || code === 'EROFS') blocked = true
        skipped.push({ id: t.id, label: t.label, why: `Could not install into ${t.dir}: ${(e as Error).message}` })
      }
    }
    const report = skipped.map((s) => (targets.length > 1 ? `Not installed for ${s.label}:\n${s.why}` : s.why))
    if (blocked) report.push(sandboxHint())
    if (skipped.some((s) => s.why.includes('--force'))) report.push('Ask the user before adding --force: it overwrites their changes in every agent it installs for.')
    if (!done.length) stop(report.join('\n\n'))
    const calls = done.filter((t) => t.call).map((t) => `${t.call}${slug} in ${t.label}`)
    const reloads = done.flatMap((t) => (t.reload ? [t.reload] : []))
    if (calls.length) console.log(`\nReady now: ask in your own words, or call ${calls.join(' or ')}. If it does not show up, ${reloads.join(', or ')}.`)
    const setup = join(done[0].dir, slug, 'engine', 'setup.mjs')
    if (existsSync(setup)) console.log(`\nOne-time setup on this machine (your agent also runs it the first time):\n  node "${setup}"`)
    console.log(`\nLicensed under the AI Canvas Premium License: https://aicanvas.me/premium-license`)
    if (report.length) console.error(`\nInstalled for ${done.length} of ${targets.length} agents.\n\n${report.join('\n\n')}`)
    // Fails if the caller's own copy was skipped (Codex is only named inside its sandbox).
    const caller = process.env.CLAUDECODE ? 'claude' : process.env.CODEX_SANDBOX ? 'codex' : null
    return skipped.some((s) => s.id && s.id === caller) ? 1 : 0
  } catch (e) {
    if (e instanceof Stop) { console.error(e.message); return 1 }
    console.error(`skill add failed: ${(e as Error).message}`)
    return 1
  }
}
