'use client'

import Link from '@/app/components/SiteLink'
import { useState } from 'react'
import { Check } from '@/app/_icons/icons/check'
import { Copy } from '@/app/_icons/icons/copy'
import { Bolt } from '@/app/_icons/icons/bolt'
import { usePremiumStatus } from '../components/billing/usePremiumStatus'
import { INSTALL_CONTENTS } from '../lib/install-contents.generated'
import { useInstallToken } from '../_lib/useInstallToken'
import { copyText } from '../components/useCopied'
import { track } from '../lib/analytics'
import { InstallCopiedToast } from './InstallCopiedToast'

// The two packages, as a toggle (the "two actions"). Everything is the default.
const PACKAGES = [
  { slug: 'andromeda-all', label: 'Everything' },
  // MIT source on the free lane: an account installs it, a subscription is not
  // needed. "Everything" adds the templates and the brain, and the brain is paid.
  { slug: 'andromeda', label: 'All components', free: true },
]
const FREE_PACKAGE = PACKAGES.find((p) => p.free)!.slug

// AI Canvas site tokens as --si-* variables, light by default and dark under
// the site's `dark` class, matching the brain's "Get the brain" card.
const PALETTE = {
  light: {
    'surface-base': 'var(--color-sand-50)', 'surface-raised': 'var(--color-sand-100)',
    'text-primary': 'var(--color-sand-900)', 'text-secondary': 'var(--color-sand-600)', 'text-faint': 'var(--color-sand-500)',
    'accent-400': 'var(--color-accent)', 'accent-300': 'color-mix(in srgb, var(--color-accent) 85%, transparent)', 'accent-on': 'var(--color-accent-foreground)',
    'border-subtle': 'var(--color-sand-200)', 'border-base': 'var(--color-sand-300)',
  },
  dark: {
    'surface-base': 'var(--color-sand-950)', 'surface-raised': 'var(--color-sand-900)',
    'text-primary': 'var(--color-sand-50)', 'text-secondary': 'var(--color-sand-400)', 'text-faint': 'var(--color-sand-500)',
    'accent-400': 'var(--color-accent)', 'accent-300': 'color-mix(in srgb, var(--color-accent) 85%, transparent)', 'accent-on': 'var(--color-accent-foreground)',
    'border-subtle': 'var(--color-sand-800)', 'border-base': 'var(--color-sand-700)',
  },
} as const
type CardColor = keyof typeof PALETTE.dark
const v = (k: CardColor) => `var(--si-${k})`
const cardVars = (t: 'light' | 'dark') => (Object.keys(PALETTE[t]) as CardColor[]).map((k) => `--si-${k}: ${PALETTE[t][k]};`).join(' ')
const C = {
  surface: { base: v('surface-base'), raised: v('surface-raised') },
  text: { primary: v('text-primary'), secondary: v('text-secondary'), faint: v('text-faint') },
  accent: { 400: v('accent-400'), 300: v('accent-300'), on: v('accent-on') },
  border: { subtle: v('border-subtle'), base: v('border-base') },
}
const SANS = "var(--font-sans), 'Manrope', system-ui, sans-serif"
const MONO = "var(--font-mono, var(--font-jetbrains-mono)), 'Geist Mono', monospace"

// Bottom-of-page install card for the showcase — the same shape as the brain's
// "Get the brain" card, but with the two packages (All components / Everything)
// as a toggle. Premium-gated: a resolved free/anon tier sees an Unlock CTA.
export function ShowcaseInstallCard() {
  const status = usePremiumStatus()
  // Until the visitor picks, the card offers the package they can actually
  // take: Everything for a subscriber and for the in-flight 'unknown' window
  // (never flash a downgrade at a subscriber), the free components bundle once
  // the tier resolves to free or anonymous.
  const [picked, setPicked] = useState<string | null>(null)
  const slug = picked ?? (status === 'not-premium' ? FREE_PACKAGE : 'andromeda-all')
  const setSlug = setPicked
  // The command is shown for anything this visitor can install: premium content
  // to a subscriber, and the free bundle to everyone.
  const canInstall = status !== 'not-premium' || slug === FREE_PACKAGE
  const [copied, setCopied] = useState(false)

  const userToken = useInstallToken()
  const reference = (masked: boolean) =>
    userToken
      ? `"https://aicanvas.me/r/${slug}.json?token=${masked ? 'aic_••••••••' : userToken}"`
      : `@aicanvas/${slug}`
  const cliCommand = `npx shadcn@latest add ${reference(false)}`
  const cliCommandMasked = `npx shadcn@latest add ${reference(true)}`
  const bullets = INSTALL_CONTENTS[slug] ?? []

  async function copy() {
    const ok = await copyText(cliCommand)
    track('CLI Copy', { component: slug, ok })
    if (!ok) return
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div
      className="si-card"
      style={{
        margin: '48px 0 0',
        border: `1px solid ${C.border.subtle}`,
        borderRadius: 12,
        background: C.surface.raised,
        padding: '18px 20px',
        fontFamily: SANS,
      }}
    >
      <InstallCopiedToast show={copied} />
      <style>{`.si-card{${cardVars('light')}}.dark .si-card{${cardVars('dark')}}.si-dl{transition:background .12s}.si-dl:hover{background:${C.accent[300]} !important}`}</style>
      <div style={{ fontSize: 15, fontWeight: 600, color: C.text.primary, marginBottom: 12 }}>
        Get the system
      </div>

      {/* Tabs — the CLI/Manual pattern: active is bright + underlined, inactive
          muted; switching changes colour and keeps the underline. */}
      <div style={{ display: 'flex', borderBottom: `1px solid ${C.border.base}`, marginBottom: 16 }}>
        {PACKAGES.map((p) => {
          const active = p.slug === slug
          return (
            <button
              key={p.slug}
              type="button"
              onClick={() => {
                setSlug(p.slug)
                setCopied(false)
              }}
              style={{
                position: 'relative',
                padding: '9px 14px',
                fontSize: 13,
                fontWeight: 600,
                fontFamily: SANS,
                cursor: 'pointer',
                background: 'transparent',
                border: 'none',
                color: active ? C.text.primary : C.text.faint,
                transition: 'color .12s',
              }}
            >
              {p.label}
              {active && (
                <span
                  style={{ position: 'absolute', left: 0, right: 0, bottom: -1, height: 2, background: C.text.primary }}
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Contents — always shown (a preview for non-premium too). */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
        {bullets.map((line, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <Check weight="bold" size={13} color={C.accent[400]} style={{ flexShrink: 0, marginTop: 2 }} />
            <span style={{ fontSize: 13, lineHeight: 1.5, color: C.text.secondary }}>{line}</span>
          </div>
        ))}
      </div>

      {canInstall ? (
        <>
          <div
            style={{
              background: C.surface.base,
              border: `1px solid ${C.border.subtle}`,
              borderRadius: 8,
              padding: '10px 12px',
              overflowX: 'auto',
              marginBottom: 12,
            }}
          >
            <code style={{ fontFamily: MONO, fontSize: 12, color: C.text.secondary, whiteSpace: 'nowrap' }}>
              {cliCommandMasked}
            </code>
          </div>
          <button
            type="button"
            className="si-dl"
            onClick={copy}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: C.accent[400],
              color: C.accent.on,
              fontWeight: 600,
              fontSize: 13,
              fontFamily: SANS,
              padding: '8px 14px',
              borderRadius: 8,
              border: 'none',
              cursor: 'pointer',
            }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Copy Command'}
          </button>
        </>
      ) : (
        <Link
          href="/pricing"
          className="si-dl"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            background: C.accent[400],
            color: C.accent.on,
            fontWeight: 600,
            fontSize: 13,
            fontFamily: SANS,
            padding: '8px 14px',
            borderRadius: 8,
            textDecoration: 'none',
          }}
        >
          <Bolt size={14} />
          Unlock with Premium
        </Link>
      )}
    </div>
  )
}
