// Inside the skill: the tools it ships, as a bento in the home page's frame (cells split
// by hairlines, a quiet picture fading into the page, the claim below). Server-safe.

import type { CSSProperties, ReactNode } from 'react'
import { Check } from '@/app/_icons/icons/check'
import { Clock } from '@/app/_icons/icons/clock'
import { File } from '@/app/_icons/icons/file'
import { FileCheck } from '@/app/_icons/icons/file-check'
import { FileCheckDuotone } from '@/app/_icons/icons/file-check-duotone'
import { FileCheckSolid } from '@/app/_icons/icons/file-check-solid'
import { FileCheckSolidDuotone } from '@/app/_icons/icons/file-check-solid-duotone'
import { FolderOpen } from '@/app/_icons/icons/folder-open'
import { Lock } from '@/app/_icons/icons/lock'
import { Search } from '@/app/_icons/icons/search'
import { SectionHead } from '../../../components/PageKit'
import { Reveal } from '../../../home/Reveal'
import { FileClock } from '../FileClock'

const TITLE = 'text-base font-semibold text-sand-900 dark:text-sand-50'
const BODY = 'mt-2 text-[15px] leading-relaxed text-sand-600 dark:text-sand-400'
const PANEL = 'rounded-card border border-sand-200 bg-sand-100/70 dark:border-sand-800 dark:bg-sand-900/60'
const MUTED = 'text-sand-600 dark:text-sand-400'
const STRONG = 'text-sand-900 dark:text-sand-100'
const MONO = 'font-mono text-[12px] leading-relaxed'
const TILE = 'flex shrink-0 items-center justify-center rounded-[12px] border border-sand-200 bg-sand-50 dark:border-sand-800 dark:bg-sand-950'

const FADE_RIGHT_BOTTOM =
  '[mask-image:linear-gradient(to_right,#000_50%,transparent_96%),linear-gradient(to_bottom,#000_45%,transparent_96%)] [mask-composite:intersect]'
const FADE_BOTTOM = '[mask-image:linear-gradient(to_bottom,#000_40%,transparent_96%)]'
const FADE_MIDDLE = '[mask-image:radial-gradient(ellipse_62%_68%_at_50%_50%,#000_35%,transparent_100%)]'

function Cell({
  title,
  tool,
  children,
  art,
  fade,
  span = '',
  delay = 0,
}: {
  title: string
  tool: string
  children: ReactNode
  art: ReactNode
  fade: string
  span?: string
  delay?: number
}) {
  return (
    <div className={`bg-sand-50 dark:bg-sand-950 ${span}`}>
      <Reveal y={12} delay={delay} className="flex h-full flex-col">
        <div aria-hidden className={`relative h-56 overflow-hidden sm:h-64 ${fade}`}>
          {art}
        </div>
        <div className="mt-auto max-w-md px-6 pb-7 pt-2 sm:px-8 sm:pb-8">
          <h3 className="flex items-baseline gap-2.5">
            <span className={TITLE}>{title}</span>
            <span className={`rounded-chip border border-sand-200 px-1.5 dark:border-sand-800 ${MONO} ${MUTED}`}>{tool}</span>
          </h3>
          <p className={BODY}>{children}</p>
        </div>
      </Reveal>
    </div>
  )
}

function SearchArt() {
  const rows: [ReactNode, string, string][] = [
    [<FileCheck key="a" size={18} />, 'file-check', 'approved'],
    [<FileClock key="p" size={18} />, 'file + clock', 'pending: build it'],
    [<span key="s" className="h-4 w-4 rounded-[4px] border border-dashed border-current opacity-60" />, 'wax seal', 'not in the library: draw it'],
  ]
  return (
    <div className="absolute -right-10 left-6 top-10 sm:left-10 sm:top-12">
      <div className={`flex items-center gap-2 px-4 py-2.5 ${PANEL} ${MONO} ${STRONG}`}>
        <Search size={14} className={MUTED} />
        approved, pending, sealed
      </div>
      <div className={`mt-2 space-y-1.5 p-2 ${PANEL}`}>
        {rows.map(([icon, name, note]) => (
          <div key={name} className="flex items-center gap-3 rounded-control px-2 py-1.5">
            <span className={`${TILE} h-9 w-9 ${STRONG}`}>{icon}</span>
            <span className={`${MONO} ${STRONG}`}>{name}</span>
            <span className={`${MONO} ${MUTED}`}>{note}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function BuildArt() {
  const tile = (icon: ReactNode, on = false) => (
    <span className={`${TILE} h-14 w-14 ${on ? 'shadow-sm ' + STRONG : MUTED}`}>{icon}</span>
  )
  return (
    <div className={`absolute inset-0 flex items-center justify-center gap-2.5 ${MUTED}`}>
      {tile(<File size={26} />)}
      <span className="text-lg font-semibold">+</span>
      {tile(<Clock size={26} />)}
      <span className="text-lg font-semibold">=</span>
      {tile(<FileClock size={26} />, true)}
    </div>
  )
}

const GRID: CSSProperties = {
  backgroundImage:
    'linear-gradient(to right, color-mix(in srgb, currentColor 9%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, currentColor 9%, transparent) 1px, transparent 1px)',
  backgroundSize: '8px 8px',
}

function DrawArt() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className={`relative h-48 w-48 rounded-card border border-sand-200 dark:border-sand-800 ${STRONG}`} style={GRID}>
        <FolderOpen size={192} weight="thin" className="absolute inset-0" />
      </div>
    </div>
  )
}

function StylesArt() {
  return (
    <div className={`absolute inset-0 flex items-center justify-center gap-3 ${STRONG}`}>
      {[FileCheck, FileCheckDuotone, FileCheckSolid, FileCheckSolidDuotone].map((I, i) => (
        <span key={i} className={`${TILE} h-14 w-14`}>
          <I size={26} />
        </span>
      ))}
    </div>
  )
}

function CheckArt() {
  const pane = (cls: string) => (
    <div className={`flex items-end gap-3 rounded-card px-4 py-3 ${cls}`}>
      {[16, 24, 36].map((px) => (
        <FileClock key={px} size={px} />
      ))}
    </div>
  )
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
      {pane('bg-sand-50 text-sand-900 ring-1 ring-sand-200')}
      {pane('bg-sand-950 text-sand-50 ring-1 ring-sand-800')}
    </div>
  )
}

function PageArt() {
  return (
    <div className={`absolute -right-6 left-6 top-10 overflow-hidden sm:left-8 ${PANEL}`}>
      <div className="flex gap-1.5 border-b border-sand-200 px-3 py-2 dark:border-sand-800">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-2 w-2 rounded-full bg-sand-300 dark:bg-sand-700" />
        ))}
      </div>
      <div className="space-y-2 p-3">
        <p className={`${MONO} ${MUTED}`}>pending</p>
        {[0.5, 0.42].map((s, i) => (
          <div
            key={s}
            className={`flex items-center gap-3 rounded-control px-2 py-1.5 ${i === 1 ? 'ring-1 ring-sand-400 dark:ring-sand-600' : ''} ${STRONG}`}
          >
            <span className={`w-14 ${MONO} ${MUTED}`}>option {i + 1}</span>
            <FileClock size={16} s={s} />
            <FileClock size={24} s={s} />
            <FileClock size={36} s={s} />
            {i === 1 && <Check size={14} className="ml-auto text-success" />}
          </div>
        ))}
      </div>
    </div>
  )
}

function AddArt() {
  const rows: [string, string, boolean][] = [
    ['file-check.tsx', 'added', true],
    ['file-clock.tsx', 'added', true],
    ['archive.tsx', 'yours, kept', false],
  ]
  return (
    <div className="absolute -right-10 left-6 top-10 grid gap-2 sm:left-10 sm:top-12 sm:grid-cols-2">
      <div className={`p-4 ${PANEL} ${MONO}`}>
        <p className={MUTED}>src/components/icons/</p>
        {rows.map(([file, note, added]) => (
          <p key={file} className="mt-1 flex items-center gap-2 pl-3">
            {added ? <Check size={12} className="text-success" /> : <Lock size={12} className={MUTED} />}
            <span className={STRONG}>{file}</span>
            <span className={`ml-auto ${MUTED}`}>{note}</span>
          </p>
        ))}
      </div>
      <div className={`p-4 ${PANEL} ${MONO}`}>
        <p className={MUTED}>contracts.tsx</p>
        <p className={`mt-1 ${STRONG}`}>{'<FileCheck size={20} weight="bold" />'}</p>
        <p className={`mt-3 flex items-end gap-3 ${STRONG}`}>
          <FileCheck size={20} weight="bold" />
          <FileCheck size={28} weight="light" />
        </p>
      </div>
    </div>
  )
}

export function Tools() {
  return (
    <section aria-labelledby="icons-tools" className="mx-auto mt-20 max-w-6xl sm:mt-32">
      <SectionHead
        id="icons-tools"
        eyebrow="Inside the skill"
        title="Not just instructions. Real tools."
        sub="Most skills are one page of text. AI Canvas Icons ships the library with the tools your agent runs on your machine: to search it, build and draw on its grid, check the result, show you the options and add the ones you pick."
      />
      <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-section border border-sand-200 bg-sand-200 md:grid-cols-2 lg:grid-cols-3 dark:border-sand-800 dark:bg-sand-800">
        <Cell span="md:col-span-2" title="Search" tool="find" art={<SearchArt />} fade={FADE_RIGHT_BOTTOM}>
          Searches the 1,000+ library icons by name, meaning and parts, and says plainly when a picture is not there.
        </Cell>
        <Cell title="Build" tool="recipes" art={<BuildArt />} fade={FADE_MIDDLE} delay={0.06}>
          Joins library parts the proven way: a file and a clock become a pending file, cut and placed like the library&apos;s own.
        </Cell>

        <Cell title="Draw" tool="helpers" art={<DrawArt />} fade={FADE_BOTTOM}>
          Rulers for the 24-unit grid: smooth corners, circles and curves, plus every library part to import.
        </Cell>
        <Cell title="Four styles" tool="build" art={<StylesArt />} fade={FADE_MIDDLE} delay={0.06}>
          One line drawing in; duotone, solid and solid duotone out, in seconds.
        </Cell>
        <Cell title="Check" tool="check + sheet" art={<CheckArt />} fade={FADE_MIDDLE} delay={0.12}>
          Measures the geometry and the pixels, then renders the icon at 16 and 24 px, light and dark, for your agent to look at.
        </Cell>

        <Cell title="Your page" tool="page" art={<PageArt />} fade={FADE_RIGHT_BOTTOM}>
          Every option at 16, 24 and 48 px, light and dark, on one page. Nothing is added before you pick.
        </Cell>
        <Cell span="lg:col-span-2" title="Add" tool="export" art={<AddArt />} fade={FADE_RIGHT_BOTTOM} delay={0.06}>
          React components or SVG files in your icons folder, at any size and in five stroke weights. A file you changed is never overwritten.
        </Cell>
      </div>
    </section>
  )
}
