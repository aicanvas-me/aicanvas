import { strFromU8, unzipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { buildSvg } from './svg'
import { HAS_3D, iconComponentName, iconFileName, takesStroke } from './icon-utils'
import { buildAllStylesZip, buildIconZip, zipFileName, type IconZipInput } from './zip-export'

const MARKUP = {
  alpha: '<path d="M2 2L22 22" />',
  beta: '<circle cx="12" cy="12" r="5" />',
}

function input(overrides: Partial<IconZipInput> = {}): IconZipInput {
  return {
    style: 'line',
    format: 'svg',
    size: 20,
    weight: 'light',
    colour: '#336699',
    names: ['alpha', 'beta'],
    markup: MARKUP,
    react: {
      base: 'export const IconBase = "base"\n',
      files: {
        'alpha.tsx': 'export const Alpha = "alpha"\n',
        'beta.tsx': 'export const Beta = "beta"\n',
      },
    },
    ...overrides,
  }
}

function unzip(bytes: Uint8Array) {
  return unzipSync(bytes)
}

function json(bytes: Uint8Array) {
  return JSON.parse(strFromU8(bytes)) as Record<string, unknown>
}

describe('buildIconZip', () => {
  it('writes only the requested SVGs and shared metadata in name order', async () => {
    const value = input()
    const files = unzip(await buildIconZip(value))

    expect(Object.keys(files)).toEqual(['svg/alpha.svg', 'svg/beta.svg', 'preset.json', 'README.txt'])
    expect(strFromU8(files['svg/alpha.svg'])).toBe(
      buildSvg(MARKUP.alpha, value.size, value.weight, value.colour, value.style),
    )
    expect(strFromU8(files['svg/beta.svg'])).toBe(
      buildSvg(MARKUP.beta, value.size, value.weight, value.colour, value.style),
    )

    const saved = json(files['preset.json'])
    expect(saved).toMatchObject({
      style: 'line',
      format: 'svg',
      size: 20,
      weight: 'light',
      colour: '#336699',
      count: 2,
    })
    expect(saved).not.toHaveProperty('strokeWidth')
    expect(saved).not.toHaveProperty('absoluteStrokeWidth')
    expect(strFromU8(files['README.txt'])).toContain('Preset: line style, 20px, light weight, colour #336699.')
    expect(new Date(saved.generatedAt as string).toISOString()).toBe(saved.generatedAt)
  })

  it.each([['light', '1.13625'], ['extrabold', '2.2725']] as const)('writes the chosen %s weight into every Duotone SVG', async (weight, width) => {
    const duo = { alpha: '<path d="M4 4H20V20H4Z" fill="currentColor" stroke="none" opacity=".12" /><path d="M4 4H20V20H4Z" />' }
    const files = unzip(await buildIconZip(input({ style: 'duotone', weight, names: ['alpha'], markup: duo })))
    const svg = strFromU8((files['svg/alpha.svg'] ?? files['svg/alpha-duotone.svg']))
    expect(svg).toContain(`stroke-width="${width}"`)
    expect(svg).not.toMatch(/<path(?![^>]*stroke="none")[^>]*stroke-width/)
  })

  it.each(['line', 'duotone', 'solid', 'solid-duotone'] as const)(
    'keeps React sources byte-identical and omits SVG settings for %s',
    async (style) => {
      const base = 'export const IconBase = "untouched"\n'
      const alphaFile = `${iconFileName('alpha', style)}.tsx`
      const betaFile = `${iconFileName('beta', style)}.tsx`
      const alpha = `export const Alpha = "${style}"\n`
      const beta = `export const Beta = "${style}"\n`
      const files = unzip(
        await buildIconZip(
          input({
            style,
            format: 'react',
            size: 48,
            weight: 'extrabold',
            colour: '#abcdef',
            names: ['alpha', 'beta'],
            react: {
              base,
              files: {
                [betaFile]: beta,
                [alphaFile]: alpha,
              },
            },
          }),
        ),
      )

      expect(Object.keys(files)).toEqual([
        'components/icons/IconBase.tsx',
        `components/icons/${alphaFile}`,
        `components/icons/${betaFile}`,
        'preset.json',
        'README.txt',
      ])
      expect(strFromU8(files['components/icons/IconBase.tsx'])).toBe(base)
      expect(strFromU8(files[`components/icons/${alphaFile}`])).toBe(alpha)
      expect(strFromU8(files[`components/icons/${betaFile}`])).toBe(beta)
      const saved = json(files['preset.json'])
      expect(saved).toEqual({
        style,
        format: 'react',
        count: 2,
        generatedAt: expect.any(String),
      })
      expect(new Date(saved.generatedAt as string).toISOString()).toBe(saved.generatedAt)
      const readme = strFromU8(files['README.txt'])
      expect(readme).not.toContain('\u2014')
      expect(readme).not.toMatch(/Preset:|48px|extrabold|#abcdef/)
      expect(readme).toContain(`Style: ${style}. Count: 2 icons.`)
      expect(readme).toContain(`import { ${iconComponentName('search', style)} } from '@/components/icons/${iconFileName('search', style)}'`)
      expect(readme).toContain(`<${iconComponentName('search', style)} size={24}${takesStroke(style) ? ' weight="bold"' : ''} color="#336699" />`)
      expect(readme).toContain('Weight applies only to Line and Duotone; solid styles have a fixed weight.')
      expect(readme).toContain('<IconProvider> from IconBase sets defaults')
    },
  )

  it('puts the 3D runtime beside the 3D icons and explains their own props', async () => {
    const files = unzip(await buildIconZip(input({ style: '3d', format: 'react', react: { base: 'runtime\n', files: { 'alpha-in-3d.tsx': 'a\n', 'beta-in-3d.tsx': 'b\n' } } })))
    expect(Object.keys(files)).toEqual([
      'components/icons/Icon3D.tsx', 'components/icons/alpha-in-3d.tsx', 'components/icons/beta-in-3d.tsx', 'preset.json', 'README.txt',
    ])
    const readme = strFromU8(files['README.txt'])
    expect(readme).toContain('Style: 3D. Count: 2 icons.')
    expect(readme).toContain(`import { ${iconComponentName('search', '3d')} } from '@/components/icons/${iconFileName('search', '3d')}'`)
    expect(readme).not.toContain('IconBase')
  })

  it.runIf(HAS_3D)('puts every style in one React file, with both runtimes and an import line per style', async () => {
    const react = (style: IconZipInput['style'], base: string) =>
      input({ style, format: 'react', react: { base, files: Object.fromEntries(['alpha', 'beta'].map((name) => [`${iconFileName(name, style)}.tsx`, `${name} ${style}\n`])) } })
    const files = unzip(await buildAllStylesZip([react('line', 'flat\n'), react('solid', 'flat\n'), react('3d', 'runtime\n')]))
    expect(Object.keys(files).sort()).toEqual([
      'README.txt',
      ...['Icon3D', 'IconBase', 'alpha-in-3d', 'alpha-solid', 'alpha', 'beta-in-3d', 'beta-solid', 'beta'].map((file) => `components/icons/${file}.tsx`),
      'preset.json',
    ])
    expect(strFromU8(files['components/icons/alpha-solid.tsx'])).toBe('alpha solid\n')
    expect(json(files['preset.json'])).toEqual({ styles: ['line', 'solid', '3d'], format: 'react', count: 2, generatedAt: expect.any(String) })
    const text = strFromU8(files['README.txt'])
    for (const style of ['line', 'solid', '3d'] as const) expect(text).toContain(`import { ${iconComponentName('search', style)} } from '@/components/icons/${iconFileName('search', style)}'`)
    expect(text).not.toContain('\u2014')
  })

  it('gives each style its own SVG folder, so two styles of one icon never clash', async () => {
    const files = unzip(await buildAllStylesZip([input(), input({ style: 'solid', markup: { alpha: '<path d="M1 1" />', beta: '<path d="M2 2" />' } })]))
    expect(Object.keys(files)).toEqual(['svg/line/alpha.svg', 'svg/line/beta.svg', 'svg/solid/alpha.svg', 'svg/solid/beta.svg', 'preset.json', 'README.txt'])
    expect(strFromU8(files['svg/solid/alpha.svg'])).toBe(buildSvg('<path d="M1 1" />', 20, 'light', '#336699', 'solid'))
    expect(json(files['preset.json'])).toMatchObject({ styles: ['line', 'solid'], size: 20, weight: 'light', colour: '#336699', count: 2 })
    expect(strFromU8(files['README.txt'])).toContain('Each style has its own folder: svg/line, svg/solid.')
  })

  it('names archives by style and format', () => {
    expect(zipFileName('all-styles', 'react')).toBe('aicanvas-icons-all-styles-react.zip')
    expect(zipFileName('solid-duotone', 'svg')).toBe('aicanvas-icons-solid-duotone-svg.zip')
    expect(zipFileName('solid', 'svg', 'arrows')).toBe('aicanvas-icons-arrows-solid-svg.zip')
  })
})
