'use client'

import Link from 'next/link'
import { createContext, memo, useContext, useRef, useState } from 'react'
import { Code } from '@/app/_icons/icons/code'
import { Copy } from '@/app/_icons/icons/copy'
import { Download } from '@/app/_icons/icons/download'
import { TriangleAlert } from '@/app/_icons/icons/triangle-alert'
import { copyText } from '@/app/components/useCopied'
import { iconJsxLine } from '../_lib/constants'
import type { IconWeight } from '../_lib/icon-utils'
import { isPreview } from '../_lib/preview'
import { add3DQuery, toIconQuery } from '../_lib/settings-query'
import { ICON_DEFAULTS, stored3D, storedSettings } from '../_lib/settings-store'
import { save3DPng } from '../_lib/save-3d'
import { buildSvg } from '../_lib/svg'
import type { IconGridMeta, IconStyle } from '../_lib/types'
import { IconSvg } from './IconSvg'
import { TileIcon3D, type Depth } from './TileIcon3D'
import { useInstallGate } from './useInstallGate'
import { useNearView } from './useNearView'

export type TileLook = {
  size: number
  weight: IconWeight
  colour: string
  // what Copy SVG and Copy JSX carry: the user's pick, null for none
  exportColour: string | null
  // the size copies carry when the tile is drawn smaller (a capped suggestion)
  exportSize: number
  style: IconStyle
  // draws the 3D style: null while its code loads, 'none' where the browser cannot
  depth?: Depth | 'none' | null
}

// A grid hands the look down here, so a slider redraws only the drawn icons.
export const TileLookContext = createContext<TileLook | null>(null)

function useLook(own: TileLook | null): TileLook {
  const shared = useContext(TileLookContext)
  const look = own ?? shared
  if (!look) throw new Error('IconTile needs a look: props or TileLookContext')
  return look
}

export const IconTile = memo(function IconTile({
  icon,
  markup,
  size,
  weight,
  colour,
  exportColour = null,
  exportSize = size,
  style,
  href = `/icons/${icon.name}`,
  liveQuery = false,
}: {
  icon: IconGridMeta
  markup: string
  size?: number
  weight?: IconWeight
  colour?: string
  exportColour?: string | null
  exportSize?: number
  style?: IconStyle
  href?: string
  // the link picks up the stored look on hover or focus, so a new tab opens in it
  liveQuery?: boolean
}) {
  const own: TileLook | null =
    size === undefined || weight === undefined || colour === undefined || style === undefined
      ? null
      : { size, weight, colour, exportColour, exportSize: exportSize ?? size, style }
  const tileRef = useRef<HTMLDivElement>(null)
  const near = useNearView(tileRef)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const showActions = hovered || focused
  const freshenHref = () => {
    if (!liveQuery) return
    const link = tileRef.current?.querySelector('a[data-icon-link]')
    const settings = storedSettings()
    link?.setAttribute('href', href + add3DQuery(toIconQuery(settings, ICON_DEFAULTS), settings.style, stored3D()))
  }

  return (
    <div
      ref={tileRef}
      data-icon-tile=""
      // Only a mouse reveals the copy buttons, so a touch tap opens the icon instead.
      onPointerEnter={(event) => {
        freshenHref()
        if (event.pointerType === 'mouse') setHovered(true)
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => {
        freshenHref()
        if (event.target.matches(':focus-visible')) setFocused(true)
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
    >
      {icon.isNew && <i data-icon-new="" role="img" aria-label="New" />}
      {/* In-app navigation keeps the section's look (lib/settings-store) and
          opens the icon page already in it; no prefetch for 800 tiles. */}
      <Link href={href} prefetch={false} data-icon-link="" aria-label={`Open ${icon.name} details`}>
        {markup && near ? (
          <TileIcon markup={markup} own={own} />
        ) : (
          <span data-icon-placeholder="" aria-hidden />
        )}
        <span data-icon-name="">{icon.name}</span>
      </Link>
      {showActions && markup && <TileActions name={icon.name} markup={markup} own={own} />}
    </div>
  )
})

function TileIcon({ markup, own }: { markup: string; own: TileLook | null }) {
  const { size, weight, colour, style, depth } = useLook(own)
  if (style === '3d' && depth !== 'none') return depth ? <TileIcon3D markup={markup} size={size} weight={weight} colour={colour} depth={depth} /> : <span data-icon-placeholder="" aria-hidden />
  return <IconSvg markup={markup} size={size} weight={weight} colour={colour} />
}

const ACTION_CLASS =
  'flex h-6 w-6 items-center justify-center rounded-full border border-sand-300 bg-sand-50 text-sand-700 shadow-sm hover:text-sand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 dark:border-sand-700 dark:bg-sand-800 dark:text-sand-300 dark:hover:text-sand-50'

function TileActions({ name, markup, own }: { name: string; markup: string; own: TileLook | null }) {
  const { exportSize, weight, colour, exportColour, style, depth } = useLook(own)
  const gate = useInstallGate(style)
  const [failed, setFailed] = useState(false)
  const save = async () => {
    if (!depth || depth === 'none') return
    setFailed(false)
    try {
      if (await gate.maySave()) await save3DPng(name, { markup, weight, colour, gradient: depth.gradient })
    } catch {
      setFailed(true)
    }
  }
  return (
    <div className="absolute right-1.5 top-1.5 z-20 flex gap-1">
      {/* A raster preview and a 3D icon have no SVG to copy; JSX stays, its install is gated on /r. */}
      {!isPreview(markup) && style !== '3d' && (
        <button
          type="button"
          aria-label={`Copy ${name} SVG`}
          title="Copy SVG"
          onClick={() => void copyText(buildSvg(markup, exportSize, weight, exportColour, style))}
          className={ACTION_CLASS}
        >
          <Copy size={12} />
        </button>
      )}
      <button
        type="button"
        aria-label={`Copy ${name} JSX`}
        title="Copy JSX"
        onClick={() => void copyText(iconJsxLine(name, exportSize, weight, style, exportColour, { ...stored3D(), motion: null }))}
        className={ACTION_CLASS}
      >
        <Code size={12} />
      </button>
      {depth && depth !== 'none' && (
        <button type="button" aria-label={`Download ${name} as a 3D PNG`} title={failed ? 'Download failed, try again' : 'Download 3D PNG'} onClick={() => void save()} className={ACTION_CLASS}>
          {failed ? <TriangleAlert size={12} /> : <Download size={12} />}
        </button>
      )}
      {failed && <span role="alert" className="sr-only">PNG download failed, try again</span>}
    </div>
  )
}
