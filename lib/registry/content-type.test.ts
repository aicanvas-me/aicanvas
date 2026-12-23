import { describe, it, expect } from 'vitest'
import { classifyContent, type ContentLookup } from './content-type'
import { STYLES as ICON_STYLES } from '../../scripts/icon-registry.mjs'

const lookup: ContentLookup = {
  designSystemSlugs: new Set(['andromeda-card', 'andromeda-pro-card', 'andromeda-pro-burst']),
  templateSlugs: new Set([
    'andromeda-mission-control',
    'andromeda-service-order',
    'andromeda-pro-mission-control',
    'andromeda-pro-sign-in',
  ]),
  systemSlugs: new Set(['andromeda', 'andromeda-pro']),
  paidSystemSlugs: new Set(['andromeda-pro']),
  premiumSlugs: new Set(['aurora-pricing-table']),
  brainSlugs: new Set(['andromeda-brain', 'andromeda-pro-brain']),
}

describe('classifyContent', () => {
  // Andromeda Pro is free to explore, PAID TO INSTALL. Its
  // components and its token foundation must never classify into a free lane.
  it('gates a paid system\'s components, while the free system\'s stay free', () => {
    expect(classifyContent('andromeda-card', lookup)).toBe('design-system-component')
    expect(classifyContent('andromeda-pro-card', lookup)).toBe('premium-standalone')
    expect(classifyContent('andromeda-pro-burst.json', lookup)).toBe('premium-standalone')
  })

  it('gates a paid-system slug even when the manifest does not list it', () => {
    // A page-style alias (andromeda-pro-table-basic) resolves real source in the
    // code lookup, so it must never classify into a free lane.
    expect(classifyContent('andromeda-pro-table-basic', lookup)).toBe('premium-standalone')
    expect(classifyContent('andromeda-pro-chart-radar.json', lookup)).toBe('premium-standalone')
    expect(classifyContent('andromeda-table', lookup)).not.toBe('premium-standalone')
  })

  it('gates a paid system\'s token foundation but not a free one\'s', () => {
    expect(classifyContent('andromeda-tokens', lookup)).toBe('meta')
    expect(classifyContent('andromeda-pro-tokens', lookup)).toBe('premium-standalone')
  })

  it('keeps a paid system\'s aggregates premium', () => {
    expect(classifyContent('andromeda-pro', lookup)).toBe('design-system')
    expect(classifyContent('andromeda-pro-all', lookup)).toBe('design-system')
  })

  it('classifies a plain standalone', () => {
    expect(classifyContent('glass-navbar', lookup)).toBe('standalone')
  })

  it('classifies a premium standalone (gated, not free)', () => {
    expect(classifyContent('aurora-pricing-table', lookup)).toBe('premium-standalone')
    expect(classifyContent('aurora-pricing-table.json', lookup)).toBe('premium-standalone')
  })

  it('a non-listed standalone stays free even if premiumSlugs is non-empty', () => {
    expect(classifyContent('glass-navbar', lookup)).toBe('standalone')
  })

  it('classifies an individual design-system component as metered (not premium)', () => {
    // Individual components are free-metered like standalones; only a paid
    // system's templates and the whole-system aggregates stay premium.
    expect(classifyContent('andromeda-card', lookup)).toBe('design-system-component')
  })

  it("a free system's template takes its components' free lane", () => {
    expect(classifyContent('andromeda-mission-control', lookup)).toBe('design-system-component')
    expect(classifyContent('andromeda-service-order.json', lookup)).toBe('design-system-component')
  })

  it("a paid system's template stays premium, even when the manifest forgets its system", () => {
    expect(classifyContent('andromeda-pro-mission-control', lookup)).toBe('template')
    expect(classifyContent('andromeda-pro-sign-in.json', lookup)).toBe('template')
    // Legacy's `andromeda-` prefix must never claim a Pro template, and the paid
    // floor still holds when the manifest lists only the free system.
    const partial = { ...lookup, systemSlugs: new Set(['andromeda']) }
    expect(classifyContent('andromeda-pro-mission-control', partial)).toBe('template')
  })

  it('a template no known system owns stays premium', () => {
    const orphan = { ...lookup, templateSlugs: new Set(['nebula-dashboard']) }
    expect(classifyContent('nebula-dashboard', orphan)).toBe('template')
  })

  it('classifies the whole-system aggregates', () => {
    // A FREE system's components bundle is the free lane: it carries the same
    // MIT source its per-component files already serve, so it asks for an
    // account and nothing more. The `-all` bundle is a different thing: it
    // pulls the brain in, and the brain is paid.
    expect(classifyContent('andromeda', lookup)).toBe('design-system-component')
    expect(classifyContent('andromeda-all', lookup)).toBe('design-system')
  })

  it('classifies a brain item as brain (gated), exact match only', () => {
    expect(classifyContent('andromeda-brain', lookup)).toBe('brain')
    expect(classifyContent('andromeda-brain.json', lookup)).toBe('brain')
    // a brain slug for a system without one stays a plain standalone
    expect(classifyContent('aurora-brain', lookup)).toBe('standalone')
  })

  it('classifies the Andromeda Pro brain as brain (gated), exact match only', () => {
    expect(classifyContent('andromeda-pro-brain', lookup)).toBe('brain')
    expect(classifyContent('andromeda-pro-brain.json', lookup)).toBe('brain')
  })

  it('classifies catalog/meta files', () => {
    expect(classifyContent('registry', lookup)).toBe('meta')
    expect(classifyContent('aicanvas-mcp', lookup)).toBe('meta')
    expect(classifyContent('aicanvas-props', lookup)).toBe('meta')
    // the icon catalog: names, categories and tags only, no geometry
    expect(classifyContent('icons-index', lookup)).toBe('meta')
    // the free token foundation is meta — uncounted, never gated (c3a3a1e)
    expect(classifyContent('andromeda-tokens', lookup)).toBe('meta')
  })

  it('gates the paid icon styles and opens Line, the base and the Line set to everyone', () => {
    for (const slug of ['icon-search-duotone', 'icon-search-solid', 'icon-search-solid-duotone', 'icon-heart-solid.json', 'icon-search-in-3d', 'icon-base-in-3d', 'icon-axis-3d-in-3d', 'icons-in-3d.json']) {
      expect(classifyContent(slug, lookup), slug).toBe('premium-standalone')
    }
    // two Line icons are about 3D themselves and stay free
    for (const slug of ['icon-search', 'icon-base', 'icons', 'icon-arrow-up-right', 'icon-axis-3d', 'icon-rotate-3d']) {
      expect(classifyContent(slug, lookup), slug).toBe('free-icon')
    }
  })

  it('locks every paid style the icon build writes, so a new style cannot fall into the free lane', () => {
    for (const { suffix } of ICON_STYLES.filter((style: { suffix: string }) => style.suffix)) {
      expect(classifyContent(`icon-search${suffix}`, lookup), suffix).toBe('premium-standalone')
      expect(classifyContent(`icons${suffix}`, lookup), `icons${suffix}`).toBe('premium-standalone')
      expect(classifyContent(`icons${suffix}.json`, lookup), `icons${suffix}.json`).toBe('premium-standalone')
    }
  })

  it('never opens a premium item that happens to start with icon-', () => {
    const withPremiumIcon = { ...lookup, premiumSlugs: new Set(['icon-morph']) }
    expect(classifyContent('icon-morph', withPremiumIcon)).toBe('premium-standalone')
  })

  it('strips a .json suffix before classifying', () => {
    expect(classifyContent('andromeda-all.json', lookup)).toBe('design-system')
    expect(classifyContent('glass-navbar.json', lookup)).toBe('standalone')
  })
})
