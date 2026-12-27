'use client'

import Link from 'next/link'
import { createContext, memo, useContext, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { Check } from '@/app/_icons/icons/check'
import { Code } from '@/app/_icons/icons/code'
import { Copy } from '@/app/_icons/icons/copy'
import { Download } from '@/app/_icons/icons/download'
import { TriangleAlert } from '@/app/_icons/icons/triangle-alert'
import { useCopied } from '@/app/components/useCopied'
import { iconJsxLine } from '../_lib/constants'
import type { IconWeight } from '../_lib/icon-utils'
import { isPreview } from '../_lib/preview'
import { add3DQuery, toIconQuery } from '../_lib/settings-query'
import { ICON_DEFAULTS, stored3D, storedSettings } from '../_lib/settings-store'
import { save3DPng } from '../_lib/save-3d'
import { buildSvg } from '../_lib/svg'
import type { IconGridMeta, IconStyle } from '../_lib/types'
import { IconSvg, useLineOf3D } from './IconSvg'
import { TileIcon3D, type Depth } from './TileIcon3D'
import { useMaySave } from './useMaySave'
import { NearContext } from './useNearView'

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
  const near = useContext(NearContext)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [saving, setSaving] = useState<Saving>(null)
  // A save in progress or a failed one stays in sight after the mouse has left.
  const showActions = hovered || focused || saving !== null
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
      <NewDot own={own} />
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
      {showActions && markup && <TileActions name={icon.name} markup={markup} own={own} saving={saving} onSaving={setSaving} />}
    </div>
  )
})

// 3D is the new style, so its icons all carry the dot and the flat ones none.
function NewDot({ own }: { own: TileLook | null }) {
  return useLook(own).style === '3d' ? <i data-icon-new="" aria-hidden /> : null
}

function TileIcon({ markup, own }: { markup: string; own: TileLook | null }) {
  const { size, weight, colour, style, depth } = useLook(own)
  const line = useLineOf3D(markup, style === '3d')
  if (style === '3d' && depth !== 'none') return depth ? <TileIcon3D markup={markup} size={size} weight={weight} colour={colour} depth={depth} /> : <span data-icon-placeholder="" aria-hidden />
  return <IconSvg markup={markup} size={size} weight={weight} colour={colour} first={line} />
}

const ACTION_CLASS =
  'flex h-6 w-6 items-center justify-center rounded-full border border-sand-300 bg-sand-50 text-sand-700 shadow-sm hover:text-sand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 dark:border-sand-700 dark:bg-sand-800 dark:text-sand-300 dark:hover:text-sand-50'

function CopyAction({ label, title, text, icon: Icon }: { label: string; title: string; text: string; icon: typeof Copy }) {
  const { copied, copy } = useCopied(text)
  return (
    <button type="button" aria-label={label} title={copied ? 'Copied' : title} onClick={() => void copy()} className={ACTION_CLASS}>
      {copied ? <Check size={12} className="text-success" /> : <Icon size={12} />}
      <span aria-live="polite" className="sr-only">{copied ? 'Copied' : ''}</span>
    </button>
  )
}

const FAILED = { plan: 'Could not check your plan, try again', PNG: 'PNG download failed, try again' }
type Saving = 'saving' | keyof typeof FAILED | null

function TileActions({
  name,
  markup,
  own,
  saving,
  onSaving,
}: {
  name: string
  markup: string
  own: TileLook | null
  saving: Saving
  onSaving: Dispatch<SetStateAction<Saving>>
}) {
  const { exportSize, weight, colour, exportColour, style, depth } = useLook(own)
  const maySave = useMaySave()
  const failed = saving && saving !== 'saving' ? FAILED[saving] : null
  const save = async () => {
    if (!depth || depth === 'none' || saving === 'saving') return
    onSaving('saving')
    let step: keyof typeof FAILED = 'plan'
    try {
      if (await maySave()) {
        step = 'PNG'
        await save3DPng(name, { markup, weight, colour, gradient: depth.gradient })
      }
      onSaving(null)
    } catch {
      onSaving(step)
      setTimeout(() => onSaving((now) => (now === step ? null : now)), 6000)
    }
  }
  return (
    <div className="absolute right-1.5 top-1.5 z-20 flex gap-1">
      {/* A raster preview and a 3D icon have no SVG to copy; JSX stays, its install is gated on /r. */}
      {!isPreview(markup) && style !== '3d' && (
        <CopyAction label={`Copy ${name} SVG`} title="Copy SVG" text={buildSvg(markup, exportSize, weight, exportColour, style)} icon={Copy} />
      )}
      <CopyAction label={`Copy ${name} JSX`} title="Copy JSX" text={iconJsxLine(name, exportSize, weight, style, exportColour, { ...stored3D(), motion: null })} icon={Code} />
      {depth && depth !== 'none' && (
        <button type="button" aria-label={`Download ${name} as a 3D PNG`} title={failed ?? 'Download 3D PNG'} aria-disabled={saving === 'saving' || undefined} onClick={() => void save()} className={ACTION_CLASS}>
          {failed ? <TriangleAlert size={12} /> : <Download size={12} />}
        </button>
      )}
      {failed && <span role="alert" className="sr-only">{failed}</span>}
    </div>
  )
}
