'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { ChevronDown } from '@/app/_icons/icons/chevron-down'
import { Check } from '@/app/_icons/icons/check'
import { Code } from '@/app/_icons/icons/code'
import { Copy } from '@/app/_icons/icons/copy'
import { Download } from '@/app/_icons/icons/download'
import { FileImage } from '@/app/_icons/icons/file-image'
import { Clapperboard } from '@/app/_icons/icons/clapperboard'
import { Bot } from '@/app/_icons/icons/bot'
import { SquareTerminal } from '@/app/_icons/icons/square-terminal'
import { buttonClasses } from '@/app/components/buttonClasses'
import { copyText, useCopied } from '@/app/components/useCopied'
import { agentPrompt, iconInstallCommand, iconJsxLine } from '../_lib/constants'
import { DEFAULT_VIEW_3D, type View3D } from '../_lib/gradients'
import { iconFileName, type IconWeight } from '../_lib/icon-utils'
import { isPreview } from '../_lib/preview'
import { save3DAnimation, save3DPng } from '../_lib/save-3d'
import { saveBlob } from '../_lib/save-blob'
import { buildSvg } from '../_lib/svg'
import type { IconStyle } from '../_lib/types'
import { useInstallGate } from './useInstallGate'
import { useMaySave } from './useMaySave'

function downloadSvg(name: string, svg: string) {
  saveBlob(new Blob([svg], { type: 'image/svg+xml' }), `${name}.svg`)
}

const PNG_SIDES = [512, 1024, 2048]

async function downloadPng(name: string, svg: string, side: number) {
  const source = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const image = new Image()
    image.src = source
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = side
    const context = canvas.getContext('2d')
    if (!context) throw new Error('No canvas to draw the PNG on')
    context.drawImage(image, 0, 0, side, side)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!blob) throw new Error('The PNG could not be encoded')
    saveBlob(blob, `${name}-${side}.png`)
  } finally {
    URL.revokeObjectURL(source)
  }
}

export function ActionBar({
  name,
  markup,
  size,
  weight,
  colour,
  style,
  installToken,
  exportReady = true,
  view3D = DEFAULT_VIEW_3D,
  shownColour = colour,
  no3D = false,
}: {
  name: string
  markup: string
  size: number
  weight: IconWeight
  // the user's pick, null for none (the icon keeps the text colour)
  colour: string | null
  style: IconStyle
  installToken?: string | null
  exportReady?: boolean
  view3D?: View3D
  // the colour a plain 3D icon is drawn in: the pick, or the preview's ink
  shownColour?: string | null
  // set when this browser cannot draw 3D, so there is nothing to save
  no3D?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState<'plan' | 'PNG' | 'Animation' | null>(null)
  // how much of an animation is saved, 0 to 1
  const [saving, setSaving] = useState<number | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const menuId = useId()
  const gate = useInstallGate(style)
  const maySave = useMaySave()
  // A preview has no vector: file actions open the upgrade box, or wait while vectors load.
  const preview = isPreview(markup)
  const locked = preview && exportReady
  const waiting = preview && !locked
  const in3D = style === '3d'
  const prompt = agentPrompt(name, size, weight, style, colour, installToken, view3D)
  // The tokenless variant: copyText falls back to it when the token fetch resolves empty.
  const promptNoToken = agentPrompt(name, size, weight, style, colour, null, view3D)
  const jsx = iconJsxLine(name, size, weight, style, colour, view3D)
  const fileName = iconFileName(name, style)
  const svg = preview ? '' : buildSvg(markup, size, weight, colour, style)
  // A copy from the menu reports on the main button: the menu is closed by then.
  const [copied, setCopied] = useState(false)
  const copy = async (text: string, noTokenText?: string) => {
    if (!(await copyText(text, noTokenText))) return
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  const jsxCopy = useCopied(jsx)

  const close = () => {
    setOpen(false)
    triggerRef.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    itemRefs.current[0]?.focus()
    const outside = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener('mousedown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('mousedown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  const file = (action: () => unknown) => () => {
    if (locked) gate.askForPremium()
    else if (!preview) return action()
  }
  const look3D = { markup, weight, colour: shownColour ?? '#828285', gradient: view3D.gradient }
  const { motion } = view3D
  const save3D = async (what: 'PNG' | 'Animation', action: () => Promise<void>) => {
    if (saving !== null) return
    setFailed(null)
    setSaving(0)
    let step: typeof failed = 'plan'
    try {
      if (await maySave()) {
        step = what
        await action()
      }
    } catch {
      setFailed(step)
    } finally {
      setSaving(null)
    }
  }
  const png3D = (side?: number) => save3D('PNG', () => save3DPng(name, look3D, side))
  // drawn at its final side, so a large PNG is as sharp as the vector
  const png = (side: number) =>
    in3D ? png3D(side) : file(() => downloadPng(fileName, buildSvg(markup, side, weight, colour, style), side).catch(() => setFailed('PNG')))()
  const items = [
    { label: 'Copy for agent', icon: Bot, action: () => gate.blocked() || copy(prompt, promptNoToken) },
    { label: 'Copy install command', icon: SquareTerminal, action: () => gate.blocked() || copy(iconInstallCommand(name, style, installToken), iconInstallCommand(name, style, null)) },
    { label: 'Copy JSX', icon: Code, action: () => copy(jsx) },
    ...(in3D
      ? motion && !no3D
        ? [{ label: 'Download animation', icon: Clapperboard, action: () => save3D('Animation', () => save3DAnimation(name, look3D, motion, setSaving)) }]
        : []
      : [
          { label: 'Copy SVG', icon: Copy, action: file(() => copy(svg)), waits: true },
          { label: 'Download SVG', icon: FileImage, action: file(() => downloadSvg(fileName, svg)), waits: true },
        ]),
  ]
  const sizes = !(in3D && no3D)
  const stops = items.length + (sizes ? PNG_SIDES.length : 0)

  // Arrows stop here, natively too: the page's document listener walks icons on them.
  const onMenuKey = (event: KeyboardEvent) => {
    const index = itemRefs.current.indexOf(document.activeElement as HTMLButtonElement)
    const last = stops - 1
    const targets: Record<string, number> = {
      ArrowDown: index >= last ? 0 : index + 1,
      ArrowUp: index <= 0 ? last : index - 1,
      Home: 0,
      End: last,
    }
    if (event.key in targets) itemRefs.current[targets[event.key]]?.focus()
    // Left and Right step along the PNG sizes and do nothing elsewhere.
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const to = index + (event.key === 'ArrowRight' ? 1 : -1)
      if (index >= items.length && to >= items.length && to < stops) itemRefs.current[to]?.focus()
    } else return
    event.preventDefault()
    event.stopPropagation()
    event.nativeEvent.stopImmediatePropagation()
  }

  return (
    // On a phone the split button takes the whole first row and the two
    // secondaries share the second, half each, instead of one wrapping alone.
    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
      <div
        ref={menuRef}
        className="relative col-span-2 flex sm:inline-flex"
        onBlur={(event) => {
          if (open && event.relatedTarget && !menuRef.current?.contains(event.relatedTarget as Node)) setOpen(false)
        }}
      >
        <button
          type="button"
          onClick={() => {
            if (!gate.blocked()) void copy(prompt, promptNoToken)
          }}
          className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-l-control sm:flex-none bg-accent px-3 text-xs font-semibold text-accent-foreground transition-colors hover:bg-accent/85 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          {copied ? <Check size={14} /> : <Bot size={14} />}
          {copied ? 'Copied' : 'Copy for agent'}
        </button>
        <span aria-live="polite" className="sr-only">{copied ? 'Copied' : ''}</span>
        <button
          ref={triggerRef}
          type="button"
          aria-label="More copy and download options"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-r-control border-l border-accent-foreground/20 bg-accent text-accent-foreground transition-colors hover:bg-accent/85 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          <ChevronDown size={13} />
        </button>
        {open && (
          <div
            id={menuId}
            role="menu"
            aria-label="Copy and download options"
            onKeyDown={onMenuKey}
            className="absolute left-0 top-10 z-50 w-56 rounded-section border border-sand-200 bg-sand-50 p-1.5 shadow-2xl dark:border-sand-700 dark:bg-sand-900"
          >
            {items.map((item, index) => (
              <button
                key={item.label}
                ref={(node) => {
                  itemRefs.current[index] = node
                }}
                type="button"
                role="menuitem"
                tabIndex={-1}
                aria-disabled={'waits' in item && waiting ? true : undefined}
                onClick={() => {
                  if ('waits' in item && waiting) return
                  setFailed(null)
                  void item.action()
                  close()
                }}
                className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-left text-xs font-semibold text-sand-700 hover:bg-sand-200 hover:text-sand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:bg-transparent aria-disabled:hover:text-sand-700 dark:text-sand-300 dark:hover:bg-sand-800 dark:hover:text-sand-50 dark:aria-disabled:hover:bg-transparent dark:aria-disabled:hover:text-sand-300"
              >
                <item.icon size={15} aria-hidden />
                {item.label}
              </button>
            ))}
            {sizes && (
              <div className="flex items-center gap-2 py-1 pl-3 pr-1.5 text-xs font-semibold text-sand-700 dark:text-sand-300">
                <Download size={15} aria-hidden />
                PNG
                <span className="ml-auto flex gap-0.5">
                  {PNG_SIDES.map((side, index) => (
                    <button
                      key={side}
                      ref={(node) => {
                        itemRefs.current[items.length + index] = node
                      }}
                      type="button"
                      role="menuitem"
                      tabIndex={-1}
                      aria-label={`Download PNG, ${side} pixels`}
                      aria-disabled={!in3D && waiting ? true : undefined}
                      onClick={() => {
                        if (!in3D && waiting) return
                        setFailed(null)
                        void png(side)
                        close()
                      }}
                      className="rounded-control px-2 py-1 font-mono text-[11px] font-normal tabular-nums hover:bg-sand-200 hover:text-sand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:bg-transparent aria-disabled:hover:text-sand-700 dark:hover:bg-sand-800 dark:hover:text-sand-50 dark:aria-disabled:hover:bg-transparent dark:aria-disabled:hover:text-sand-300"
                    >
                      {side}
                    </button>
                  ))}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
      <button type="button" onClick={() => void jsxCopy.copy()} className={`h-8 ${buttonClasses({ variant: 'outline', size: 'xs' })}`}>
        {jsxCopy.copied ? <Check size={14} /> : <Code size={14} />}
        {jsxCopy.copied ? 'Copied' : 'Copy JSX'}
      </button>
      <button
        type="button"
        disabled={in3D ? no3D : preview && !locked}
        // not disabled, which would drop the keyboard's place while it saves
        aria-disabled={saving !== null || undefined}
        title={in3D ? 'Download a transparent 1024 px PNG' : undefined}
        onClick={in3D ? () => void png3D() : file(() => downloadSvg(fileName, svg))}
        className={`h-8 ${buttonClasses({ variant: 'outline', size: 'xs' })}`}
      >
        <Download size={14} />
        {in3D ? 'PNG' : 'SVG'}
      </button>
      {saving !== null && (
        <p className="col-span-2 text-xs tabular-nums text-sand-600 sm:basis-full dark:text-sand-400">
          <span role="status">Saving</span> {saving > 0 && `${Math.round(saving * 100)}%`}
        </p>
      )}
      {failed && (
        <p role="alert" className="col-span-2 text-xs text-sand-700 sm:basis-full dark:text-sand-300">
          {failed === 'plan' ? 'Could not check your plan, try again' : failed === 'PNG' ? 'PNG download failed, try again' : 'Animation download failed, try again'}
        </p>
      )}
    </div>
  )
}
