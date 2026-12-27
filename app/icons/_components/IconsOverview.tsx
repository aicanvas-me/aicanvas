'use client'

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { RotateCcw } from '@/app/_icons/icons/rotate-ccw'
import { Check } from '@/app/_icons/icons/check'
import { Copy } from '@/app/_icons/icons/copy'
import { Download } from '@/app/_icons/icons/download'
import { Search } from '@/app/_icons/icons/search'
import { SquareTerminal } from '@/app/_icons/icons/square-terminal'
import { useSession } from '@/app/components/auth/SessionProvider'
import { Breadcrumbs } from '@/app/components/Breadcrumbs'
import { PageCrumbs, useTopBarLeft } from '@/app/components/PageCrumbs'
import { CopyPage } from '@/app/components/CopyPage'
import { PAGE_TOP, PageFrame } from '@/app/_components/DesignSystemPage'
import { copyText } from '@/app/components/useCopied'
import { useInstallToken } from '@/app/_lib/useInstallToken'
import { useTheme } from '@/app/components/ThemeProvider'
import { ICON_CATEGORIES, ICON_CATEGORY_LABELS, ICON_COUNT, type IconCategorySlug } from '../_lib/categories'
import {
  ALL_ICONS_INSTALL,
  allIconsInstall,
  DARK_PREVIEW_COLOUR,
  DARK_TILE,
  FIXED_WEIGHT,
  LIGHT_PREVIEW_COLOUR,
  LIGHT_TILE,
  MASKED_INSTALL_TOKEN,
} from '../_lib/constants'
import { ALL_STYLES, HAS_3D, ICON_STYLES, ICON_WEIGHTS, PAID_STYLE_COUNT, STYLE_COUNT, takesStroke, type IconWeight } from '../_lib/icon-utils'
import { DEFAULT_VIEW_3D } from '../_lib/gradients'
import { overviewMarkdown } from '../_lib/markdown'
import { SIZE_MAX, SIZE_MIN, SIZE_MIN_3D, SIZE_STEP, sizeFor, toIconQuery } from '../_lib/settings-query'
import { saveBlob } from '../_lib/save-blob'
import { ICON_DEFAULTS, storeSettings, storedSettings } from '../_lib/settings-store'
import { RailFooter } from '@/app/components/RailFooter'
import type { IconGridMeta, IconMarkupMap, IconMeta, IconStyle } from '../_lib/types'
import { ColourControl } from './ColourControl'
import { IconTile, TileLookContext } from './IconTile'
import { GridGlow } from './LampGlow'
import { StylePicker } from './StylePicker'
import { TileParts } from './TileParts'
import { TuneSlider } from './TuneSlider'
import { use3D } from './use3D'
import { useIconVariant } from './useIconVariant'
import { useInstallGate } from './useInstallGate'

// The grid's slider stops at 64 for the flat styles; a bigger size picked on an
// icon page shows here at 64.
const GRID_MAX_SIZE = 64

let metadataRequest: Promise<IconMeta[]> | null = null

const INSTALL_PREFIX = ALL_ICONS_INSTALL.slice(0, ALL_ICONS_INSTALL.lastIndexOf(' '))

type DownloadFormat = 'svg' | 'react'

function downloadFileName(header: string | null): string {
  if (!header) return 'aicanvas-icons.zip'
  const encoded = header.match(/filename\*=UTF-8''([^;]+)/i)?.[1]
  if (encoded) {
    try {
      return decodeURIComponent(encoded.trim())
    } catch {}
  }
  return (
    header.match(/filename="([^"]+)"/i)?.[1]
    ?? header.match(/filename=([^;]+)/i)?.[1]?.trim()
    ?? 'aicanvas-icons.zip'
  )
}

function DownloadAll({
  style,
  size,
  weight,
  colour,
  category,
  askForPremium,
}: {
  style: IconStyle
  size: number
  weight: IconWeight
  colour: string | null
  category?: IconCategorySlug
  askForPremium: () => void
}) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const { user } = useSession()

  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  const download = async (what: IconStyle | typeof ALL_STYLES, format: DownloadFormat) => {
    if (busy) return
    setOpen(false)
    triggerRef.current?.focus()
    setBusy(true)
    setFailed(false)
    try {
      const response = await fetch('/api/icons/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          style: what,
          format,
          size,
          weight,
          colour,
          ...(category ? { category } : {}),
        }),
      })
      // A signed-in account read as signed out is a hiccup: it gets the retry line below.
      if (response.status === 403 || (response.status === 401 && !user)) {
        askForPremium()
        return
      }
      if (!response.ok) throw new Error('Download failed')
      saveBlob(await response.blob(), downloadFileName(response.headers.get('Content-Disposition')))
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
    <div ref={menuRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-busy={busy}
        aria-disabled={busy}
        onClick={() => !busy && setOpen((value) => !value)}
        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-accent pl-4 pr-1.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-95 aria-disabled:cursor-wait aria-disabled:opacity-70"
      >
        <Download aria-hidden className="size-4" />
        {busy ? 'Downloading...' : 'Download all'}
        {/* The premium cyan on the button's own ground: the button is ink, so the
            chip takes the opposite theme's step (700 on the light button). */}
        <span className="inline-flex h-7 items-center rounded-full bg-cyan-400/15 px-2.5 text-xs font-semibold text-cyan-400 dark:bg-cyan-700/10 dark:text-cyan-700">Premium</span>
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-12 z-50 w-48 max-w-[calc(100vw-2rem)] rounded-section border border-sand-200 bg-sand-50 p-1.5 shadow-2xl dark:border-sand-700 dark:bg-sand-900"
        >
          {[
            { what: style, label: ICON_STYLES.find(({ id }) => id === style)!.label },
            { what: ALL_STYLES, label: 'All styles' },
          ].map(({ what, label }) => (
            <div key={what} role="group" aria-label={label} className="border-sand-200 not-first:mt-1.5 not-first:border-t not-first:pt-1.5 dark:border-sand-700">
              <p aria-hidden className="px-3 pb-1 pt-1.5 text-[11px] text-sand-600 dark:text-sand-400">{label}</p>
              {(what === '3d' ? (['react'] as const) : (['svg', 'react'] as const)).map((format) => (
                <button
                  key={format}
                  type="button"
                  role="menuitem"
                  onClick={() => void download(what, format)}
                  className="flex w-full items-center justify-between rounded-control px-3 py-2 text-left text-xs font-semibold text-sand-700 transition-colors hover:bg-sand-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 dark:text-sand-300 dark:hover:bg-sand-800"
                >
                  {format === 'react' ? 'React' : format.toUpperCase()}
                  {HAS_3D && what === ALL_STYLES && format === 'svg' && <span className="font-normal text-sand-600 dark:text-sand-400">without 3D</span>}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
    {failed && !open && (
      <p role="alert" className="text-xs text-sand-700 @min-[640px]:basis-full dark:text-sand-300">
        Download failed, try again
      </p>
    )}
    </>
  )
}

export function IconsOverview({
  icons,
  lineIcons,
  loadFullLine,
  category,
}: {
  icons: IconGridMeta[]
  lineIcons: IconMarkupMap
  loadFullLine: boolean
  category?: IconCategorySlug
}) {
  const { theme } = useTheme()
  const [query, setQuery] = useState('')
  // the section's look (lib/settings-store): an icon page's picks are still set here
  const [style, setStyle] = useState<IconStyle>(() => storedSettings().style)
  const [pickedSize, setSize] = useState(() => storedSettings().size)
  const [weight, setWeight] = useState<IconWeight>(() => storedSettings().weight)
  const [colourOverride, setColourOverride] = useState<string | null>(() => storedSettings().colour)
  const [metadata, setMetadata] = useState<IconMeta[] | null>(null)
  const [installCopied, setInstallCopied] = useState(false)
  const colour = colourOverride ?? (theme === 'dark' ? DARK_PREVIEW_COLOUR : LIGHT_PREVIEW_COLOUR)
  const in3D = style === '3d'
  const [minSize, maxSize] = in3D ? [SIZE_MIN_3D, SIZE_MAX] : [SIZE_MIN, GRID_MAX_SIZE]
  const size = Math.min(sizeFor(style, pickedSize), maxSize)
  const { restore, gradient, setGradient, engine, depth, loading: loading3D, unsupported, flatNote, startWave } = use3D(in3D, theme === 'dark')
  const { data, loading } = useIconVariant(lineIcons, style, loadFullLine)
  const installToken = useInstallToken()
  const gate = useInstallGate(style)
  const styleLabel = ICON_STYLES.find((entry) => entry.id === style)!.label
  const installShown = allIconsInstall(style, !gate.masked && installToken ? MASKED_INSTALL_TOKEN : null)
  const loadMetadata = useCallback(() => {
    metadataRequest ??= fetch('/icons/icon-data')
      .then((response) => {
        if (!response.ok) throw new Error('Could not load icon metadata')
        return response.json() as Promise<IconMeta[]>
      })
      .catch((error: unknown) => {
        metadataRequest = null
        throw error
      })
    void metadataRequest.then(setMetadata).catch(() => {})
  }, [])
  const metadataByName = useMemo(
    () => new Map((metadata ?? []).map((icon) => [icon.name, icon])),
    [metadata],
  )
  const normalizedQuery = query.trim().toLowerCase()
  const visible = useMemo(() => {
    // Every word has to match, so "Arrow Right" finds arrow-right.
    const words = normalizedQuery.split(/\s+/).filter(Boolean)
    return icons.filter((icon) => {
      const texts = [icon.name, ...(metadataByName.get(icon.name)?.tags ?? [])].map((text) => text.toLowerCase())
      return words.every((word) => texts.some((text) => text.includes(word)))
    })
  }, [icons, metadataByName, normalizedQuery])
  const grouped = useMemo(
    () =>
      ICON_CATEGORIES.map(([slug, label]) => ({
        slug,
        label,
        icons: visible.filter((icon) => icon.category === slug),
      })).filter((group) => group.icons.length > 0),
    [visible],
  )
  const categoryLabel = category ? ICON_CATEGORY_LABELS[category] : undefined
  const heading = categoryLabel ? `${categoryLabel} icons` : 'Icons'
  const lead = categoryLabel
    ? `Browse ${icons.length} ${categoryLabel} icons in ${STYLE_COUNT} styles.`
    : `Drawn on one 24 px grid, in ${STYLE_COUNT} styles. Line is free with a one-line credit in the code, the other ${PAID_STYLE_COUNT} come with Premium.`
  const categoryCrumbs = useMemo(
    () =>
      categoryLabel ? (
        <Breadcrumbs crumbs={[{ label: 'Icons', href: '/icons' }, { label: categoryLabel }]} />
      ) : null,
    [categoryLabel],
  )
  useTopBarLeft(categoryCrumbs)

  const searchRef = useRef<HTMLInputElement>(null)
  const settingsQuery = toIconQuery({ style, size: pickedSize, weight, colour: colourOverride }, ICON_DEFAULTS)
  const isDefault = !query && settingsQuery === '' && gradient === DEFAULT_VIEW_3D.gradient
  useEffect(() => {
    storeSettings({ style, size: pickedSize, weight, colour: colourOverride })
  }, [style, pickedSize, weight, colourOverride])

  // "/" jumps to search from anywhere on the page, unless something else
  // already takes typing.
  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
      event.preventDefault()
      searchRef.current?.focus()
    }
    document.addEventListener('keydown', focusSearch)
    return () => document.removeEventListener('keydown', focusSearch)
  }, [])

  const reset = () => {
    setQuery('')
    setStyle(ICON_DEFAULTS.style)
    setSize(ICON_DEFAULTS.size)
    setWeight(ICON_DEFAULTS.weight)
    setColourOverride(ICON_DEFAULTS.colour)
    restore(DEFAULT_VIEW_3D)
  }

  const pickStyle = (next: IconStyle, segment: HTMLElement) => {
    if (next === '3d') {
      const box = segment.getBoundingClientRect()
      startWave(box.left + box.width / 2, box.bottom)
    }
    setStyle(next)
  }

  const copyInstall = async () => {
    if (gate.blocked()) return
    const ok = await copyText(allIconsInstall(style, installToken))
    if (!ok) return
    setInstallCopied(true)
    setTimeout(() => setInstallCopied(false), 2000)
  }

  // The sliders move at once; the tiles follow deferred, so dragging stays smooth.
  const gridSize = useDeferredValue(size)
  const gridWeight = useDeferredValue(weight)
  const gridColour = useDeferredValue(colour)
  // A style switch redraws every tile, so art and style defer together as one pair.
  const variant = useMemo(() => ({ data, style }), [data, style])
  const gridVariant = useDeferredValue(variant)
  const gridLook = useMemo(
    () => ({
      size: gridSize,
      weight: gridWeight,
      colour: gridColour,
      exportColour: colourOverride,
      exportSize: gridSize,
      style: gridVariant.style,
      depth: gridVariant.style === '3d' ? depth : null,
    }),
    [gridSize, gridWeight, gridColour, colourOverride, gridVariant.style, depth],
  )
  const grid = useMemo(
    () => (
      visible.length > 0 ? (
          <div className="mt-8 space-y-8">
            {grouped.map((group) => (
              <section key={group.slug} aria-labelledby={`icons-${group.slug}`}>
                <h2 id={`icons-${group.slug}`} className="mb-3 text-sm font-bold text-sand-900 dark:text-sand-50">
                  {group.label}
                  <span className="ml-2 font-normal text-sand-600 dark:text-sand-400">{group.icons.length}</span>
                </h2>
                <TileParts>
                  {group.icons.map((icon) => (
                    <IconTile
                      key={icon.name}
                      icon={icon}
                      markup={gridVariant.data[icon.name] ?? lineIcons[icon.name] ?? ''}
                      liveQuery
                    />
                  ))}
                </TileParts>
              </section>
            ))}
          </div>
        ) : (
          <div className="mt-20 text-center">
            <p className="text-lg font-bold text-sand-900 dark:text-sand-50">No icons found</p>
            <p className="mt-1 text-sm text-sand-600 dark:text-sand-400">Try another name or tag.</p>
          </div>
        )
    ),
    [visible.length, grouped, gridVariant.data, lineIcons],
  )

  return (
    <>
    {/* shrink-0: in the flex scroll column a shrinking main clipped its own
        bottom padding. */}
    <main className="min-h-full shrink-0 bg-sand-50 pb-20 dark:bg-sand-950">
      {/* The design-system pages' frame, so the title and the grid start on the
          same edge as /components and every system page beside the rail. */}
      <PageFrame className={PAGE_TOP}>
        <PageCrumbs />
        <CopyPage markdown={overviewMarkdown()} markdownHref="/icons/md" />
        <header>
          <h1 className="text-4xl font-extrabold tracking-tight text-sand-900 dark:text-sand-50">{heading}</h1>
          <p className="mt-2 text-base text-sand-700 dark:text-sand-300">{lead}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-sand-600 dark:text-sand-400">
            <span><strong className="font-bold text-sand-900 dark:text-sand-50">{icons.length}</strong> icons</span>
            <span><strong className="font-bold text-sand-900 dark:text-sand-50">{ICON_STYLES.length}</strong> styles</span>
            <span><strong className="font-bold text-sand-900 dark:text-sand-50">{ICON_CATEGORIES.length}</strong> categories</span>
            {/* The key to the purple dot every 3D icon carries in the grid. */}
            {in3D && (
              <span className="inline-flex items-center gap-1.5">
                <i aria-hidden className="size-1.5 rounded-full bg-new" />
                <span><strong className="font-bold text-sand-900 dark:text-sand-50">{icons.length}</strong> new</span>
              </span>
            )}
          </div>
          {/* The install row shares the toolbar's edges and its 40px height, and
              its terminal glyph sits on the search glyph's line below. */}
          <div className="@container mt-6">
            <div className="flex flex-col gap-2 @min-[640px]:flex-row @min-[640px]:flex-wrap @min-[640px]:items-center">
              <button
                type="button"
                onClick={() => void copyInstall()}
                aria-label={`Copy the install command for every ${styleLabel} icon${gate.masked ? ', Premium' : ''}`}
                title={installShown}
                className="group inline-flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-sand-200 bg-sand-100 pl-6 pr-1 text-left transition-colors hover:border-sand-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 dark:border-sand-800 dark:bg-sand-900 dark:hover:border-sand-700"
              >
                <SquareTerminal aria-hidden className="size-4 shrink-0 text-sand-600 dark:text-sand-400" />
                <span className="min-w-0 flex-1 truncate font-mono text-xs">
                  {/* The registry item is the part worth reading; where the row is
                      narrow it is all that shows, and the copy is still the whole command. */}
                  <span className="hidden text-sand-600 @min-[800px]:inline dark:text-sand-400">{INSTALL_PREFIX} </span>
                  <span className="text-sand-900 dark:text-sand-50">{installShown.slice(INSTALL_PREFIX.length + 1)}</span>
                </span>
                <span className="hidden shrink-0 text-xs text-sand-600 dark:text-sand-400 @min-[560px]:inline">{styleLabel} · {ICON_COUNT} icons</span>
                {gate.masked && (
                  <span className="inline-flex h-7 shrink-0 items-center rounded-full bg-premium/10 px-2.5 text-xs font-semibold text-premium">Premium</span>
                )}
                <span className="inline-flex size-8 shrink-0 items-center justify-center gap-1.5 rounded-full text-xs font-semibold text-sand-700 transition-colors group-hover:bg-sand-200 group-hover:text-sand-900 sm:w-auto sm:px-3 dark:text-sand-300 dark:group-hover:bg-sand-800 dark:group-hover:text-sand-50">
                  {installCopied ? (
                    <Check aria-hidden className="size-3.5 text-success" />
                  ) : (
                    <Copy aria-hidden className="size-3.5" />
                  )}
                  <span className="hidden sm:inline">{installCopied ? 'Copied' : 'Copy'}</span>
                </span>
                <span aria-live="polite" className="sr-only">
                  {installCopied ? 'Install command copied' : ''}
                </span>
              </button>
              <DownloadAll
                style={style}
                size={size}
                weight={weight}
                colour={colourOverride}
                category={category}
                askForPremium={gate.askForPremium}
              />
            </div>
          </div>
        </header>

        {/* One panel in two bands: find (search, style) over tune (size,
            weight, colour, reset). Its controls are wells set into
            the panel, and every width answers to the panel itself, because the
            rail beside the page makes viewport breakpoints lie. */}
        <div className="relative z-30 mt-3 sm:sticky sm:top-2">
        {/* The page's own colour over the gap above the stuck panel and behind its
            round corners, so no row of icons shows through there. */}
        <div aria-hidden className="absolute -inset-x-1 -top-2 hidden h-8 bg-sand-50 sm:block dark:bg-sand-950" />
        <section
          aria-label="Icon filters"
          className="@container relative rounded-section border border-sand-200 bg-sand-100 shadow-[0_1px_2px_rgba(14,14,15,0.04),0_8px_24px_rgba(14,14,15,0.06)] dark:border-sand-800 dark:bg-sand-900 dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_12px_32px_rgba(0,0,0,0.45)]"
        >
          <div className="flex flex-col gap-2 p-2 @min-[760px]:flex-row @min-[760px]:items-center">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search icons</span>
              <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-sand-600 dark:text-sand-400" />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  if (event.target.value) loadMetadata()
                }}
                placeholder={`Search ${category ? icons.length : ICON_COUNT} icons by name or tag`}
                aria-keyshortcuts="/"
                className="[&::-webkit-search-cancel-button]:grayscale h-10 w-full rounded-full border border-sand-200 bg-sand-50 pl-10 pr-4 text-sm text-sand-900 outline-none transition-colors placeholder:text-sand-600 focus:border-sand-400 focus-visible:ring-2 focus-visible:ring-accent/40 @min-[480px]:pr-12 dark:border-sand-800 dark:bg-sand-950 dark:text-sand-50 dark:placeholder:text-sand-400 dark:focus:border-sand-600"
              />
              {!query && (
                <kbd
                  aria-hidden
                  className="pointer-events-none absolute right-2 top-1/2 hidden h-6 -translate-y-1/2 items-center rounded-chip border border-sand-300 px-2 font-mono text-[11px] text-sand-600 @min-[480px]:inline-flex dark:border-sand-700 dark:text-sand-400"
                >
                  /
                </kbd>
              )}
            </label>
            <StylePicker value={style} onChange={pickStyle} loading={loading || loading3D} no3D={unsupported} />
          </div>
          <div aria-hidden className="h-px bg-sand-200 dark:bg-sand-800" />
          <div className="relative grid grid-cols-1 gap-2 p-2 @min-[480px]:grid-cols-2 @min-[640px]:flex @min-[640px]:items-center">
            <TuneSlider
              label="Size"
              value={size}
              onChange={setSize}
              min={minSize}
              max={maxSize}
              step={SIZE_STEP}
              format={(value) => `${value}px`}
              valueText={(value) => `${value} pixels`}
              className="@min-[640px]:flex-1"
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
              className="@min-[640px]:flex-1"
            />
            <span aria-hidden className="mx-1 hidden h-5 w-px shrink-0 bg-sand-300 @min-[640px]:block dark:bg-sand-700" />
            <div className="col-span-full flex items-center gap-1 @min-[640px]:contents">
              <ColourControl
                value={colourOverride}
                resolved={colour}
                onChange={(next) => {
                  setColourOverride(next)
                  if (in3D) setGradient(null)
                }}
                gradient={in3D ? gradient : null}
                onGradient={in3D ? setGradient : undefined}
                background={theme === 'dark' ? DARK_TILE : LIGHT_TILE}
                className="@min-[640px]:relative"
              />
              <button
                type="button"
                onClick={reset}
                disabled={isDefault}
                aria-label="Reset icon controls"
                title="Reset"
                className="ml-auto inline-flex size-8 shrink-0 items-center justify-center rounded-full text-sand-600 transition-colors hover:bg-sand-200 hover:text-sand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:pointer-events-none disabled:opacity-40 dark:text-sand-400 dark:hover:bg-sand-800 dark:hover:text-sand-50 @min-[640px]:ml-0"
              >
                <RotateCcw aria-hidden className="size-4" />
              </button>
            </div>
          </div>
          <p className="px-4 pb-3 text-xs font-normal text-sand-600 dark:text-sand-400">
            {in3D && flatNote ? (
              flatNote
            ) : in3D ? (
              <>
                In code, set size, weight and gradient on each icon.
                <span className="hidden [@media(hover:hover)]:inline"> Hover one to download it as a PNG.</span>
              </>
            ) : (
              'Size, weight and colour apply to SVG downloads. In code, set them on each icon.'
            )}
          </p>
        </section>
        </div>

        <div data-lamp-area="" className="relative isolate">
          <TileLookContext.Provider value={gridLook}>{grid}</TileLookContext.Provider>
          {in3D && engine && <GridGlow lamp={engine.gridLamp()} dark={theme === 'dark'} />}
        </div>
      </PageFrame>
    </main>
    <RailFooter />
    </>
  )
}
