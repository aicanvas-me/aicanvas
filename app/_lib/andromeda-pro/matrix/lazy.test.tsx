// Holds lazy.tsx (what the component pages load) and the barrel together: the
// same slugs, and each slug handing over its own declaration.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import type { MatrixSpec } from './types'

type Provider = (props: { children: (spec: MatrixSpec) => ReactNode }) => ReactNode

// next/dynamic hides its loader; the test needs to call it.
vi.mock('next/dynamic', () => ({
  default: (load: () => Promise<Provider>) => Object.assign(() => null, { load }),
}))

import { SPECS } from './index'
import { LAZY_SPECS, LOAD_SPEC } from './lazy'

it('has every component of the barrel, and nothing else', () => {
  expect(Object.keys(LAZY_SPECS).sort()).toEqual(SPECS.map((s) => s.slug).sort())
})

it('hands each slug its own declaration', async () => {
  for (const spec of SPECS) {
    const { load } = LAZY_SPECS[spec.slug] as unknown as { load: () => Promise<Provider> }
    const provider = await load()
    let given: MatrixSpec | undefined
    provider({ children: (s) => { given = s; return null } })
    expect(given, spec.slug).toBe(spec)
  }
})

it('asks ahead for the same file the page will draw', async () => {
  expect(Object.keys(LOAD_SPEC).sort()).toEqual(Object.keys(LAZY_SPECS).sort())
  for (const spec of SPECS) expect(Object.values((await LOAD_SPEC[spec.slug]!()) as object), spec.slug).toContain(spec)
})

// One import from the components barrel must not bring the other components with
// it. The bundler leaves them out only while both of these hold.
it('takes components from a barrel the bundler can split', () => {
  const dir = join(process.cwd(), 'app/lib/andromeda-pro.generated')
  expect(JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).sideEffects).toBe(false)
  const code = readFileSync(join(dir, 'index.tsx'), 'utf8').split('\n').filter((l) => l && !l.startsWith('//'))
  expect(code.filter((l) => !/^export (\*|\{ tokens \}) from |^export const V2_COMPONENT_NAMES = /.test(l))).toEqual([])
})
