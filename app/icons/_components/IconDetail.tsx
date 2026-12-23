'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { RotateCcw } from '@/app/_icons/icons/rotate-ccw'
import { ArrowLeft } from '@/app/_icons/icons/arrow-left'
import { ArrowRight } from '@/app/_icons/icons/arrow-right'
import { PremiumBadge } from '@/app/components/billing/PremiumBadge'
import { CopyPage } from '@/app/components/CopyPage'
import { PAGE_TOP, PageFrame } from '@/app/_components/DesignSystemPage'
import { PageCrumbs } from '@/app/components/PageCrumbs'
import { useInstallToken } from '@/app/_lib/useInstallToken'
import { useTheme } from '@/app/components/ThemeProvider'
import { RailFooter } from '@/app/components/RailFooter'
import { ICON_CATEGORIES, ICON_CATEGORY_COUNTS, ICON_CATEGORY_LABELS, type IconCategorySlug } from '../_lib/categories'
import { iconInstallCommand, MASKED_INSTALL_TOKEN } from '../_lib/constants'
import { DARK_PREVIEW_COLOUR, FIXED_WEIGHT, LIGHT_PREVIEW_COLOUR, NO_3D_NOTE } from '../_lib/constants'
import { iconLead, ICON_WEIGHTS, takesStroke, titleCase, type IconWeight } from '../_lib/icon-utils'
import { add3DQuery, from3DQuery, fromIconQuery, SIZE_MAX, SIZE_MIN, SIZE_MIN_3D, SIZE_STEP, sizeFor, toIconQuery } from '../_lib/settings-query'
import { ICON_DEFAULTS, isSeeded, storeSettings, storedSettings } from '../_lib/settings-store'
import { DEFAULT_VIEW_3D, GRADIENTS, gradientId, MOTIONS, type Motion3D } from '../_lib/gradients'
import { ICON_GRID_CLASS } from '../_lib/tile-grid'
import type { IconMarkupMap, IconMeta, IconStyle, IconWithMarkup } from '../_lib/types'
import { ActionBar } from './ActionBar'
import { AnimatedSwitch } from './AnimatedSwitch'
import { CodeTabs } from './CodeTabs'
import { ColourControl } from './ColourControl'
import { Examples3D } from './Examples3D'
import { IconTile, TileLookContext } from './IconTile'
import { GridGlow } from './LampGlow'
import { PreviewStage } from './PreviewStage'
import { MotionPicker, StageIcon3D } from './Stage3D'
import { StylePicker } from './StylePicker'
import { TuneSlider } from './TuneSlider'
import { use3D } from './use3D'
import { useIconVariant } from './useIconVariant'
import { iconMarkdown } from '../_lib/markdown'
import { isPreview } from '../_lib/preview'
import { buildSvg } from '../_lib/svg'

// The overview's tiles stop at 64px; a bigger pick here still draws the related
// tiles at the size they were built for.
const TILE_MAX_SIZE = 64

const ROUND_BUTTON =
  'inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-sand-300 text-sand-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 dark:border-sand-700 dark:text-sand-300'

function AdjacentLink({ icon, direction, query }: { icon?: IconWithMarkup; direction: 'previous' | 'next'; query: string }) {
  const Arrow = direction === 'previous' ? ArrowLeft : ArrowRight
  const word = direction === 'previous' ? 'Previous' : 'Next'
  if (!icon) {
    return (
      <button type="button" disabled aria-label={`No ${word.toLowerCase()} icon`} className={`${ROUND_BUTTON} cursor-default opacity-40`}>
        <Arrow aria-hidden className="size-4" />
      </button>
    )
  }
  const label = `${word} icon: ${titleCase(icon.name)}`
  return (
    <Link
      href={`/icons/${icon.name}${query}`}
      aria-label={label}
      title={label}
      className={`${ROUND_BUTTON} hover:border-sand-400 hover:bg-sand-200/50 hover:text-sand-900 dark:hover:border-sand-600 dark:hover:bg-sand-800/60 dark:hover:text-sand-50`}
    >
      <Arrow aria-hidden className="size-4" />
    </Link>
  )
}

export function IconDetail({
  icon,
  lineIcons,
  suggestions,
  previous,
  next,
}: {
  icon: IconMeta
  lineIcons: IconMarkupMap
  suggestions: IconWithMarkup[]
  previous?: IconWithMarkup
  next?: IconWithMarkup
}) {
  const router = useRouter()
  const { theme } = useTheme()
  // the section's look (lib/settings-store), so the page mounts already in it
  const [style, setStyle] = useState<IconStyle>(() => storedSettings().style)
  const [pickedSize, setSize] = useState(() => storedSettings().size)
  const [weight, setWeight] = useState<IconWeight>(() => storedSettings().weight)
  const [colourOverride, setColourOverride] = useState<string | null>(() => storedSettings().colour)
  const [previewSurface, setPreviewSurface] = useState<'dark' | 'light'>(theme)
  const siteColour = colourOverride ?? (theme === 'dark' ? DARK_PREVIEW_COLOUR : LIGHT_PREVIEW_COLOUR)
  const previewColour = colourOverride ?? (previewSurface === 'dark' ? DARK_PREVIEW_COLOUR : LIGHT_PREVIEW_COLOUR)
  const { data, loading, ready } = useIconVariant(lineIcons, style)
  const installToken = useInstallToken()
  const markup = data[icon.name] ?? lineIcons[icon.name] ?? ''
  const categoryLabel = ICON_CATEGORY_LABELS[icon.category]
  const title = titleCase(icon.name)
  const size = sizeFor(style, pickedSize)
  const in3D = style === '3d'
  const { restore: restore3D, gradient, setGradient, motion, setMotion, engine, failed: no3D, startWave } = use3D(in3D)
  const shows3D = in3D && !no3D
  const Icon = engine?.Icon3D ?? null
  const view3D = useMemo(() => ({ gradient, motion }), [gradient, motion])
  // counts the picks of a motion, each of which plays it from the start
  const [replay, setReplay] = useState(0)
  // what Animated on and Flat styles go back to
  const [lastMotion, setLastMotion] = useState<Motion3D>(motion ?? 'load')
  if (motion && motion !== lastMotion) setLastMotion(motion)
  const [flatStyle, setFlatStyle] = useState<IconStyle>('line')
  if (!in3D && style !== flatStyle) setFlatStyle(style)
  const query = toIconQuery({ style, size: pickedSize, weight, colour: colourOverride }, ICON_DEFAULTS)
  const isDefault = in3D
    ? pickedSize === ICON_DEFAULTS.size && weight === ICON_DEFAULTS.weight && !colourOverride && gradient === DEFAULT_VIEW_3D.gradient && motion === DEFAULT_VIEW_3D.motion
    : query === ''
  // the page's address, its links and its markdown also carry the 3D look
  const pageQuery = add3DQuery(query, style, view3D)
  const gridDepth = useMemo(
    () => (!in3D ? null : no3D ? 'none' as const : engine && { lamp: engine.gridLamp(), padOf: engine.padOf, gradient, dark: theme === 'dark' }),
    [engine, in3D, no3D, gradient, theme],
  )
  const relatedLook = useMemo(
    () => ({
      size: style === '3d' ? size : Math.min(size, TILE_MAX_SIZE),
      exportSize: size,
      weight,
      colour: siteColour,
      exportColour: colourOverride,
      style,
      depth: gridDepth,
    }),
    [size, weight, siteColour, colourOverride, style, gridDepth],
  )
  const markdown = iconMarkdown(icon, in3D || !ready || isPreview(markup) ? null : buildSvg(markup, size, weight, colourOverride, style), { style, size, weight, colour: colourOverride }, view3D)

  // The look arrives in the query (from the overview, a shared link or the
  // previous icon). Read on mount rather than through useSearchParams, which
  // would pull the statically built page out to the client. The URL is not
  // there to read during the server render, so this sets state from an effect.
  // Within the section the look is already set (lib/settings-store) and wins;
  // only a fresh load reads the URL, with the controls hidden until it has.
  const [restored, setRestored] = useState(isSeeded)
  useEffect(() => {
    if (isSeeded()) return
    const settings = fromIconQuery(window.location.search)
    /* eslint-disable react-hooks/set-state-in-effect */
    if (settings.style !== undefined) setStyle(settings.style)
    if (settings.size !== undefined) setSize(settings.size)
    if (settings.weight !== undefined) setWeight(settings.weight)
    if (settings.colour !== undefined) setColourOverride(settings.colour)
    restore3D(from3DQuery(window.location.search))
    setRestored(true)
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [restore3D])

  // The URL then follows the look in place, so it can be shared as it looks.
  // Waiting for the restore keeps the first pass from wiping the incoming query.
  useEffect(() => {
    if (!restored) return
    storeSettings({ style, size: pickedSize, weight, colour: colourOverride })
    const url = `${window.location.pathname}${pageQuery}${window.location.hash}`
    if (url !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(window.history.state, '', url)
    }
  }, [pageQuery, restored, style, pickedSize, weight, colourOverride])

  // Left and Right walk the category, unless focus is somewhere that takes
  // typing or uses the arrows itself (the sliders, the style track, the tabs).
  const previousHref = previous ? `/icons/${previous.name}${pageQuery}` : null
  const nextHref = next ? `/icons/${next.name}${pageQuery}` : null
  useEffect(() => {
    const walk = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      const href = event.key === 'ArrowLeft' ? previousHref : event.key === 'ArrowRight' ? nextHref : null
      if (!href) return
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"], [role="radiogroup"], [role="tablist"], [role="slider"]')) return
      event.preventDefault()
      router.push(href)
    }
    document.addEventListener('keydown', walk)
    return () => document.removeEventListener('keydown', walk)
  }, [previousHref, nextHref, router])

  // In and out of 3D the control just used gives way to another, which then takes the focus.
  const controlsRef = useRef<HTMLDivElement>(null)
  const refocus = useRef(false)
  const pickStyle = (next: IconStyle, segment?: HTMLElement) => {
    refocus.current = (next === '3d') !== in3D
    if (next === '3d' && segment) {
      const box = segment.getBoundingClientRect()
      startWave(box.left + box.width / 2, box.bottom)
    }
    setStyle(next)
  }
  useEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    controlsRef.current?.querySelector<HTMLElement>('[role="switch"], [role="radio"][tabindex="0"]')?.focus({ preventScroll: true })
  }, [in3D])

  const reset = () => {
    // in 3D the styles are not in this panel, so Reset does not leave it
    if (!in3D) setStyle(ICON_DEFAULTS.style)
    setSize(ICON_DEFAULTS.size)
    setWeight(ICON_DEFAULTS.weight)
    setColourOverride(ICON_DEFAULTS.colour)
    restore3D(DEFAULT_VIEW_3D)
  }

  return (
    <>
    {/* shrink-0: the scroll column is a flex column, and a shrinking main
        clipped its own bottom padding, so the page ended flush on the tags. */}
    <main className="min-h-full shrink-0 bg-sand-50 pb-20 dark:bg-sand-950">
      {/* The design-system pages' frame, so the title and the grid start on the
          same edge as /components and every system page beside the rail. */}
      <PageFrame className={PAGE_TOP}>
        <PageCrumbs />
        <CopyPage markdown={markdown} markdownHref={`/icons/${icon.name}/md${pageQuery}`} />
        <header>
          <div className="flex items-start justify-between gap-4">
            <h1 className="min-w-0 break-words text-4xl font-extrabold tracking-tight text-sand-900 dark:text-sand-50 sm:text-5xl">{title}</h1>
            <nav aria-label="Adjacent icons" className="flex shrink-0 items-center gap-2 pt-1 sm:pt-2">
              <AdjacentLink icon={previous} direction="previous" query={pageQuery} />
              <AdjacentLink icon={next} direction="next" query={pageQuery} />
            </nav>
          </div>
          <p className="mt-2 text-base text-sand-700 dark:text-sand-300">{iconLead(icon, categoryLabel)}</p>
        </header>

        {/* One shell, the overview toolbar's surface: the preview and the controls
            both sit 8px into it, and the preview takes the controls' height. */}
        <div className="mt-6 grid gap-x-4 gap-y-3 rounded-section border border-sand-200 bg-sand-100 p-2 dark:border-sand-800 dark:bg-sand-900 lg:grid-cols-[minmax(0,1.4fr)_minmax(340px,1fr)]">
          <PreviewStage
            markup={markup}
            name={title}
            size={size}
            weight={weight}
            colour={previewColour}
            surface={previewSurface}
            onSurfaceChange={setPreviewSurface}
            pending={!restored}
            icon3D={
              shows3D && (
                <StageIcon3D Icon={Icon} markup={markup} size={size} weight={weight} colour={previewColour} view3D={view3D} surface={previewSurface} label={title} replay={replay} />
              )
            }
            footer={
              motion && (
                <MotionPicker
                  Icon={Icon}
                  markup={markup}
                  weight={weight}
                  colour={previewColour}
                  view3D={view3D}
                  surface={previewSurface}
                  onPick={(next) => {
                    setMotion(next)
                    setReplay((count) => count + 1)
                  }}
                />
              )
            }
            corner={
              in3D && (
                <div className="flex items-center gap-2">
                  <span className="hidden sm:block"><PremiumBadge label="3D · Premium" /></span>
                  <button
                    type="button"
                    onClick={() => pickStyle(flatStyle)}
                    className={`h-8 whitespace-nowrap rounded-full border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                      previewSurface === 'dark'
                        ? 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                        : 'border-black/10 bg-black/5 text-black/70 hover:bg-black/10 hover:text-black'
                    }`}
                  >
                    Flat styles
                  </button>
                </div>
              )
            }
            className={`min-w-0 lg:h-auto lg:min-h-[440px] ${shows3D && motion ? 'h-[420px] sm:h-[460px]' : 'h-[300px] sm:h-[380px]'}`}
          />
          {/* On a phone the controls share the preview card's edges, which
              leaves the style track room for all five styles. */}
          <div ref={controlsRef} className={`@container flex min-w-0 flex-col gap-2 ${restored ? '' : 'invisible'}`}>
            {in3D ? (
              <AnimatedSwitch on={motion !== null} onChange={(on) => setMotion(on ? lastMotion : null)} />
            ) : (
              <StylePicker value={style} onChange={pickStyle} loading={loading} no3D={no3D} />
            )}
            <TuneSlider
              label="Size"
              value={size}
              onChange={setSize}
              min={in3D ? SIZE_MIN_3D : SIZE_MIN}
              max={SIZE_MAX}
              step={SIZE_STEP}
              format={(value) => `${value}px`}
              valueText={(value) => `${value} pixels`}
            />
            <TuneSlider
              label="Weight"
              disabled={!takesStroke(style)}
              hint={FIXED_WEIGHT}
              disabledValue="Fixed"
              value={ICON_WEIGHTS.findIndex((entry) => entry.id === weight)}
              onChange={(index) => setWeight(ICON_WEIGHTS[index].id)}
              min={0}
              max={4}
              step={1}
              format={(index) => ICON_WEIGHTS[index].label}
              valueText={(index) => ICON_WEIGHTS[index].label}
            />
            <div className="relative flex items-center gap-1">
              <ColourControl
                value={colourOverride}
                resolved={previewColour}
                onChange={(next) => {
                  setColourOverride(next)
                  if (in3D) setGradient(null)
                }}
                gradient={in3D ? gradient : null}
                onGradient={in3D ? setGradient : undefined}
                align="start"
              />
              <button
                type="button"
                onClick={reset}
                disabled={isDefault}
                aria-label="Reset"
                title="Reset"
                className="ml-auto inline-flex size-8 shrink-0 items-center justify-center rounded-full text-sand-600 transition-colors hover:bg-sand-200 hover:text-sand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:pointer-events-none disabled:opacity-40 dark:text-sand-400 dark:hover:bg-sand-800 dark:hover:text-sand-50"
              >
                <RotateCcw aria-hidden className="size-4" />
              </button>
            </div>
            <p className="text-xs font-normal text-sand-600 dark:text-sand-400">
              {no3D && in3D ? NO_3D_NOTE : in3D ? 'Downloads are transparent. In code, set size, weight and gradient on each icon.' : 'Size, weight and colour apply to SVG downloads. In code, set them on each icon.'}
            </p>
            <div aria-hidden className="my-1 h-px bg-sand-200 dark:bg-sand-800" />
            <ActionBar
              name={icon.name}
              markup={markup}
              size={size}
              weight={weight}
              colour={colourOverride}
              style={style}
              installToken={installToken}
              exportReady={ready}
              view3D={view3D}
              shownColour={previewColour}
              no3D={no3D}
            />
            <CodeTabs className="mt-1 min-h-[160px] flex-1" name={icon.name} markup={markup} size={size} weight={weight} colour={colourOverride} style={style} installToken={installToken} exportReady={ready} view3D={view3D} />
          </div>
        </div>

        {shows3D && (
          <Examples3D
            Icon={Icon}
            icon={{ name: icon.name, markup }}
            related={suggestions.slice(0, 2).map(({ name, markup: drawn }) => ({ name, markup: data[name] ?? drawn ?? '' })).filter((entry) => entry.markup)}
            weight={weight}
            gradient={gradient}
            colour={siteColour}
            picked={colourOverride}
            surface={theme}
          />
        )}

        {suggestions.length > 0 && (
          <section className="mt-12" aria-labelledby="related-icons">
            {/* When the link does not fit beside the heading it drops below it,
                instead of both wrapping onto two lines. */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <h2 id="related-icons" className="whitespace-nowrap text-xl font-bold tracking-tight text-sand-900 dark:text-sand-50">Related icons</h2>
              <Link
                href={`/icons?category=${icon.category}`}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-chip text-xs font-semibold text-accent transition-colors hover:text-accent/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              >
                All {categoryLabel} icons
                <ArrowRight aria-hidden className="size-3.5" />
              </Link>
            </div>
            <div data-lamp-area="" className="relative isolate">
              <TileLookContext.Provider value={relatedLook}>
                <div className={ICON_GRID_CLASS}>
                  {suggestions.map((suggestion) => (
                    <IconTile
                      key={suggestion.name}
                      icon={suggestion}
                      markup={data[suggestion.name] ?? suggestion.markup ?? ''}
                      href={`/icons/${suggestion.name}${pageQuery}`}
                    />
                  ))}
                </div>
              </TileLookContext.Provider>
              {in3D && engine && <GridGlow lamp={engine.gridLamp()} />}
            </div>
          </section>
        )}

        {icon.tags.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold text-sand-700 dark:text-sand-300">Tags</span>
            {icon.tags.map((tag) => (
              <span key={tag} className="rounded-full border border-sand-200 px-2 py-0.5 text-xs text-sand-600 dark:border-sand-800 dark:text-sand-400">
                {tag}
              </span>
            ))}
          </div>
        )}

        <PropsReference name={icon.name} installToken={installToken} in3D={in3D} />
        <CategoryLinks current={icon.category} />
      </PageFrame>
    </main>
    <RailFooter />
    </>
  )
}

// What the component takes, with the defaults IconBase applies, so the page
// answers "how do I size it" without opening the docs.
const PROPS: { prop: string; type: string; fallback: string; note: string }[] = [
  { prop: 'size', type: 'number | string', fallback: '24', note: 'Width and height in pixels.' },
  { prop: 'weight', type: "'thin' | 'light' | 'regular' | 'bold' | 'extrabold'", fallback: "'regular'", note: 'Line weight; it scales with the size. Line and Duotone only.' },
  { prop: 'color', type: 'string', fallback: 'currentColor', note: 'Follows the text colour unless set.' },
  { prop: 'className', type: 'string', fallback: '', note: 'Any utility class, passed to the svg.' },
]

const PROPS_3D: typeof PROPS = [
  { prop: 'size', type: 'number', fallback: '64', note: 'Width and height in pixels, 24 or more. The tilt and shadow reach a third of it further out.' },
  { prop: 'weight', type: "'thin' | 'light' | 'regular' | 'bold' | 'extrabold'", fallback: "'regular'", note: 'How thick the bars are.' },
  { prop: 'gradient', type: `${GRADIENTS.map(({ stops }) => `'${gradientId(stops)}'`).join(' | ')} | [four colours]`, fallback: "'ocean'", note: 'Bottom left, top right, edge light below, edge light above.' },
  { prop: 'color', type: 'string', fallback: '', note: 'One plain metal colour instead of the gradient.' },
  { prop: 'animate', type: MOTIONS.map(({ id }) => `'${id}'`).join(' | '), fallback: '', note: 'Draws itself in view, on hover, or in a loop. Still when left out.' },
  { prop: 'interactive', type: 'boolean', fallback: 'true', note: 'Tilts towards the cursor. Put data-icon-hover on a parent to react to all of it.' },
  { prop: 'surface', type: "'dark' | 'light'", fallback: '', note: 'What it sits on, for the shadow. Read from the text colour when left out.' },
  { prop: 'className', type: 'string', fallback: '', note: 'Any utility class, passed to the span around it.' },
]

function PropsReference({ name, installToken, in3D }: { name: string; installToken: string | null; in3D: boolean }) {
  return (
    <section className="mt-14" aria-labelledby="icon-props">
      <h2 id="icon-props" className="text-xl font-bold tracking-tight text-sand-900 dark:text-sand-50">Props</h2>
      <p className="mt-1 text-sm text-sand-600 dark:text-sand-400">
        {in3D ? (
          'Every 3D icon takes the same props.'
        ) : (
          <>
            Every icon takes the same props. Set them once for a whole tree with{' '}
            <code className="font-mono text-xs text-sand-900 dark:text-sand-50">IconProvider</code>.
          </>
        )}
      </p>
      <div className="mt-4 overflow-x-auto rounded-section border border-sand-200 dark:border-sand-800">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-sand-100 text-xs text-sand-600 dark:bg-sand-900 dark:text-sand-400">
            <tr>
              <th className="px-4 py-2.5 font-semibold">Prop</th>
              <th className="px-4 py-2.5 font-semibold">Type</th>
              <th className="px-4 py-2.5 font-semibold">Default</th>
              <th className="px-4 py-2.5 font-semibold">What it does</th>
            </tr>
          </thead>
          <tbody>
            {(in3D ? PROPS_3D : PROPS).map((row) => (
              <tr key={row.prop} className="border-t border-sand-200 dark:border-sand-800">
                <td className="px-4 py-2.5 font-mono text-xs text-sand-900 dark:text-sand-50">{row.prop}</td>
                <td className={`px-4 py-2.5 font-mono text-xs text-sand-600 dark:text-sand-400 ${in3D ? 'min-w-[220px]' : 'whitespace-nowrap'}`}>{row.type}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-sand-700 dark:text-sand-300">{row.fallback || '-'}</td>
                <td className="px-4 py-2.5 text-sand-700 dark:text-sand-300">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={`mt-3 text-xs text-sand-600 dark:text-sand-400 ${in3D ? 'hidden' : ''}`}>
        Install this icon alone: <code className="break-all font-mono text-sand-900 dark:text-sand-50">{iconInstallCommand(name, 'line', installToken && MASKED_INSTALL_TOKEN)}</code>
      </p>
    </section>
  )
}

function CategoryLinks({ current }: { current: IconCategorySlug }) {
  return (
    <section className="mt-14" aria-labelledby="icon-categories">
      <h2 id="icon-categories" className="text-xl font-bold tracking-tight text-sand-900 dark:text-sand-50">Browse by category</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {ICON_CATEGORIES.filter(([slug]) => slug !== current).map(([slug, label]) => (
          <Link
            key={slug}
            href={`/icons?category=${slug}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-sand-200 px-3 py-1 text-xs font-semibold text-sand-700 transition-colors hover:border-sand-300 hover:text-sand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 dark:border-sand-800 dark:text-sand-300 dark:hover:border-sand-700 dark:hover:text-sand-50"
          >
            {label}
            <span className="font-normal text-sand-600 dark:text-sand-400">{ICON_CATEGORY_COUNTS[slug]}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
