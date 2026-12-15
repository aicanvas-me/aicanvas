import { describe, expect, it } from 'vitest'
import order from '../../component-order.json'
import nextConfig from '../../next.config'
import { resolveRetiredSlug } from '../account/(member)/itemHref'
import renamed from './renamed-slugs.json'
import { allSlugsOf, currentSlug } from './renamed-slugs'

describe('renamed slugs', () => {
  it('point old to new in one hop, and the old one is gone from the catalog', () => {
    for (const [from, to] of Object.entries(renamed)) {
      expect(order).toContain(to)
      expect(order).not.toContain(from)
      expect(Object.keys(renamed)).not.toContain(to)
    }
  })

  it('resolve stored rows in both directions', () => {
    expect(currentSlug('tool-ledger')).toBe('agent-activity')
    expect(currentSlug('agent-checkpoint')).toBe('agent-checkpoint')
    expect(currentSlug('constructor')).toBe('constructor')
    expect(allSlugsOf('agent-activity')).toEqual(['agent-activity', 'tool-ledger'])
    expect(allSlugsOf('tool-ledger')).toEqual(['agent-activity', 'tool-ledger'])
    expect(allSlugsOf('halo-type')).toEqual(['halo-type'])
    expect(resolveRetiredSlug({ system: null, slug: 'tool-ledger' })).toEqual({ system: null, slug: 'agent-activity' })
    expect(resolveRetiredSlug({ system: null, slug: 'andromeda-button' }).system).toBe('andromeda')
  })

  it('redirect the page, its markdown twin and the install URL permanently', async () => {
    const redirects = await nextConfig.redirects!()
    for (const [from, to] of Object.entries(renamed)) {
      for (const [source, destination] of [
        [`/components/${from}/:path*`, `/components/${to}/:path*`],
        [`/components/${from}.md`, `/components/${to}.md`],
        [`/r/${from}.json`, `/r/${to}.json`],
      ]) {
        expect(redirects).toContainEqual({ source, destination, permanent: true })
      }
    }
  })
})
