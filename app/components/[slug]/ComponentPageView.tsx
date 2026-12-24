'use client'

import { Fragment, useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import type { CSSProperties, ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from '@/app/components/SiteLink'
import { Eye } from '@/app/_icons/icons/eye'
import { Code } from '@/app/_icons/icons/code'
import { Check } from '@/app/_icons/icons/check'
import { Copy } from '@/app/_icons/icons/copy'
import { ArrowLeft } from '@/app/_icons/icons/arrow-left'
import { ArrowRight } from '@/app/_icons/icons/arrow-right'
import { Tag as TagIcon } from '@/app/_icons/icons/tag'
import { Sun } from '@/app/_icons/icons/sun'
import { Moon } from '@/app/_icons/icons/moon'
import { Fullscreen } from '@/app/_icons/icons/fullscreen'
import { X } from '@/app/_icons/icons/x'
import { RotateCw } from '@/app/_icons/icons/rotate-cw'
import { Terminal } from '@/app/_icons/icons/terminal'
import { SquareTerminal } from '@/app/_icons/icons/square-terminal'
import { Sparkle } from '@/app/_icons/icons/sparkle'
import { Bolt } from '@/app/_icons/icons/bolt'
import { BoltSolid } from '@/app/_icons/icons/bolt-solid'
import type { Tag, Platform } from '../ComponentCard'
import { isStackLabel, STACK_ICONS, stackIconWidthForHeight, type Stack } from '../../lib/stack'
import { PageCrumbs } from '../PageCrumbs'
import { CopyPage } from '../CopyPage'
import { RailFooter } from '../RailFooter'
import { PropsTable, type PropTable } from '../PropsTable'
import { Step } from '../Step'
import { PageFrame, PageTitle, PageLead, PAGE_TOP, PAGE_BOTTOM } from '../../_components/DesignSystemPage'
import type { ComponentMeta } from '../../lib/component-registry'
// Runtime + type from the light module so this client component never imports
// the heavy registry (which would pull every preview component, incl. three.js,
// into the bundle).
import { getDesignSystemMeta, type DesignSystemSlug } from '../../lib/design-system-meta'
import { track } from '../../lib/analytics'
import { copyText, useCopied } from '../useCopied'
import { trackInstall } from '../../lib/track-install'
import { BlockPreviewFrame } from './BlockPreviewFrame'
import { useSession } from '../auth/SessionProvider'
import { useInstallToken } from '../../_lib/useInstallToken'
import { useAuthModal } from '../auth/AuthModalProvider'
import { Button } from '../Button'
import { useTheme } from '../ThemeProvider'
import { buttonClasses } from '../buttonClasses'
import { SaveButton } from '../SaveButton'
import { HighlightedCodeView } from '../HighlightedCodeView'
import { premiumEnabled } from '../../../lib/flags'
import { PAID_ICON_STYLE } from '../../../lib/registry/content-type'
import { useEntitlement } from '../billing/useEntitlement'
import { usePremiumStatus } from '../billing/usePremiumStatus'
import { PremiumBadge } from '../billing/PremiumBadge'
import { FreeBadge } from '../billing/FreeBadge'
import { Paywall, type PaywallReason } from '../billing/Paywall'
import { usePaywallModal } from '../billing/PaywallModalProvider'
import { RemixPanel } from '../../_components/RemixPanel'
import { componentAgentText, type Usage } from '@/lib/agent-markdown/component'
import { AgentCopyButton } from '../AgentCopyButton'
import { lightShot, optimizeImageKitUrl } from '../../lib/imagekit'

type FontFramework = 'html' | 'nextjs'

// ─── Platform icons (inlined SVGs — no external dependency) ───────────────────

// ─── ComponentPageView ────────────────────────────────────────────────────────

interface ComponentPageViewProps {
  slug: string
  name: string
  description: string
  headingSubtitle?: string
  tags: Tag[]
  // code + highlightedCode are omitted when `enforcing` (source is fetched
  // on demand from the gated endpoint instead of shipped in the HTML).
  code?: string
  prompts: Partial<Record<Platform, string>>
  // Set ONLY when the prompt is paywalled (premium entry, non-premium viewer).
  // Then `prompts` holds blocks 1 and 2 only; block 3 onward was dropped
  // server-side and is not on the client at all. False = nothing withheld.
  promptLocked?: boolean
  dualTheme: boolean
  designSystem?: DesignSystemSlug
  /** Premium standalone component — shows a "Premium component" label by the title. */
  premium?: boolean
  // Opt-in for section-scale blocks: instead of live-mounting `children` in the
  // preview box, load the block's own /preview route in an iframe pinned to a
  // desktop viewport and scale it down to fit. See BlockPreviewFrame.
  // Fed from the registry's `staticPreview` field, which kept its name from the
  // screenshot era; the mechanism behind it is live now. Rename the field when
  // the vault's meta.json files are next touched anyway, so the two repos don't
  // have to ship in lockstep for it.
  framedPreview?: boolean
  // Taller live preview box for cards that do not fit the default 480 / 320.
  previewHeight?: number
  previewHeightMobile?: number
  previewHeightTablet?: number
  // The preview box grows down past previewHeight when the live card gets taller.
  previewGrows?: boolean
  // Label-only: names the type above the install section, "Premium block"
  // rather than "Premium component". The chip row by the title states the tier
  // alone, so the category chip beside it carries the type there instead.
  // See ComponentEntry.isBlock.
  isBlock?: boolean
  // Prop tables parsed from the component's @typedef JSDoc at build time. Empty
  // for self-contained (propless) components, in which case the section hides.
  propTables?: PropTable[]
  // Where the install lands and how to import it, for "Copy for agent".
  agentUsage?: Usage | null
  related: ComponentMeta[]
  highlightedCode?: ReactNode
  enforcing?: boolean
  // Account-gated install: when on, a signed-out visitor of a FREE component
  // sees a "create a free account to install" CTA instead of the runnable
  // command. Reading the source (Code tab) stays public either way.
  freeAccountGate?: boolean
  // The `// font:` / `// font-pkg:` / `// npm install` directive lines, always
  // provided so the install UI (deps + font setup) survives even when the full
  // `code` is withheld in enforcing mode.
  codeDirectives?: string
  // Registry items of the icons the code imports (icon-<name>), for the manual steps.
  iconItems?: string[]
  children: ReactNode
  // Per-component copy slots. Render when the slot is filled; components
  // without `about` simply omit that section. Sourced from the registry
  // (which merges them in from app/lib/component-copy.ts).
  about?: string                                    // ~70-110 word paragraph below the install section
  examples?: ReactNode                        // preset states shown under the preview
  useCases?: string[]                               // up to 3 chips shown next to the category in the header
  // Programmatic FAQ built server-side from registry data (page.tsx also
  // emits it as FAQPage JSON-LD); rendered above the related section.
  faq?: { q: string; a: string }[]
  // Collections this component belongs to — cross-links to
  // /components/collection/<slug> pages.
  collections?: { slug: string; title: string }[]
}

const RELATED_PAGE_SIZE = 3
const RELATED_IMG = 'absolute inset-0 h-full w-full object-cover transition-[transform,filter] duration-500 ease-out group-hover:scale-[1.04] group-hover:brightness-110'

export default function ComponentPageView({
  slug,
  propTables = [],
  agentUsage = null,
  name,
  description,
  headingSubtitle,
  tags,
  code,
  prompts,
  promptLocked,
  dualTheme,
  designSystem,
  premium = false,
  framedPreview = false,
  previewHeight,
  previewHeightMobile,
  previewHeightTablet,
  previewGrows = false,
  isBlock = false,
  related,
  highlightedCode,
  enforcing = false,
  freeAccountGate = false,
  codeDirectives,
  iconItems = [],
  children,
  about,
  examples,
  useCases,
  faq,
  collections,
}: ComponentPageViewProps) {
  const systemMeta = designSystem ? getDesignSystemMeta(designSystem) : undefined
  const previewHeights = {
    ...(previewHeight ? { '--pv-h': `${previewHeight}px` } : {}),
    ...(previewHeightMobile ? { '--pv-h-m': `${previewHeightMobile}px` } : {}),
    ...(previewHeightTablet ? { '--pv-h-t': `${previewHeightTablet}px` } : {}),
  } as CSSProperties
  // Plan 0 stub paywall — DEV-ONLY preview tooling. The stub returns a fixed
  // entitlement (see useEntitlement) so premium UI states can be eyeballed in
  // development; in production this branch is always null. Per-install metering
  // is gone, so the only locked state the Code tab can preview is premium
  // content (design systems). Real gating is the `enforcing` path below; the
  // stub never ships.
  const entitlement = useEntitlement()
  const paywallReason: PaywallReason | null =
    process.env.NODE_ENV === 'production' || !premiumEnabled() || enforcing || entitlement.tier === 'premium'
      ? null
      : designSystem
        ? 'premium-only'
        : null
  const [installTier, setInstallTier] = useState<'component' | 'system'>('component')
  // Reset to component tier on mount per slug — switching pages shouldn't carry tier
  // selection across components.
  useEffect(() => { setInstallTier('component') }, [slug])
  const installSlug = installTier === 'system' && systemMeta ? systemMeta.slug : slug
  const router = useRouter()
  const { preferences, user } = useSession()
  // Personalized install: when signed in, the copied command carries the
  // user's API token so the registry can attribute the pull to the account.
  // Signed out = today's plain @aicanvas/<slug> command, unchanged.
  const userToken = useInstallToken()
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview')
  // Enforcing mode (Plan 3): source isn't in the HTML — fetch it on demand from
  // the gated endpoint when the Code tab opens. 200 -> source; 402 -> paywall.
  type CodeState =
    | { status: 'idle' | 'loading' }
    | { status: 'ready'; code: string; highlighted?: string }
    | { status: 'locked'; reason: PaywallReason; limit?: number }
  const [codeState, setCodeState] = useState<CodeState>({ status: 'idle' })
  // Always fetch the PAGE's component source (`slug`), never `installSlug` —
  // the Code tab shows this component regardless of the install-tier toggle,
  // and a system slug would 404 (no entry in the code map) and mis-meter.
  const openCode = useCallback(async () => {
    setCodeState({ status: 'loading' })
    try {
      const res = await fetch(`/api/component-code?slug=${slug}`)
      if (res.status === 402) {
        // The Code tab can now only lock for PREMIUM content — per-install
        // metering is gone, so a 402 here is always "premium-only".
        const { limit } = await res.json().catch(() => ({}))
        setCodeState({ status: 'locked', reason: 'premium-only', limit })
        return
      }
      if (!res.ok) {
        // Unexpected (404/5xx): show the lock rather than a blank pane.
        setCodeState({ status: 'locked', reason: 'premium-only' })
        return
      }
      const { code: fetched, highlighted } = await res.json()
      setCodeState({ status: 'ready', code: fetched ?? '', highlighted })
    } catch {
      setCodeState({ status: 'locked', reason: 'premium-only' })
    }
  }, [slug])
  // Fetch on first Code-tab open, or earlier when the pointer reaches the tab.
  useEffect(() => {
    if (enforcing && activeTab === 'code' && codeState.status === 'idle') void openCode()
  }, [enforcing, activeTab, codeState.status, openCode])
  const prefetchCode = () => {
    if (enforcing && codeState.status === 'idle') void openCode()
  }
  // Reset when switching components — or when the VIEWER changes — so the next
  // open re-fetches. The user id is load-bearing: signing in from the auth
  // modal calls router.refresh(), which merges the new RSC payload but
  // deliberately keeps client state (Next docs: "without losing unaffected
  // client-side React"), so a subscriber who signs in on this page would keep
  // the logged-out 402 lock until they navigated away and back. Sign-out is the
  // same bug in reverse. Safe on mount: `user` starts from the server-provided
  // initialUser, so a normal load never fires a second fetch.
  useEffect(() => { if (enforcing) setCodeState({ status: 'idle' }) }, [enforcing, slug, user?.id])
  // The preview and the site are ONE theme. The preview reads the site theme
  // (already correct during SSR: ThemeProvider is seeded from the cookie, so no
  // frame of the wrong theme), and its toggle writes it back through
  // ThemeProvider.setTheme, so flipping either moves the other, the same as the
  // template pages. This file never touches <html> or the cookie itself; the
  // scope test holds that line.
  //
  // A dark-only component ignores the theme: it has no light rendering to show.
  const { theme: siteTheme, setTheme: setSiteTheme } = useTheme()
  const cardTheme: 'dark' | 'light' = dualTheme ? siteTheme : 'dark'
  // A component can't read the theme during SSR and renders dark first, so a light
  // card stays empty until hydration instead of flashing that dark render.
  const [previewHydrated, setPreviewHydrated] = useState(false)
  useLayoutEffect(() => setPreviewHydrated(true), [])
  const [cliCopied, setCliCopied] = useState(false)
  const [codeCopied, setCodeCopied] = useState(false)
  const [depsCopied, setDepsCopied] = useState(false)
  const [installTab, setInstallTab] = useState<'cli' | 'manual'>('cli')
  const [pkgManager, setPkgManager] = useState<'pnpm' | 'npm' | 'yarn' | 'bun'>('npm')

  // Adopt the user's preferred package manager once preferences load.
  // We only set the initial default — manual clicks aren't overridden.
  useEffect(() => {
    if (preferences.package_manager) setPkgManager(preferences.package_manager)
  }, [preferences.package_manager])
  const { copied: darkCopied, copy: copyDark } = useCopied('<html class="dark">')
  const [fontFramework, setFontFramework] = useState<FontFramework>('html')

  // Directive lines live in the source; when enforcing withholds `code`, the
  // server still passes them via `codeDirectives` so the install UI is intact.
  const directiveSource = code ?? codeDirectives ?? ''

  // Extract font name from code comment (e.g. "// font: Manrope") — Google Fonts
  const fontMatch = directiveSource.match(/^\/\/ font: (.+)$/m)
  const fontName = fontMatch ? fontMatch[1].trim() : null
  const fontGoogleId = fontName ? fontName.replace(/ /g, '+') : null
  const fontImportId = fontName ? fontName.replace(/ /g, '_') : null
  const FONT_SNIPPETS = fontName ? {
    html: `<link href="https://fonts.googleapis.com/css2?family=${fontGoogleId}:wght@400;500;600;700;800&display=swap" rel="stylesheet">`,
    nextjs: `import { ${fontImportId} } from 'next/font/google'\nconst font = ${fontImportId}({ subsets: ['latin'] })`,
  } : null

  // Extract package font from code comment (e.g. "// font-pkg: geist/font/pixel|GeistPixelCircle|--font-geist-pixel-circle")
  const fontPkgMatch = directiveSource.match(/^\/\/ font-pkg: (.+)$/m)
  const fontPkgInfo = fontPkgMatch ? fontPkgMatch[1].trim().split('|') : null
  const fontPkgPath = fontPkgInfo?.[0] ?? null        // e.g. "geist/font/pixel"
  const fontPkgClass = fontPkgInfo?.[1] ?? null       // e.g. "GeistPixelCircle"
  const fontPkgVar = fontPkgInfo?.[2] ?? null         // e.g. "--font-geist-pixel-circle"
  const fontPkgName = fontPkgPath ? fontPkgPath.split('/')[0] : null  // e.g. "geist"
  const FONT_PKG_INSTALL = fontPkgName ? `npm install ${fontPkgName}` : null
  // If CSS var is provided → needs layout.tsx registration; otherwise self-contained in component
  const FONT_PKG_SNIPPET = fontPkgPath && fontPkgClass && fontPkgVar
    ? `import { ${fontPkgClass} } from '${fontPkgPath}'\n\nconst font = ${fontPkgClass}({ variable: '${fontPkgVar}' })\n\n// Add font.variable to your <html> className`
    : null
  const fontPkgSelfContained = fontPkgName && !fontPkgVar // font used via .className, no layout setup needed
  const { copied: fontCopied, copy: copyFont, reset: resetFontCopied } = useCopied(
    FONT_SNIPPETS?.[fontFramework] ?? '',
  )
  const { copied: fontPkgInstallCopied, copy: copyFontPkgInstall } = useCopied(
    FONT_PKG_INSTALL ?? '',
  )
  const { copied: fontPkgSnippetCopied, copy: copyFontPkgSnippet } = useCopied(
    FONT_PKG_SNIPPET ?? '',
  )
  const selectFontFramework = (framework: FontFramework) => {
    setFontFramework(framework)
    resetFontCopied()
  }
  const [fullscreen, setFullscreen] = useState(false)
  const fullscreenPanelRef = useRef<HTMLDivElement>(null)
  const fullscreenCloseRef = useRef<HTMLButtonElement>(null)

  // Extract npm install command from code comment (e.g. "// npm install framer-motion")
  // Extract package names from the "// npm install ..." comment
  const depsMatch = directiveSource.match(/^\/\/ npm install (.+)$/m)
  const depsPackages = depsMatch ? depsMatch[1] : null

  const PKG_COMMANDS: Record<typeof pkgManager, string> = {
    pnpm: `pnpm add ${depsPackages}`,
    npm: `npm install ${depsPackages}`,
    yarn: `yarn add ${depsPackages}`,
    bun: `bun add ${depsPackages}`,
  }
  const depsCommand = depsPackages ? PKG_COMMANDS[pkgManager] : null

  const PKG_RUNNERS: Record<typeof pkgManager, string> = { pnpm: 'pnpm dlx', npm: 'npx', yarn: 'yarn dlx', bun: 'bunx' }
  const iconsCommand = iconItems.length
    ? `${PKG_RUNNERS[pkgManager]} shadcn@latest add ${iconItems
        .map((item) => (userToken ? `"https://aicanvas.me/r/${item}.json?token=${userToken}"` : `@aicanvas/${item}`))
        .join(' ')}`
    : null
  const iconsCommandShown = iconsCommand && userToken ? iconsCommand.replaceAll(userToken, 'aic_••••••••') : iconsCommand
  const [iconsCopied, setIconsCopied] = useState(false)

  async function copyIcons() {
    if (!iconsCommand) return
    // Line icons install with no account; a paid icon style still asks for one first.
    if (freeAccountGate && !user && iconItems.some((item) => PAID_ICON_STYLE.test(item))) { promptFreeAccount(); return }
    if (!(await copyText(iconsCommand))) return
    setIconsCopied(true)
    setTimeout(() => setIconsCopied(false), 2000)
  }

  async function copyDeps() {
    if (!depsCommand) return
    if (!(await copyText(depsCommand))) return
    setDepsCopied(true)
    setTimeout(() => setDepsCopied(false), 2000)
  }

  // Refresh button — incrementing this key remounts the preview wrapper,
  // which restarts any animations / effects / canvas inits inside the
  // children component.
  const [previewKey, setPreviewKey] = useState(0)

  // Remix panel — ONE general prompt per component. The Claude Code lane is
  // the comprehensive one and doubles as the platform-agnostic prompt; other
  // lanes are legacy data we no longer surface. The panel content is always
  // mounted (slid off-screen when closed) so the prompt text ships in the
  // server-rendered HTML for SEO.
  const [remixOpen, setRemixOpen] = useState(false)
  const mainCardRef = useRef<HTMLDivElement>(null)
  const remixPrompt =
    prompts['Claude Code'] ?? Object.values(prompts).find((p): p is string => !!p)
  // Without a prompt the paywall promises only the source (Paywall's default names both).
  const paywallSubtitle = remixPrompt ? undefined : 'The full source ships with Premium.'

  // Related pagination — sliding window of RELATED_PAGE_SIZE cards advancing
  // ONE card at a time. The exiting card stays in place but drops behind the
  // others (zIndex -1) and fades out, so the next card visually slides ON TOP
  // of it as the layout animation runs. `relatedDir` tracks which arrow was
  // last pressed so the entering card slides in from the correct edge.
  const [relatedStart, setRelatedStart] = useState(0)
  const [relatedDir, setRelatedDir] = useState<1 | -1>(1)
  const visibleRelated = related.slice(
    relatedStart,
    relatedStart + RELATED_PAGE_SIZE,
  )
  const canPaginate = related.length > RELATED_PAGE_SIZE
  const canGoPrev = relatedStart > 0
  const canGoNext = relatedStart < related.length - RELATED_PAGE_SIZE

  function pageRelated(dir: 1 | -1) {
    setRelatedDir(dir)
    setRelatedStart((s) =>
      dir === 1
        ? Math.min(related.length - RELATED_PAGE_SIZE, s + 1)
        : Math.max(0, s - 1),
    )
  }

  // Full screen: Escape closes it, Tab stays inside, and focus returns to the opener.
  useEffect(() => {
    if (!fullscreen) return
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const frame = requestAnimationFrame(() => fullscreenCloseRef.current?.focus())
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setFullscreen(false)
      const panel = fullscreenPanelRef.current
      if (e.key !== 'Tab' || !panel) return
      const items = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.getClientRects().length > 0)
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      const at = document.activeElement
      if (!panel.contains(at) || (e.shiftKey && at === first) || (!e.shiftKey && at === last)) {
        e.preventDefault()
        ;(e.shiftKey ? last : first).focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKey)
      opener?.focus({ preventScroll: true })
    }
  }, [fullscreen])

  function refreshPreview() {
    setPreviewKey((k) => k + 1)
  }

  const themeControl = (
    <div className="group/toggle relative" style={{ cursor: !dualTheme ? 'not-allowed' : undefined, display: activeTab === 'code' ? 'none' : undefined }}>
      <Button
        variant="outline"
        size="md"
        iconOnly
        disabled={!dualTheme}
        aria-label={
          !dualTheme
            ? 'Dark mode only'
            : cardTheme === 'dark'
              ? 'Switch to light theme'
              : 'Switch to dark theme'
        }
        onClick={() => {
          if (!dualTheme) return
          setSiteTheme(cardTheme === 'dark' ? 'light' : 'dark')
        }}
        className="overflow-hidden"
      >
        <AnimatePresence mode="wait" initial={false}>
          {/* Shows where a click goes (moon in light, sun in dark),
              the same rule as the site toggle in ThemeToggle.tsx, so
              the two controls that now do one thing agree. A dark-only
              component's toggle goes nowhere, so it keeps the moon
              that says what the preview is. */}
          {!dualTheme || cardTheme !== 'dark' ? (
            <motion.span
              key="moon"
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <Moon size={16} />
            </motion.span>
          ) : (
            <motion.span
              key="sun"
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <Sun size={16} />
            </motion.span>
          )}
        </AnimatePresence>
      </Button>
      <div className="pointer-events-none absolute top-full right-0 z-10 mt-1.5 hidden whitespace-nowrap rounded-inset border border-sand-300 bg-sand-100 px-2.5 py-1.5 text-xs text-sand-700 dark:border-sand-700 dark:bg-sand-800 dark:text-sand-300 group-hover/toggle:block">
        {dualTheme
          ? cardTheme === 'dark' ? 'Switch to light' : 'Switch to dark'
          : 'Dark mode only'}
      </div>
    </div>
  )

  // Signed-in users get a tokenized direct-URL install; anonymous users get
  // the plain registry-namespace command. One reference, reused everywhere the
  // install command is built or shown.
  const installReference = userToken
    ? `"https://aicanvas.me/r/${installSlug}.json?token=${userToken}"`
    : `@aicanvas/${installSlug}`
  const cliCommand = `npx shadcn@latest add ${installReference}`
  // The displayed form is built further down, once the install gates it has to
  // answer to are in scope.

  async function copyCode() {
    // When enforcing, source only exists after the gated fetch resolves.
    const source = enforcing
      ? (codeState.status === 'ready' ? codeState.code : null)
      : code
    if (source == null) return
    if (!(await copyText(source))) return
    setCodeCopied(true)
    setTimeout(() => setCodeCopied(false), 2000)
  }

  const { open: openAuthModal } = useAuthModal()

  // Account-gated install: a free component, signed out, with the gate active
  // needs a free account before the one-command install works. We use `user`
  // from useSession (immediate) rather than userToken (async, would flash the
  // CTA on first paint). Premium content keeps its own (unchanged) gating.
  const needsFreeAccount = !!freeAccountGate && !user && !premium

  // Premium component + confirmed non-premium visitor: the install copy
  // actions open the paywall modal instead of copying. UX only — the real
  // gate is server-side at /r. 'unknown' (entitlement still loading) does NOT
  // gate so a premium subscriber is never blocked by a fast click.
  const premiumStatus = usePremiumStatus()
  const needsPremium = premium && premiumStatus === 'not-premium'
  const { open: openPaywallModal } = usePaywallModal()

  // Displayed form of the install reference. Masks the token so it never
  // appears on screen or in screenshots; the copy actions still write the REAL
  // command to the clipboard, so a permitted install works when pasted.
  //
  // It also masks the SLUG for anyone this command would not actually serve.
  // /r never refuses: signed out, or premium content without a subscription,
  // it answers 200 with a placeholder file titled "(free account required)" or
  // "(Premium, locked)". A visitor who reads the command off the screen and
  // types it themselves therefore gets a SUCCESSFUL install of a stub, sitting
  // in their project with no error to explain it. Dots are the honest thing to
  // show: there is a real command here and it is not yours yet. Nothing is
  // secret — the slug is in the address bar — so this is an affordance, not a
  // gate. The gate is server-side at /r, and llms.txt still publishes the real
  // command for agents, along with what the placeholder response means.
  //
  // Deliberately stricter than `needsPremium`, which stays open while
  // entitlement loads so a subscriber's click is never swallowed. That is right
  // for an action and wrong for text on screen: it would print the real command
  // and mask it a moment later, flashing an install that may not work. Dots
  // first, revealed once the viewer is known to be entitled.
  //
  // PREMIUM ONLY. The account gate on free components hits the same placeholder
  // response, but masking there costs more than it saves: the command is the
  // page's most searched string and a crawler is always signed out, so every
  // free component page would lose it from its indexed HTML, and a first-time
  // visitor would meet dots on MIT content. Free says so in words instead, just
  // below, which warns the hand-typer without hiding anything.
  const installMasked = premium && premiumStatus !== 'premium'
  const installReferenceMasked = installMasked
    ? `@aicanvas/${'•'.repeat(12)}`
    : userToken
    ? `"https://aicanvas.me/r/${installSlug}.json?token=aic_••••••••"`
    : `@aicanvas/${installSlug}`

  // Open the Lab-style gate modal (two-button pitch, then sign-in / sign-up),
  // returning the visitor here after they create their free account. The install
  // UI stays fully visible; only the COPY actions route here when signed out.
  function promptFreeAccount() {
    // Anonymous count — the beacon's path property names the component.
    track('Install Gate Shown', {})
    openAuthModal({
      mode: 'gate',
      next: '/components/' + slug,
      title: 'Grab this free component.',
      subtitle: 'Sign in or create a free account to install with one command. Free and unlimited.',
    })
  }

  // "Copy for agent" and its menu. The install pieces keep the page's gates:
  // paywall for Premium without a subscription, sign-in for a gated free install.
  const agentCommand = `npx shadcn@latest add ${userToken ? `"https://aicanvas.me/r/${slug}.json?token=${userToken}"` : `@aicanvas/${slug}`}`
  const gated = () => {
    if (needsPremium) { openPaywallModal({ reason: 'premium-only' }); return true }
    if (needsFreeAccount) { promptFreeAccount(); return true }
    return false
  }
  async function copyForAgent() {
    if (gated()) return false
    // The tokenless build is what lands if the token fetch comes back empty.
    const agentText = (command: string, withToken: boolean) => componentAgentText({
      name,
      isPremium: !!premium,
      isBlock: !!isBlock,
      usage: agentUsage,
      command,
      withToken,
      hasProps: propTables.some((t) => t.props.length > 0),
      mdUrl: `https://aicanvas.me/components/${slug}.md`,
    })
    const ok = await copyText(agentText(agentCommand, !!userToken), agentText(`npx shadcn@latest add @aicanvas/${slug}`, false))
    track('Agent Copy', { component: slug, ok })
    return ok
  }
  const agentItems = [
    { label: 'Copy install command', icon: SquareTerminal, run: async () => !gated() && copyText(agentCommand) },
    ...(agentUsage ? [{ label: 'Copy import line', icon: Code, run: () => copyText(agentUsage.importLine) }] : []),
    ...(remixPrompt ? [{ label: 'Remix with AI', icon: Sparkle, run: async () => {
      track('Remix Open', { component: slug })
      setRemixOpen(true)
      return false
    } }] : []),
  ]

  async function copyCli() {
    // Premium gate: non-premium visitors get the upgrade modal, not a copy.
    if (needsPremium) {
      openPaywallModal({ reason: 'premium-only' })
      return
    }
    // Soft gate: signed-out + gated → open the auth modal instead of copying.
    if (needsFreeAccount) {
      promptFreeAccount()
      return
    }
    trackInstall(installSlug, designSystem ?? null, pkgManager)
    // The event is sent either way, so the total still counts everyone who
    // asked for the command; `ok` separates the ones who actually got it.
    const ok = await copyText(cliCommand)
    track('CLI Copy', { component: slug, ok })
    if (!ok) return
    setCliCopied(true)
    setTimeout(() => setCliCopied(false), 4000)
  }

  return (
    <>
      {/* Top stripe — sticky (desktop only; mobile uses MobileNav) */}
      <main className="bg-sand-50 dark:bg-sand-950">
        <PageFrame className={`relative ${PAGE_TOP} ${PAGE_BOTTOM}`}>

          {/* Mobile back button */}
          <button
            onClick={() => router.back()}
            className="mb-4 flex items-center gap-2 text-sm font-semibold text-sand-700 transition-colors hover:text-sand-900 dark:text-sand-400 dark:hover:text-sand-200 md:hidden"
          >
            <ArrowLeft size={15} />
            Back
          </button>

          {/* Header */}
          <div className="mb-8">
            {/* Page heading. Subtitle is an answer-block for GEO: the first
                200 tokens on each page carry a definitional answer. Falls
                back to the plain description when there is no subtitle. */}
            <PageCrumbs />
            <CopyPage markdownHref={`/components/${slug}.md`} />
            {/* The tier sits on the title's line so a paid page says so at first
                glance; outside the h1, so the heading stays the name alone. */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <PageTitle gap="none" rank="section">{name}</PageTitle>
              {designSystem && <PremiumBadge className="!gap-1.5 !px-3 !py-1 !text-sm" />}
              {premium && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-premium/10 px-3 py-1 text-sm font-semibold text-premium ring-1 ring-inset ring-premium/30">
                  <Bolt size={14} />
                  Premium
                </span>
              )}
              {!premium && !designSystem && <FreeBadge />}
            </div>
            {headingSubtitle ? (
              <PageLead>{headingSubtitle}</PageLead>
            ) : (
              <PageLead>{description}</PageLead>
            )}
            {(() => {
              // Header chip row: category chip + up to 3 use-case chips.
              // Use cases (e.g. "Hero section", "Portfolio") capture the
              // intent queries users actually type. Stack tags live in the
              // "Built with" row further down the page, next to About.
              // Every component keeps its category chip, premium blocks included.
              // They used to lose it, because the pill beside it read "Premium
              // block" and the Blocks chip repeated the noun. Dropping the chip
              // was the wrong half to cut: it left premium blocks as the only
              // things on the site with no category at all, while the noun they
              // were losing it to is repeated again above the install section.
              // The TIER now sits on the title's line above, and the type noun
              // lives further down.
              const categoryTags = tags.filter((t) => t.accent)
              const useCaseChips = (useCases ?? []).slice(0, 3)
              return (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <TagIcon size={14} className="shrink-0 text-sand-600 dark:text-sand-500" />
                  {categoryTags.map((tag) => (
                    <span
                      key={tag.label}
                      className={
                        premium
                          ? 'rounded-full border border-sand-300 bg-sand-200 px-2.5 py-0.5 text-xs font-semibold text-sand-600 dark:border-sand-700 dark:bg-sand-800 dark:text-sand-400'
                          : 'rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent dark:border-accent/25'
                      }
                    >
                      {tag.label}
                    </span>
                  ))}
                  {useCaseChips.map((label) => (
                    <span key={label} className="rounded-full border border-sand-200 bg-sand-50 px-2.5 py-0.5 text-xs font-semibold text-sand-600 dark:border-sand-700 dark:bg-sand-800 dark:text-sand-400">
                      {label}
                    </span>
                  ))}
                </div>
              )
            })()}
            {systemMeta && (
              <Link
                href={`/design-systems/${systemMeta.slug}`}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-sand-600 transition-colors hover:text-sand-900 dark:text-sand-400 dark:hover:text-sand-100"
              >
                Part of {systemMeta.name} design system
                <ArrowRight size={12} />
              </Link>
            )}
          </div>

          {/* Main card */}
          <div ref={mainCardRef} className="@container overflow-hidden rounded-section border border-sand-200 bg-sand-100 shadow-sm dark:border-sand-800 dark:bg-sand-900 dark:shadow-none">

            {/* Tab bar — tabs left, card theme toggle right */}
            <div className="flex items-center justify-between px-3 py-3 sm:px-5 sm:py-4">

              {/* Preview / Code tabs */}
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition-colors sm:px-3.5 ${
                    activeTab === 'preview'
                      ? 'bg-sand-200 text-sand-900 dark:bg-sand-800 dark:text-sand-50'
                      : 'text-sand-400 hover:text-sand-900 dark:text-sand-500 dark:hover:text-sand-300'
                  }`}
                >
                  <Eye size={15} className="hidden min-[360px]:block" />
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('code')}
                  // Start the source fetch on the way to the click, so most of
                  // it is done by the time the tab opens.
                  onPointerEnter={prefetchCode}
                  onFocus={prefetchCode}
                  className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition-colors sm:px-3.5 ${
                    activeTab === 'code'
                      ? 'bg-sand-200 text-sand-900 dark:bg-sand-800 dark:text-sand-50'
                      : 'text-sand-400 hover:text-sand-900 dark:text-sand-500 dark:hover:text-sand-300'
                  }`}
                >
                  <Code size={15} className="hidden min-[360px]:block" />
                  Code
                </button>
              </div>

              {/* Right-side controls */}
              <div className="flex items-center gap-1.5 sm:gap-2">

                {themeControl}

                {/* Refresh — preview only */}
                {activeTab === 'preview' && (
                  <div className="group/refresh relative">
                    <Button
                      variant="outline"
                      size="md"
                      iconOnly
                      onClick={refreshPreview}
                      aria-label="Restart animation"
                    >
                      <RotateCw size={16} />
                    </Button>
                    <div className="pointer-events-none absolute top-full right-0 z-10 mt-1.5 hidden whitespace-nowrap rounded-inset border border-sand-300 bg-sand-100 px-2.5 py-1.5 text-xs text-sand-700 dark:border-sand-700 dark:bg-sand-800 dark:text-sand-300 group-hover/refresh:block">
                      Refresh
                    </div>
                  </div>
                )}

                {/* Fullscreen — preview only */}
                {activeTab === 'preview' && (
                  <div className="group/fullscreen relative">
                    {/* The one filled button in the bar, the same as on the
                        Andromeda pages: full screen is the view people most
                        need to find. */}
                    <Button
                      variant="primary"
                      size="md"
                      iconOnly
                      aria-label="Full screen"
                      onClick={() => {
                        track('Fullscreen Open', { component: slug })
                        setFullscreen(true)
                      }}
                    >
                      <Fullscreen size={16} />
                    </Button>
                    <div className="pointer-events-none absolute top-full right-0 z-10 mt-1.5 hidden whitespace-nowrap rounded-inset border border-sand-300 bg-sand-100 px-2.5 py-1.5 text-xs text-sand-700 dark:border-sand-700 dark:bg-sand-800 dark:text-sand-300 group-hover/fullscreen:block">
                      Full screen
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* Content area — background controlled by cardTheme, isolated from global theme.
                It is its own inset card between the two bars: 8px from the
                shell, so its 16px corners run parallel to the shell's 24. */}
            <div
              data-card-theme={cardTheme}
              // overflow-hidden boxes are still programmatically scrollable, so
              // tabbing into a live block that is deliberately cropped makes the
              // browser scroll the offscreen control into view and leaves the
              // composition permanently shifted. Snap it back.
              onScroll={(e) => {
                e.currentTarget.scrollLeft = 0
                e.currentTarget.scrollTop = 0
              }}
              className={`relative isolate mx-2 overflow-hidden rounded-card border ${
                previewGrows
                  ? 'grid min-h-[var(--pv-h-m,320px)] sm:min-h-[var(--pv-h-t,var(--pv-h,480px))] @min-[680px]:min-h-[var(--pv-h,480px)]'
                  : 'h-[var(--pv-h-m,320px)] sm:h-[var(--pv-h-t,var(--pv-h,480px))] @min-[680px]:h-[var(--pv-h,480px)]'
              } ${
                cardTheme === 'dark' ? 'dark border-sand-800 bg-sand-950' : 'border-sand-200 bg-sand-100'
              }`}
              style={previewHeights}
            >
              {/* Both tabs stay mounted so the syntax-highlighted code is in the
                  server-rendered HTML — Google indexes it even while the Preview
                  tab is active. Visibility toggled via opacity; the active pane
                  is stacked on top so it alone takes the pointer. Not
                  pointer-events: it inherits, so flipping it restyled every
                  node of the highlighted source on each switch (~150ms). */}
              <motion.div
                initial={false}
                animate={{ opacity: activeTab === 'preview' ? 1 : 0 }}
                transition={{ duration: 0.18 }}
                className={`group/preview flex items-center justify-center ${previewGrows ? 'relative min-w-0' : 'absolute inset-0'} ${
                  cardTheme === 'light' && !previewHydrated ? 'invisible' : ''
                }`}
                style={{ zIndex: activeTab === 'preview' ? 1 : 0 }}
                aria-hidden={activeTab !== 'preview'}
              >
                {/* Keyed wrapper so the refresh button can force a remount.
                    Skipped while fullscreen is open so the preview component
                    only mounts ONCE — otherwise it runs in parallel with the
                    fullscreen instance and tanks framerate (especially for
                    canvas / three.js / heavy framer-motion components). */}
                {!fullscreen && (
                  framedPreview ? (
                    <>
                      <BlockPreviewFrame
                        slug={slug}
                        name={name}
                        theme={cardTheme}
                        reloadKey={previewKey}
                      />
                      {/* The frame shows the whole block, but at a fraction of
                          its real size, so the way through to full size has to
                          stay on the box.

                          A pointer device keeps the block itself live: the
                          layer takes no pointer events, only the pill does, and
                          the pill waits for hover. Touch has neither hover nor
                          a live block underneath, so the pill is always up and
                          the whole box is the target. */}
                      <button
                        type="button"
                        onClick={() => {
                          track('Fullscreen Open', { component: slug })
                          setFullscreen(true)
                        }}
                        className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center opacity-0 transition-opacity duration-150 focus-visible:opacity-100 group-hover/preview:opacity-100 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100"
                      >
                        <span className="pointer-events-auto flex items-center gap-2 rounded-control border border-sand-100/0 bg-sand-950/90 px-3 py-2 text-xs font-semibold text-sand-100 shadow-lg transition-colors duration-150 hover:bg-sand-900">
                          <Fullscreen size={14} />
                          <span className="[@media(hover:none)]:hidden">Click for full view</span>
                          <span className="[@media(hover:hover)]:hidden">Tap for full view</span>
                        </span>
                      </button>
                    </>
                  ) : (
                    // Without the marker a full-viewport component overflows this box and is cut off.
                    <div key={previewKey} data-preview-fullscreen className="contents">
                      {children}
                    </div>
                  )
                )}
              </motion.div>
              <motion.div
                initial={false}
                animate={{ opacity: activeTab === 'code' ? 1 : 0 }}
                transition={{ duration: 0.18 }}
                className="absolute inset-0 overflow-y-auto overflow-x-hidden bg-sand-50 p-5 [--paywall-surface:var(--color-sand-50)] [scrollbar-color:#C4BFB7_transparent] dark:bg-sand-950 dark:[--paywall-surface:var(--color-sand-950)] dark:[scrollbar-color:#4A453F_transparent]"
                style={{
                  scrollbarWidth: 'thin',
                  zIndex: activeTab === 'code' ? 1 : 0,
                }}
                aria-hidden={activeTab !== 'code'}
              >
                {enforcing ? (
                  // Real gating (Plan 3): source fetched on demand from the
                  // gated endpoint. 402 -> paywall; otherwise plain source.
                  codeState.status === 'locked' ? (
                    <Paywall name={name} appearance="themed" subtitle={paywallSubtitle} />
                  ) : codeState.status === 'ready' ? (
                    codeState.highlighted ? (
                      <HighlightedCodeView html={codeState.highlighted} />
                    ) : (
                      <pre className="whitespace-pre-wrap break-words font-mono text-sm leading-relaxed text-sand-800 dark:text-sand-200">
                        {codeState.code}
                      </pre>
                    )
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-sand-600 dark:text-sand-500">
                      Loading source…
                    </div>
                  )
                ) : (
                  // Not enforcing: source is server-rendered (SEO preserved).
                  // Plan 0's stub paywall previews states in dev when the
                  // premium flag is on; otherwise it is always null.
                  paywallReason ? <Paywall name={name} appearance="themed" subtitle={paywallSubtitle} /> : highlightedCode
                )}
              </motion.div>
            </div>

            {/* Action bar */}
            <div className="flex items-center justify-end gap-2 px-3 py-3 sm:px-5 sm:py-4">

              {/* Save — signed out, opens the same soft-gate modal as Copy Command. */}
              <SaveButton slug={slug} system={designSystem ?? null} />

              {/* Copy for agent — secondary action; its menu (opens up) holds the
                  install command, the import line and Remix with AI. */}
              <AgentCopyButton onCopy={copyForAgent} items={agentItems} />

              {/* Copy Command — primary install action; copies the npx shadcn
                  command. The button and command stay visible at all times;
                  when the install is account-gated and the visitor is signed
                  out, copyCli() opens the auth modal instead of copying. */}
              <Button variant="primary" size="sm" className="whitespace-nowrap" onClick={copyCli}>
                {cliCopied
                  ? <Check size={15} className="max-[379px]:hidden" />
                  : <Terminal size={15} className="max-[379px]:hidden" />}
                {cliCopied ? 'Copied!' : 'Copy Command'}
              </Button>

            </div>
          </div>

          {/* ── Installation ─────────────────────────────────────────────── */}
          {examples && (
            <section className="mt-12">
              <h2 className="text-xl font-bold tracking-tight text-sand-900 dark:text-sand-50">Examples</h2>
              <div className="mt-4 grid gap-8">{examples}</div>
            </section>
          )}

          {(() => {
            // Dynamic step numbers for Manual tab — deps step is optional
            const hasSetupStep = !!(depsCommand || iconsCommand)
            const manualStep = {
              code: hasSetupStep ? 2 : 1,
              dark: hasSetupStep ? 3 : 2,
              font: hasSetupStep ? 4 : 3,
            }
            return (
            <section className="mt-12">
              <h2 className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-sand-900 dark:text-sand-50">
                Add to your project
                {premium && (
                  // Same Aceternity-style pill as the card overview: filled
                  // bolt at rest, slides open to the label on hover — a
                  // reminder that the install below is premium-gated.
                  <span className="group/premium flex items-center rounded-full bg-sand-950/85 p-1.5 text-sand-50 ring-1 ring-sand-50/30 backdrop-blur-sm">
                    <BoltSolid size={14} className="shrink-0 text-cyan-400" />
                    <span className="grid grid-cols-[0fr] transition-[grid-template-columns] duration-300 ease-out group-hover/premium:grid-cols-[1fr]">
                      <span className="overflow-hidden">
                        <span className="block whitespace-nowrap pl-1.5 pr-0.5 text-[11px] font-semibold leading-3.5">
                          {isBlock ? 'Premium block' : 'Premium component'}
                        </span>
                      </span>
                    </span>
                  </span>
                )}
              </h2>
              <p className="mb-4 mt-1 text-sm text-sand-600 dark:text-sand-400">
                One command adds this component to your project.
              </p>

              {/* CLI / Manual tabs */}
              <div className="overflow-hidden rounded-section border border-sand-200 dark:border-sand-800">
                <div className="flex border-b border-sand-200 bg-sand-100 dark:border-sand-800 dark:bg-sand-900">
                  <button
                    onClick={() => {
                      if (installTab !== 'cli') track('Install Tab Switch', { component: slug, tab: 'cli' })
                      setInstallTab('cli')
                    }}
                    className={`relative px-4 py-2.5 text-sm font-semibold transition-colors ${
                      installTab === 'cli'
                        ? 'text-sand-900 dark:text-sand-50'
                        : 'text-sand-600 hover:text-sand-900 dark:text-sand-500 dark:hover:text-sand-300'
                    }`}
                  >
                    CLI
                    {installTab === 'cli' && (
                      <span className="absolute inset-x-0 -bottom-px h-px bg-sand-900 dark:bg-sand-50" />
                    )}
                  </button>
                  <button
                    onClick={() => {
                      if (installTab !== 'manual') track('Install Tab Switch', { component: slug, tab: 'manual' })
                      setInstallTab('manual')
                    }}
                    className={`relative px-4 py-2.5 text-sm font-semibold transition-colors ${
                      installTab === 'manual'
                        ? 'text-sand-900 dark:text-sand-50'
                        : 'text-sand-600 hover:text-sand-900 dark:text-sand-500 dark:hover:text-sand-300'
                    }`}
                  >
                    Manual
                    {installTab === 'manual' && (
                      <span className="absolute inset-x-0 -bottom-px h-px bg-sand-900 dark:bg-sand-50" />
                    )}
                  </button>
                </div>

                <div className="bg-sand-100 px-4 py-5 sm:px-5 sm:py-6 dark:bg-sand-900">
                  {installTab === 'cli' ? (
                    <div className="space-y-6">
                      {/* Step 1 — shadcn add. The command + package-manager row
                          stay visible at all times. When the install is
                          account-gated and the visitor is signed out, the copy
                          button opens the auth modal instead of copying. */}
                      <Step number={1}>
                          <p className="mb-2.5 text-sm text-sand-600 dark:text-sand-400">
                            Run the following command. New project? Run <code className="rounded-tag bg-sand-50 px-1 py-0.5 font-mono text-xs text-sand-800 dark:bg-sand-800 dark:text-sand-200">npx shadcn@latest init</code> first to set up Tailwind and path aliases.
                          </p>
                          <div className="overflow-hidden rounded-inset bg-sand-200 dark:bg-sand-950">
                            {/* Package manager switcher */}
                            <div className="flex items-center gap-0.5 border-b border-sand-300 px-2 py-2 sm:gap-1 sm:px-4 dark:border-sand-800">
                              {(['pnpm', 'npm', 'yarn', 'bun'] as const).map((pm) => (
                                <button
                                  key={pm}
                                  onClick={() => { setPkgManager(pm); setDepsCopied(false) }}
                                  className={`rounded-full px-1.5 py-1 text-xs min-[360px]:px-2 sm:px-2.5 font-medium transition-colors ${
                                    pkgManager === pm
                                      ? 'bg-sand-300 dark:bg-sand-800 text-sand-900 dark:text-sand-100'
                                      : 'text-sand-600 dark:text-sand-500 hover:text-sand-700 dark:hover:text-sand-300'
                                  }`}
                                >
                                  {pm}
                                </button>
                              ))}
                              <button
                                onClick={() => {
                                  // Premium gate: non-premium visitors get the
                                  // upgrade modal, not a copy.
                                  if (needsPremium) { openPaywallModal({ reason: 'premium-only' }); return }
                                  // Soft gate: signed-out + gated → open the auth
                                  // modal instead of copying.
                                  if (needsFreeAccount) { promptFreeAccount(); return }
                                  const cmd = pkgManager === 'npm'
                                    ? `npx shadcn@latest add ${installReference}`
                                    : pkgManager === 'pnpm'
                                    ? `pnpm dlx shadcn@latest add ${installReference}`
                                    : pkgManager === 'yarn'
                                    ? `yarn dlx shadcn@latest add ${installReference}`
                                    : `bunx shadcn@latest add ${installReference}`
                                  void copyText(cmd)
                                  trackInstall(installSlug, designSystem ?? null, pkgManager)
                                  setDepsCopied(true)
                                  setTimeout(() => setDepsCopied(false), 2000)
                                }}
                                aria-label="Copy install command"
                                className="ml-auto shrink-0 rounded-control p-1.5 text-sand-600 dark:text-sand-500 transition-all hover:text-sand-800 dark:hover:text-sand-200 active:scale-90"
                              >
                                {depsCopied
                                  ? <Check size={14} className="text-success" />
                                  : <Copy size={14} />}
                              </button>
                            </div>

                            {/* Tier toggle — only for components belonging to a design system */}
                            {systemMeta && (
                              <div className="flex items-center gap-1 border-b border-sand-300 dark:border-sand-800 px-4 py-2">
                                <button
                                  onClick={() => setInstallTier('component')}
                                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                                    installTier === 'component'
                                      ? 'bg-sand-300 dark:bg-sand-800 text-sand-900 dark:text-sand-100'
                                      : 'text-sand-600 dark:text-sand-500 hover:text-sand-700 dark:hover:text-sand-300'
                                  }`}
                                >
                                  Just this component
                                </button>
                                <button
                                  onClick={() => {
                                    setInstallTier('system')
                                    track('System Install Tier Click', { component: slug, system: systemMeta.slug })
                                  }}
                                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                                    installTier === 'system'
                                      ? 'bg-sand-300 dark:bg-sand-800 text-sand-900 dark:text-sand-100'
                                      : 'text-sand-600 dark:text-sand-500 hover:text-sand-700 dark:hover:text-sand-300'
                                  }`}
                                >
                                  Whole {systemMeta.name}
                                </button>
                              </div>
                            )}

                            {/* Command */}
                            <div className="px-4 py-3.5">
                              <code className="font-mono text-sm text-sand-700 wrap-anywhere sm:break-all dark:text-sand-300">
                                {pkgManager === 'pnpm'
                                  ? `pnpm dlx shadcn@latest add ${installReferenceMasked}`
                                  : pkgManager === 'bun'
                                  ? `bunx shadcn@latest add ${installReferenceMasked}`
                                  : pkgManager === 'yarn'
                                  ? `yarn dlx shadcn@latest add ${installReferenceMasked}`
                                  : `npx shadcn@latest add ${installReferenceMasked}`}
                              </code>
                              {/* The command stays readable for free content,
                                  so the warning has to be in words: run it
                                  signed out and it succeeds, writing a
                                  placeholder rather than the component. */}
                              {needsFreeAccount && (
                                <p className="mt-2 text-xs text-sand-600 dark:text-sand-500">
                                  Free account required. Signed out, this
                                  installs a placeholder file instead of the
                                  component.
                                </p>
                              )}
                            </div>
                          </div>
                      </Step>

                      <DarkModeStep
                        number={2}
                        isLast={!FONT_SNIPPETS && !FONT_PKG_SNIPPET && !fontPkgSelfContained}
                        copied={darkCopied}
                        onCopy={copyDark}
                      />

                      {FONT_SNIPPETS && (
                        <FontStep
                          number={3}
                          isLast={!FONT_PKG_SNIPPET && !fontPkgSelfContained}
                          fontName={fontName}
                          snippets={FONT_SNIPPETS}
                          framework={fontFramework}
                          onSelectFramework={selectFontFramework}
                          copied={fontCopied}
                          onCopy={copyFont}
                        />
                      )}

                      {(FONT_PKG_SNIPPET || fontPkgSelfContained) && (
                        <PackageFontStep
                          number={3}
                          action={fontPkgSelfContained ? ' Install the package:' : ' Install and register it:'}
                          fontClass={fontPkgClass}
                          packageName={fontPkgName}
                          install={FONT_PKG_INSTALL}
                          snippet={FONT_PKG_SNIPPET}
                          installCopied={fontPkgInstallCopied}
                          onCopyInstall={copyFontPkgInstall}
                          snippetCopied={fontPkgSnippetCopied}
                          onCopySnippet={copyFontPkgSnippet}
                        />
                      )}
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Step 1 — Install deps and icons (only when the component has either) */}
                      {hasSetupStep && (
                      <Step number={1}>
                          {depsCommand && (
                          <>
                          <p className="mb-2.5 text-sm text-sand-600 dark:text-sand-400">
                            Install the following dependencies:
                          </p>
                          <div className="flex items-center justify-between rounded-inset bg-sand-200 dark:bg-sand-950 px-4 py-3">
                            <code className="font-mono text-sm text-sand-700 dark:text-sand-300">
                              {depsCommand}
                            </code>
                            <button
                              onClick={copyDeps}
                              aria-label="Copy install command"
                              className="shrink-0 rounded-control p-1.5 text-sand-600 dark:text-sand-500 transition-all hover:text-sand-800 dark:hover:text-sand-200 active:scale-90"
                            >
                              {depsCopied
                                ? <Check size={14} className="text-success" />
                                : <Copy size={14} />}
                            </button>
                          </div>
                          </>
                          )}
                          {iconsCommand && (
                          <>
                          <p className={`mb-2.5 text-sm text-sand-600 dark:text-sand-400 ${depsCommand ? 'mt-4' : ''}`}>
                            Add the icons it uses:
                          </p>
                          <div className="flex items-center justify-between gap-3 rounded-inset bg-sand-200 dark:bg-sand-950 px-4 py-3">
                            <code className="min-w-0 break-all font-mono text-sm text-sand-700 dark:text-sand-300">
                              {iconsCommandShown}
                            </code>
                            <button
                              onClick={copyIcons}
                              aria-label="Copy icons install command"
                              className="shrink-0 rounded-control p-1.5 text-sand-600 dark:text-sand-500 transition-all hover:text-sand-800 dark:hover:text-sand-200 active:scale-90"
                            >
                              {iconsCopied
                                ? <Check size={14} className="text-success" />
                                : <Copy size={14} />}
                            </button>
                          </div>
                          </>
                          )}
                      </Step>
                      )}

                      {/* Step — Copy the code. In enforcing mode this mirrors
                          the Code tab's gated state machine: source only
                          renders once the gated fetch succeeded, the paywall
                          shows when locked, and copy is disabled until ready
                          (same pull — re-access is free, so no double count). */}
                      <Step number={manualStep.code}>
                          <p className="mb-2.5 text-sm text-sand-600 dark:text-sand-400">
                            Copy and paste the following code into your project:
                          </p>
                          <div className="relative rounded-inset bg-sand-200 dark:bg-sand-950">
                            <div className="flex items-center justify-between border-b border-sand-300 dark:border-sand-800 px-4 py-2">
                              <span className="font-mono text-xs text-sand-600 dark:text-sand-500">
                                {slug}.tsx
                              </span>
                              <button
                                onClick={copyCode}
                                aria-label="Copy code"
                                disabled={enforcing && codeState.status !== 'ready'}
                                className="shrink-0 rounded-control p-1.5 text-sand-600 dark:text-sand-500 transition-all hover:text-sand-800 dark:hover:text-sand-200 active:scale-90 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                {codeCopied
                                  ? <Check size={14} className="text-success" />
                                  : <Copy size={14} />}
                              </button>
                            </div>
                            <div className="max-h-64 overflow-y-auto p-4 [scrollbar-color:#C4BFB7_transparent] dark:[scrollbar-color:#4A453F_transparent]" style={{ scrollbarWidth: 'thin' }}>
                              {enforcing ? (
                                codeState.status === 'locked' ? (
                                  <Paywall name={name} subtitle={paywallSubtitle} />
                                ) : codeState.status === 'ready' ? (
                                  codeState.highlighted ? (
                                    <HighlightedCodeView html={codeState.highlighted} />
                                  ) : (
                                    <pre className="whitespace-pre-wrap break-words font-mono text-sm leading-relaxed text-sand-800 dark:text-sand-200">
                                      {codeState.code}
                                    </pre>
                                  )
                                ) : (
                                  <button
                                    type="button"
                                    onClick={openCode}
                                    className="w-full py-6 text-center text-sm text-sand-600 dark:text-sand-500 transition-colors hover:text-sand-700 dark:hover:text-sand-300"
                                  >
                                    {codeState.status === 'loading' ? 'Loading source…' : 'Load the source'}
                                  </button>
                                )
                              ) : (
                                highlightedCode
                              )}
                            </div>
                          </div>
                      </Step>

                      <DarkModeStep
                        number={manualStep.dark}
                        isLast={!FONT_SNIPPETS && !FONT_PKG_SNIPPET}
                        copied={darkCopied}
                        onCopy={copyDark}
                      />

                      {FONT_SNIPPETS && (
                        <FontStep
                          number={manualStep.font}
                          isLast={!FONT_PKG_SNIPPET}
                          fontName={fontName}
                          snippets={FONT_SNIPPETS}
                          framework={fontFramework}
                          onSelectFramework={selectFontFramework}
                          copied={fontCopied}
                          onCopy={copyFont}
                        />
                      )}

                      {FONT_PKG_SNIPPET && (
                        <PackageFontStep
                          number={manualStep.font}
                          action=" Install and register it:"
                          fontClass={fontPkgClass}
                          packageName={fontPkgName}
                          install={FONT_PKG_INSTALL}
                          snippet={FONT_PKG_SNIPPET}
                          installCopied={fontPkgInstallCopied}
                          onCopyInstall={copyFontPkgInstall}
                          snippetCopied={fontPkgSnippetCopied}
                          onCopySnippet={copyFontPkgSnippet}
                        />
                      )}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )})()}

          {/* MCP install section — sits immediately below the shadcn CLI
              install section so the two install paths read as siblings.
              Same heading + description + button rhythm. */}
          <section className="mt-12">
              <h2 className="text-xl font-bold tracking-tight text-sand-900 dark:text-sand-50">
                Install with AI Canvas MCP
              </h2>
              <p className="mb-4 mt-1 text-sm text-sand-600 dark:text-sand-400">
                With AI Canvas MCP, your AI knows every component we ship. Ask
                for one inside Claude Code, Codex, or Cursor and it installs the
                component you pick. Works with any AI Canvas account, free or
                premium.
              </p>
              <div className="flex items-center gap-1.5">
                <Link
                  href="/mcp"
                  className={buttonClasses({ variant: 'outline', size: 'sm' })}
                >
                  Get MCP
                  <ArrowRight size={13} />
                </Link>
              </div>
            </section>

          {/* Props — generated from the component's @typedef JSDoc; hides itself
              for self-contained (propless) components. */}
          <PropsTable propTables={propTables} />

          {/* About this component — long-form body copy that gives Google a
              substantial chunk of original, on-topic text per component.
              Placed below the install section so the install CTA stays the
              first action visible after the preview. The Built-with stack
              row sits immediately below About so the technical detail lives
              next to the long-form explanation, not in the header. */}
          {about && (
            <>
              <section className="mt-16">
                <h2 className="text-xl font-bold tracking-tight text-sand-900 dark:text-sand-50">
                  About {name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-sand-600 dark:text-sand-400 sm:text-base">
                  {about}
                </p>
              </section>
              {/* Built with — brand-icon row, styled at the same heading
                  weight as About so the two sections read as paired. */}
              {(() => {
                const stackTags = tags.filter(
                  (t) => !t.accent && isStackLabel(t.label),
                ) as Array<{ label: Stack }>
                if (stackTags.length === 0) return null
                return (
                  <section className="mt-8">
                    <h2 className="text-xl font-bold tracking-tight text-sand-900 dark:text-sand-50">
                      Built with
                    </h2>
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-sand-700 dark:text-sand-300">
                      {stackTags.map((tag, i) => {
                        const icon = STACK_ICONS[tag.label]
                        const iconHeight = icon.pixelHeight ?? 14
                        const iconWidth = stackIconWidthForHeight(icon, iconHeight)
                        return (
                          <span key={tag.label} className="flex items-center gap-x-3">
                            {i > 0 && (
                              <span
                                aria-hidden="true"
                                className="h-3 w-px bg-sand-200 dark:bg-sand-700"
                              />
                            )}
                            <span className="flex items-center gap-1.5">
                              <svg
                                viewBox={icon.viewBox}
                                width={iconWidth}
                                height={iconHeight}
                                fill="currentColor"
                                aria-hidden="true"
                                className="shrink-0 text-sand-600 dark:text-sand-400"
                              >
                                <path d={icon.path} />
                              </svg>
                              <span className="font-medium">{tag.label}</span>
                            </span>
                          </span>
                        )
                      })}
                    </div>
                  </section>
                )
              })()}
            </>
          )}

          {/* ── FAQ — programmatic Q&A mirrored as FAQPage JSON-LD by the
              server page. Plain stacked list (no accordion) so every answer
              is visible text in the crawled HTML. ── */}
          {faq && faq.length > 0 && (
            <section className="mt-16">
              <h2 className="text-xl font-bold tracking-tight text-sand-900 dark:text-sand-50">
                Frequently asked questions
              </h2>
              <dl className="mt-4 space-y-5">
                {faq.map((item) => (
                  <div key={item.q}>
                    <dt className="text-sm font-semibold text-sand-900 dark:text-sand-50 sm:text-base">
                      {item.q}
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-sand-600 dark:text-sand-400 sm:text-base">
                      {item.a}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* ── Collections — cross-links to the curated collection pages
              this component appears in. ── */}
          {collections && collections.length > 0 && (
            <section className="mt-8">
              <h2 className="text-xl font-bold tracking-tight text-sand-900 dark:text-sand-50">
                Featured in collections
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {collections.map((col) => (
                  <Link
                    key={col.slug}
                    href={`/components/collection/${col.slug}`}
                    className="rounded-full border border-sand-200 px-3.5 py-1.5 text-sm font-semibold text-sand-700 transition-colors hover:border-sand-300 hover:text-sand-900 dark:border-sand-800 dark:text-sand-300 dark:hover:border-sand-700 dark:hover:text-sand-50"
                  >
                    {col.title}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* ── Related components ─────────────────────────────────────────── */}
          {related.length > 0 && (
            <section className="mt-16">
              <div className="mb-5 flex items-end justify-between gap-4">
                <h2 className="text-xl font-bold tracking-tight text-sand-900 dark:text-sand-50">
                  More like this
                </h2>
                {canPaginate && (
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      iconOnly
                      onClick={() => pageRelated(-1)}
                      disabled={!canGoPrev}
                      aria-label="Previous related components"
                    >
                      <ArrowLeft size={15} />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      iconOnly
                      onClick={() => pageRelated(1)}
                      disabled={!canGoNext}
                      aria-label="Next related components"
                    >
                      <ArrowRight size={15} />
                    </Button>
                  </div>
                )}
              </div>
              <div className="relative overflow-hidden">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <AnimatePresence
                    mode="popLayout"
                    custom={relatedDir}
                    initial={false}
                  >
                    {visibleRelated.map((c, i) => (
                      <motion.div
                        key={c.slug}
                        layout
                        custom={relatedDir}
                        variants={{
                          enter: (dir: 1 | -1) => ({
                            x: dir > 0 ? '110%' : '-110%',
                            opacity: 0,
                            zIndex: 10,
                          }),
                          center: { x: 0, opacity: 1, zIndex: 10 },
                          exit: { x: 0, opacity: 0, zIndex: -1 },
                        }}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{
                          x: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
                          opacity: { duration: 0.5, ease: [0.4, 0, 0.2, 1] },
                          layout: {
                            duration: 0.6,
                            ease: [0.16, 1, 0.3, 1],
                          },
                        }}
                        className="relative"
                      >
                        <Link
                          href={`/components/${c.slug}`}
                          onClick={() => track('Component Card Click', { component: c.slug, position: relatedStart + i, source: 'related' })}
                          className="group flex h-full flex-col overflow-hidden rounded-shell border border-sand-200 bg-sand-100 transition-colors duration-200 hover:border-sand-300 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent dark:border-sand-800 dark:bg-sand-900 dark:hover:border-sand-700"
                        >
                          {/* The grid card's shape (ComponentCard): the
                              preview fades into the card and the text sits
                              straight on it. The focus mark is an inset
                              outline, which paints over the preview, because
                              the sliding row clips anything drawn outside. */}
                          <div className="relative aspect-video overflow-hidden bg-sand-950">
                            {c.image ? (
                              <>
                                <img
                                  src={c.image}
                                  alt={c.name}
                                  className={`${RELATED_IMG} ${c.dualTheme ? 'hidden dark:block' : ''}`}
                                />
                                {c.dualTheme && (
                                  <img src={optimizeImageKitUrl(lightShot(c.slug), 'card')} alt={c.name} loading="lazy" className={`${RELATED_IMG} dark:hidden`} />
                                )}
                              </>
                            ) : (
                              <div
                                className="absolute inset-0"
                                style={{
                                  backgroundImage:
                                    'radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)',
                                  backgroundSize: '18px 18px',
                                }}
                              />
                            )}
                            {/* Every card fades, a dark-only shot on a light
                                site included, as on the grid card. */}
                            <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-b from-transparent to-sand-100 dark:to-sand-900" />
                          </div>
                          <div className="relative -mt-2 px-4 pb-4">
                            <h3 className="truncate text-sm font-semibold text-sand-900 dark:text-sand-50">
                              {c.name}
                            </h3>
                            <p className="mt-0.5 line-clamp-1 text-xs text-sand-600 dark:text-sand-400">
                              {c.description}
                            </p>
                          </div>
                        </Link>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </section>
          )}

        </PageFrame>
      </main>
      <RailFooter />

      {/* ── Fullscreen overlay ───────────────────────────────────────────────
          The same layers as the inline frame: a bar with the name and the
          close button, then the preview in its own inset card.

          The card scrolls its own overflow: it is fixed, so a component taller
          than the card (a scroll-driven block) would otherwise have no
          scrollable ancestor and sit frozen at its first frame. The page behind
          is NOT locked (that lock is the Remix panel's), so the card keeps its
          scroll to itself with overscroll-contain, and hides the scrollbar it
          now technically has: every min-h-screen component overflows the card
          by the bar and insets, and a visible gutter would shift each one.
          Only the card scrolls, so the close button in the bar stays put. */}
      <AnimatePresence>
        {fullscreen && (
          <motion.div key="fullscreen" className="fixed inset-0 z-50" initial="enter" animate="open" exit="closed">
            <motion.div
              key="fullscreen-backdrop"
              variants={{ enter: { opacity: 0 }, open: { opacity: 1 }, closed: { opacity: 0 } }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-black/75"
              onClick={() => setFullscreen(false)}
            />
            <motion.div
              key="fullscreen-panel"
              variants={{
                enter: { opacity: 1, scale: 0.96 },
                open: { opacity: 1, scale: 1 },
                closed: { opacity: 0, scale: 0.96 },
              }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              ref={fullscreenPanelRef}
              role="dialog"
              aria-modal="true"
              aria-label={name}
              className="absolute inset-0 flex flex-col overflow-hidden bg-sand-100 dark:bg-sand-900 sm:inset-10 sm:rounded-section sm:border sm:border-sand-200 sm:shadow-2xl sm:dark:border-sand-800"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex shrink-0 items-center justify-between gap-3 px-3 py-3 sm:px-5 sm:py-4">
                <p className="truncate text-sm font-semibold text-sand-900 dark:text-sand-50">{name}</p>
                <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                  {themeControl}
                  <div className="group/refresh relative">
                    <Button variant="outline" size="md" iconOnly onClick={refreshPreview} aria-label="Restart animation">
                      <RotateCw size={16} />
                    </Button>
                    <div className="pointer-events-none absolute top-full right-0 z-10 mt-1.5 hidden whitespace-nowrap rounded-inset border border-sand-300 bg-sand-100 px-2.5 py-1.5 text-xs text-sand-700 dark:border-sand-700 dark:bg-sand-800 dark:text-sand-300 group-hover/refresh:block">
                      Refresh
                    </div>
                  </div>
                  <Button
                    ref={fullscreenCloseRef}
                    variant="primary"
                    size="md"
                    iconOnly
                    onClick={() => setFullscreen(false)}
                    aria-label="Close full screen"
                  >
                    <X size={16} />
                  </Button>
                </div>
              </div>
              <div
                data-card-theme={cardTheme}
                className={`isolate mx-2 mb-2 min-h-0 flex-1 overflow-hidden rounded-card border ${
                  cardTheme === 'dark' ? 'dark border-sand-800 bg-sand-950' : 'border-sand-200 bg-sand-100'
                }`}
              >
                <div
                  // Collapses each min-h-screen child to the card's own height —
                  // see [data-preview-fullscreen] in globals.css. Without it every
                  // component overflows the card by the bar and insets and
                  // drifts under the wheel while visibly fitting.
                  data-preview-fullscreen
                  // A growing preview is pinned to the top so it never jumps;
                  // its full height says where that top centers the card.
                  data-preview-center={previewGrows && previewHeight ? '' : undefined}
                  className="h-full overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  style={previewHeights}
                >
                  <Fragment key={previewKey}>{children}</Fragment>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── CLI copied toast ──────────────────────────────────────────────── */}
      <AnimatePresence>
        {cliCopied && (
          <motion.div
            key="cli-toast"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className="fixed bottom-16 z-[60] -translate-x-1/2"
            style={{
              left: mainCardRef.current
                ? mainCardRef.current.getBoundingClientRect().left + mainCardRef.current.offsetWidth / 2
                : '50%',
            }}
          >
            <div className="flex items-center gap-3 rounded-inset border border-sand-200 bg-sand-100 px-4 py-3 shadow-lg dark:border-sand-700 dark:bg-sand-800">
              <Check size={16} className="shrink-0 text-success" />
              <div>
                <p className="text-sm font-semibold text-sand-900 dark:text-sand-50">
                  Install command copied
                </p>
                <p className="mt-0.5 text-xs text-sand-600 dark:text-sand-400">
                  Paste it into your terminal or give it to your AI agent.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Remix panel ───────────────────────────────────────────────────── */}
      <RemixPanel
        open={remixOpen}
        onClose={() => setRemixOpen(false)}
        name={name}
        slug={slug}
        prompt={remixPrompt}
        promptLocked={promptLocked}
        premium={premium}
        cliReference={installReferenceMasked}
        cliCopied={cliCopied}
        onCopyCli={copyCli}
        needsPremium={needsPremium}
        needsFreeAccount={needsFreeAccount}
      />
    </>
  )
}

type CopyStepProps = {
  number: number
  isLast: boolean
  copied: boolean
  onCopy: () => void
}

function DarkModeStep({ number, isLast, copied, onCopy }: CopyStepProps) {
  return (
    <Step number={number} isLast={isLast}>
      <div className="mb-2.5 flex items-center gap-2">
        <p className="text-sm text-sand-600 dark:text-sand-400">
          For dark mode, add the <code className="rounded-tag bg-sand-50 px-1 py-0.5 font-mono text-xs text-sand-800 dark:bg-sand-800 dark:text-sand-200">dark</code> class to your <code className="rounded-tag bg-sand-50 px-1 py-0.5 font-mono text-xs text-sand-800 dark:bg-sand-800 dark:text-sand-200">&lt;html&gt;</code> element:
        </p>
        <span className="ml-auto shrink-0 rounded-full bg-sand-50 px-2 py-0.5 text-xs font-medium text-sand-600 dark:bg-sand-800 dark:text-sand-500">Optional</span>
      </div>
      <div className="flex items-center justify-between rounded-inset bg-sand-200 dark:bg-sand-950 px-4 py-3">
        <code className="font-mono text-sm text-sand-700 dark:text-sand-300">{'<html class="dark">'}</code>
        <button
          onClick={onCopy}
          aria-label="Copy dark mode snippet"
          className="shrink-0 rounded-control p-1.5 text-sand-600 dark:text-sand-500 transition-all hover:text-sand-800 dark:hover:text-sand-200 active:scale-90"
        >
          {copied
            ? <Check size={14} className="text-success" />
            : <Copy size={14} />}
        </button>
      </div>
    </Step>
  )
}

function FontStep({
  number, isLast, copied, onCopy, fontName, snippets, framework, onSelectFramework,
}: CopyStepProps & {
  fontName: string | null
  snippets: Record<FontFramework, string>
  framework: FontFramework
  onSelectFramework: (framework: FontFramework) => void
}) {
  return (
    <Step number={number} isLast={isLast}>
      <div className="mb-2.5 flex items-center gap-2">
        <p className="text-sm text-sand-600 dark:text-sand-400">
          This component uses <span className="font-semibold text-sand-700 dark:text-sand-300">{fontName}</span>. Add it to your project:
        </p>
        <span className="ml-auto shrink-0 rounded-full bg-sand-50 px-2 py-0.5 text-xs font-medium text-sand-600 dark:bg-sand-800 dark:text-sand-500">Optional</span>
      </div>
      <div className="overflow-hidden rounded-inset bg-sand-200 dark:bg-sand-950">
        <div className="flex items-center gap-1 border-b border-sand-300 dark:border-sand-800 px-4 py-2">
          {(['html', 'nextjs'] as const).map((fw) => (
            <button
              key={fw}
              onClick={() => onSelectFramework(fw)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${framework === fw ? 'bg-sand-300 dark:bg-sand-800 text-sand-900 dark:text-sand-100' : 'text-sand-600 dark:text-sand-500 hover:text-sand-700 dark:hover:text-sand-300'}`}
            >
              {fw === 'html' ? 'HTML' : 'Next.js'}
            </button>
          ))}
          <button
            onClick={onCopy}
            aria-label="Copy font snippet"
            className="ml-auto shrink-0 rounded-control p-1.5 text-sand-600 dark:text-sand-500 transition-all hover:text-sand-800 dark:hover:text-sand-200 active:scale-90"
          >
            {copied
              ? <Check size={14} className="text-success" />
              : <Copy size={14} />}
          </button>
        </div>
        <div className="px-4 py-3.5">
          <code className="whitespace-pre font-mono text-sm text-sand-700 dark:text-sand-300">{snippets[framework]}</code>
        </div>
      </div>
    </Step>
  )
}

function PackageFontStep({
  number, action, fontClass, packageName, install, snippet,
  installCopied, onCopyInstall, snippetCopied, onCopySnippet,
}: {
  number: number
  action: string
  fontClass: string | null
  packageName: string | null
  install: string | null
  snippet: string | null
  installCopied: boolean
  onCopyInstall: () => void
  snippetCopied: boolean
  onCopySnippet: () => void
}) {
  return (
    <Step number={number} isLast>
      <div className="mb-2.5 flex items-center gap-2">
        <p className="text-sm text-sand-600 dark:text-sand-400">
          This component uses <span className="font-semibold text-sand-700 dark:text-sand-300">{fontClass}</span> from <code className="rounded-tag bg-sand-50 px-1 py-0.5 font-mono text-xs text-sand-800 dark:bg-sand-800 dark:text-sand-200">{packageName}</code>.{action}
        </p>
        <span className="ml-auto shrink-0 rounded-full bg-sand-50 px-2 py-0.5 text-xs font-medium text-sand-600 dark:bg-sand-800 dark:text-sand-500">Optional</span>
      </div>
      <div className={`flex items-center justify-between rounded-inset bg-sand-200 dark:bg-sand-950 px-4 py-3 ${snippet ? 'mb-2' : ''}`}>
        <code className="font-mono text-sm text-sand-700 dark:text-sand-300">{install}</code>
        <button
          onClick={onCopyInstall}
          aria-label="Copy install command"
          className="shrink-0 rounded-control p-1.5 text-sand-600 dark:text-sand-500 transition-all hover:text-sand-800 dark:hover:text-sand-200 active:scale-90"
        >
          {installCopied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
        </button>
      </div>
      {snippet && (
        <div className="overflow-hidden rounded-inset bg-sand-200 dark:bg-sand-950">
          <div className="flex items-center justify-between border-b border-sand-300 dark:border-sand-800 px-4 py-2">
            <span className="font-mono text-xs text-sand-600 dark:text-sand-500">layout.tsx</span>
            <button
              onClick={onCopySnippet}
              aria-label="Copy font setup snippet"
              className="shrink-0 rounded-control p-1.5 text-sand-600 dark:text-sand-500 transition-all hover:text-sand-800 dark:hover:text-sand-200 active:scale-90"
            >
              {snippetCopied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
            </button>
          </div>
          <div className="px-4 py-3.5">
            <code className="whitespace-pre font-mono text-sm text-sand-700 dark:text-sand-300">{snippet}</code>
          </div>
        </div>
      )}
    </Step>
  )
}
