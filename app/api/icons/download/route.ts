import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { getEntitlement } from '@/app/lib/entitlement'
import { isIconCategory } from '@/app/icons/_lib/categories'
import { ALL_STYLES, ICON_STYLES, ICON_WEIGHTS, iconFileName, styleSuffix, type IconWeight } from '@/app/icons/_lib/icon-utils'
import { icons } from '@/app/icons/_lib/server-data'
import { buildAllStylesZip, buildIconZip, zipFileName, type IconZipInput, type ZipFormat } from '@/app/icons/_lib/zip-export'
import type { IconStyle } from '@/app/icons/_lib/types'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Download all: every icon of one style or of all, built on the server from the toolbar's
// settings. A bulk download is Premium for every style, Line included.
const STYLES = new Set<IconStyle>(ICON_STYLES.map(({ id }) => id))
const FORMATS = new Set<ZipFormat>(['svg', 'react'])
const NO_STORE = { 'Cache-Control': 'private, no-store', Vary: 'Cookie, Authorization' }

const fail = (status: number, error: string) => Response.json({ error }, { status, headers: NO_STORE })
const inRange = (value: unknown, min: number, max: number, step: number): value is number =>
  typeof value === 'number' && value >= min && value <= max && Number.isInteger((value - min) / step)

// Each read is scoped to its own folder: a free-form path makes the bundler trace the whole repo.
const readJson = async <T,>(path: string): Promise<T> => JSON.parse(await readFile(path, 'utf8')) as T
// One file per style: a server opens 1,024 files at most, about as many as one style has icons.
const reactFiles = async (style: IconStyle, names: string[]) => {
  const { files } = await readJson<{ files: { target: string; content: string }[] }>(
    join(process.cwd(), 'registry-data', `icons${styleSuffix(style)}.json`),
  )
  const sources = new Map(files.map(({ target, content }) => [target.split('/').pop(), content]))
  const source = (file: string) => {
    const content = sources.get(file)
    if (content === undefined) throw new Error(`icons download: ${file} is missing from the ${style} set`)
    return content
  }
  return {
    base: source(style === '3d' ? 'Icon3D.tsx' : 'IconBase.tsx'),
    files: Object.fromEntries(names.map((name) => `${iconFileName(name, style)}.tsx`).map((file) => [file, source(file)])),
  }
}
const styleMarkup = (style: IconStyle) =>
  readJson<Record<string, string>>(
    style === 'line'
      ? join(process.cwd(), 'public', 'icons-data', 'line.json')
      : join(process.cwd(), '.icons-data', `${style}.json`),
  )

export async function POST(req: Request) {
  let tier: string
  try {
    tier = (await getEntitlement(req)).tier
  } catch {
    // An unreadable subscription is never a downgrade to free and never a grant.
    return fail(503, 'temporarily-unavailable')
  }
  if (tier === 'anonymous') return fail(401, 'sign-in-required')
  if (tier !== 'premium') return fail(403, 'premium-required')

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
  const { style, format, size, weight, colour, category } = body ?? {}
  if (
    !(style === ALL_STYLES || STYLES.has(style as IconStyle)) ||
    !FORMATS.has(format as ZipFormat) ||
    // an SVG cannot hold the 3D look
    (style === '3d' && format !== 'react') ||
    !inRange(size, 16, 96, 4) ||
    !ICON_WEIGHTS.some((candidate) => candidate.id === weight) ||
    !(colour === null || (typeof colour === 'string' && /^#[0-9A-F]{6}$/.test(colour))) ||
    !(category === undefined || (typeof category === 'string' && isIconCategory(category)))
  ) {
    return fail(400, 'bad-settings')
  }

  const names = icons.filter((icon) => !category || icon.category === category).map((icon) => icon.name).sort()
  if (!names.length) return fail(404, 'no-icons')
  const part = async (id: IconStyle): Promise<IconZipInput> => ({
    style: id,
    format: format as ZipFormat,
    size: size as number,
    weight: weight as IconWeight,
    colour: colour as string | null,
    names,
    markup: format === 'svg' ? await styleMarkup(id) : {},
    react: format === 'react' ? await reactFiles(id, names) : { base: '', files: {} },
  })
  const every = ICON_STYLES.map(({ id }) => id).filter((id) => format === 'react' || id !== '3d')
  const zip = style === ALL_STYLES ? await buildAllStylesZip(await Promise.all(every.map(part))) : await buildIconZip(await part(style as IconStyle))
  return new Response(zip as BodyInit, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${zipFileName(style as IconStyle | typeof ALL_STYLES, format as ZipFormat, category as string | undefined)}"`,
      ...NO_STORE,
    },
  })
}
