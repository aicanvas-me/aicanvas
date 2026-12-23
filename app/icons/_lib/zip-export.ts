import 'server-only'

import { strToU8, zipSync, type Zippable } from 'fflate'
import { buildSvg } from './svg'
import { iconComponentName, iconFileName, takesStroke, type IconWeight } from './icon-utils'
import type { IconStyle } from './types'

export type ZipFormat = 'svg' | 'react'

export interface IconZipInput {
  style: IconStyle
  format: ZipFormat
  size: number
  weight: IconWeight
  colour: string | null
  names: string[]
  markup: Record<string, string>
  react: { base: string; files: Record<string, string> }
}

const ZIP_DATE = new Date('1980-01-01T00:00:00.000Z')

function addText(entries: Zippable, path: string, text: string) {
  entries[path] = [strToU8(text), { mtime: ZIP_DATE }]
}

function preset(input: IconZipInput) {
  const hasStroke = takesStroke(input.style)
  return {
    style: input.style,
    format: input.format,
    ...(input.format === 'svg' ? {
      size: input.size,
      weight: hasStroke ? input.weight : null,
      colour: input.colour,
    } : {}),
    count: input.names.length,
    generatedAt: new Date().toISOString(),
  }
}

function readme(input: IconZipInput): string {
  if (input.style === '3d') {
    return [
      'AI Canvas icons: 3D React icon components and their shared Icon3D runtime.',
      `Style: 3D. Count: ${input.names.length} icons.`,
      "Import example: import { Search3D } from '@/components/icons/search-in-3d'",
      'Set the look in code: <Search3D size={64} gradient="ocean" animate="hover" />',
      'The default size is 64, and the 3D look needs 24 or more. gradient takes ocean, violet, gold, sunset, aurora, pearl or your own four colours; color gives one plain metal colour instead.',
      'animate takes load, hover or loop; leave it out for a still icon.',
      'Every icon draws with WebGL 2 through one shared canvas, and shows a flat version where a browser has none.',
      'The export name is the PascalCase icon name plus 3D. A name starting with a digit gets an Icon prefix.',
      'See preset.json for the style, format, count and generation time of this export.',
      'Licensed to AI Canvas Premium members: https://aicanvas.me/premium-license',
      '',
    ].join('\n')
  }
  if (input.format === 'react') {
    const component = iconComponentName('search', input.style)
    return [
      `AI Canvas icons: React icon components and their shared IconBase runtime.`,
      `Style: ${input.style}. Count: ${input.names.length} icons.`,
      `Import example: import { ${component} } from '@/components/icons/${iconFileName('search', input.style)}'`,
      `Set size, weight and colour in code: <${component} size={24}${takesStroke(input.style) ? ' weight="bold"' : ''} color="#336699" />`,
      'The default size is 24. Weight applies only to Line and Duotone; solid styles have a fixed weight.',
      'The export name is the PascalCase file name. Paid styles add Duotone / Solid / SolidDuotone. A name starting with a digit gets an Icon prefix.',
      '<IconProvider> from IconBase sets defaults for the icons inside it.',
      'See preset.json for the style, format, count and generation time of this export.',
      'Licensed to AI Canvas Premium members: https://aicanvas.me/premium-license',
      '',
    ].join('\n')
  }
  const colour = input.colour ?? 'currentColor'
  const weight = takesStroke(input.style) ? `${input.weight} weight` : 'fixed solid weight'
  const contents = `${input.format.toUpperCase()} files for ${input.names.length} icons`

  return [
    `AI Canvas icons: ${contents}.`,
    `Preset: ${input.style} style, ${input.size}px, ${weight}, colour ${colour}.`,
    `Files are in the ${input.format}/ folder.`,
    'See preset.json for the machine-readable settings used for this export.',
    'Licensed to AI Canvas Premium members: https://aicanvas.me/premium-license',
    '',
  ].join('\n')
}

function addReactFiles(entries: Zippable, input: IconZipInput) {
  addText(entries, `components/icons/${input.style === '3d' ? 'Icon3D' : 'IconBase'}.tsx`, input.react.base)

  const added = new Set<string>()
  for (const name of input.names) {
    const file = `${iconFileName(name, input.style)}.tsx`
    const source = input.react.files[file]
    if (source === undefined) continue
    addText(entries, `components/icons/${file}`, source)
    added.add(file)
  }

  for (const file of Object.keys(input.react.files).sort()) {
    if (added.has(file)) continue
    addText(entries, `components/icons/${file}`, input.react.files[file])
  }
}

export async function buildIconZip(input: IconZipInput): Promise<Uint8Array> {
  const entries: Zippable = {}

  if (input.format === 'svg') {
    for (const name of input.names) {
      addText(
        entries,
        `svg/${name}.svg`,
        buildSvg(input.markup[name], input.size, input.weight, input.colour, input.style),
      )
    }
  } else {
    addReactFiles(entries, input)
  }

  addText(entries, 'preset.json', `${JSON.stringify(preset(input), null, 2)}\n`)
  addText(entries, 'README.txt', readme(input))

  return zipSync(entries, { level: 6 })
}

export function zipFileName(style: IconStyle, format: ZipFormat, category?: string): string {
  return `aicanvas-icons-${category ? `${category}-` : ''}${style}-${format}.zip`
}
