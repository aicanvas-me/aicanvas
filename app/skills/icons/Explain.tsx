'use client'

import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { SectionHead } from '../../components/PageKit'
import { StageLight } from '../../components/StageLight'
import { Reveal } from '../../home/Reveal'
import { Activity } from '@/app/_icons/icons/activity'
import { Archive } from '@/app/_icons/icons/archive'
import { Bell } from '@/app/_icons/icons/bell'
import { Bookmark } from '@/app/_icons/icons/bookmark'
import { Box } from '@/app/_icons/icons/box'
import { Calendar } from '@/app/_icons/icons/calendar'
import { CalendarX } from '@/app/_icons/icons/calendar-x'
import { ChartPie } from '@/app/_icons/icons/chart-pie'
import { Check } from '@/app/_icons/icons/check'
import { Clock } from '@/app/_icons/icons/clock'
import { Cloud } from '@/app/_icons/icons/cloud'
import { Compass } from '@/app/_icons/icons/compass'
import { CreditCard } from '@/app/_icons/icons/credit-card'
import { Database } from '@/app/_icons/icons/database'
import { Download } from '@/app/_icons/icons/download'
import { Eye } from '@/app/_icons/icons/eye'
import { File } from '@/app/_icons/icons/file'
import { FileCheck } from '@/app/_icons/icons/file-check'
import { FileCheckDuotone } from '@/app/_icons/icons/file-check-duotone'
import { FileCheckSolid } from '@/app/_icons/icons/file-check-solid'
import { FileCheckSolidDuotone } from '@/app/_icons/icons/file-check-solid-duotone'
import { FileImage } from '@/app/_icons/icons/file-image'
import { FileText } from '@/app/_icons/icons/file-text'
import { Flag } from '@/app/_icons/icons/flag'
import { Folder } from '@/app/_icons/icons/folder'
import { FolderClock } from '@/app/_icons/icons/folder-clock'
import { Gear } from '@/app/_icons/icons/gear'
import { Globe } from '@/app/_icons/icons/globe'
import { Heart } from '@/app/_icons/icons/heart'
import { House } from '@/app/_icons/icons/house'
import { Key } from '@/app/_icons/icons/key'
import { Layers } from '@/app/_icons/icons/layers'
import { Lightbulb } from '@/app/_icons/icons/lightbulb'
import { Lock } from '@/app/_icons/icons/lock'
import { Mail } from '@/app/_icons/icons/mail'
import { MapPin } from '@/app/_icons/icons/map-pin'
import { Megaphone } from '@/app/_icons/icons/megaphone'
import { Mic } from '@/app/_icons/icons/mic'
import { Package } from '@/app/_icons/icons/package'
import { Palette } from '@/app/_icons/icons/palette'
import { Rocket } from '@/app/_icons/icons/rocket'
import { Search } from '@/app/_icons/icons/search'
import { Send } from '@/app/_icons/icons/send'
import { Share } from '@/app/_icons/icons/share'
import { ShieldCheck } from '@/app/_icons/icons/shield-check'
import { Star } from '@/app/_icons/icons/star'
import { Tag } from '@/app/_icons/icons/tag'
import { User } from '@/app/_icons/icons/user'

const EASE = [0.16, 1, 0.3, 1] as const
const MONO = 'font-mono text-[12px] leading-relaxed'
const DIM = 'text-sand-600 dark:text-sand-400'
const INK = 'text-sand-900 dark:text-sand-50'
const CARD = 'rounded-card border border-sand-200 bg-sand-100 dark:border-sand-800 dark:bg-sand-900'

// ---- the pictures, all drawn from real library icons ----

// The skill's file-clock: the file one unit left and cut round the corner, the clock at `s` on it.
function FileClock({ size = 24, s = 0.5 }: { size?: number; s?: number }) {
  const u = size / 24
  const c = 21 - 9 * s
  const hole = (9 * s + 1.75) * u
  const mask = `radial-gradient(circle at ${(c + 1) * u}px ${c * u}px, transparent ${hole}px, #000 ${hole + 0.5}px)`
  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      <span className="absolute inset-0" style={{ transform: `translateX(${-u}px)`, maskImage: mask, WebkitMaskImage: mask }}>
        <File size={size} />
      </span>
      <span
        className="absolute"
        style={{ left: (c - 12 * s) * u, top: (c - 12 * s) * u, '--aic-icon-stroke': 1.515 / s } as CSSProperties}
      >
        <Clock size={size * s} />
      </span>
    </span>
  )
}

function Tile({ children, on = false, size = 'h-14 w-14' }: { children: ReactNode; on?: boolean; size?: string }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-[14px] border ${size} ${
        on
          ? 'border-sand-300 bg-sand-50 text-sand-900 shadow-sm dark:border-sand-600 dark:bg-sand-800 dark:text-sand-50'
          : 'border-sand-200 bg-sand-50 text-sand-700 dark:border-sand-800 dark:bg-sand-950 dark:text-sand-300'
      }`}
    >
      {children}
    </span>
  )
}

function Labeled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="flex flex-col items-center gap-1.5">
      {children}
      <span className={`${MONO} ${DIM}`}>{label}</span>
    </span>
  )
}

const Op = ({ children }: { children: ReactNode }) => <span className={`pb-6 text-lg font-semibold ${DIM}`}>{children}</span>

function SearchPic() {
  return (
    <div className="w-full max-w-[250px] space-y-2">
      <div className={`flex items-center gap-2 rounded-full border border-sand-200 bg-sand-50 px-3 py-1.5 dark:border-sand-800 dark:bg-sand-950 ${MONO} ${INK}`}>
        <Search size={14} className={DIM} />
        approved document
      </div>
      <div className="flex items-center gap-3 rounded-[14px] border border-sand-200 bg-sand-50 p-2 dark:border-sand-800 dark:bg-sand-950">
        <Tile on size="h-10 w-10">
          <FileCheck size={22} />
        </Tile>
        <div className="min-w-0">
          <p className={`${MONO} ${INK}`}>file-check</p>
          <p className={`${MONO} ${DIM}`}>in the library</p>
        </div>
        <Check size={16} className="ml-auto mr-1 text-success" />
      </div>
    </div>
  )
}

function BuildPic() {
  return (
    <div className="flex items-end gap-2.5">
      <Labeled label="file">
        <Tile>
          <File size={26} />
        </Tile>
      </Labeled>
      <Op>+</Op>
      <Labeled label="clock">
        <Tile>
          <Clock size={26} />
        </Tile>
      </Labeled>
      <Op>=</Op>
      <Labeled label="file-clock">
        <Tile on>
          <FileClock size={26} />
        </Tile>
      </Labeled>
    </div>
  )
}

function SizesPic() {
  return (
    <div className={`flex items-end gap-6 ${INK}`}>
      {[48, 24, 16].map((px) => (
        <Labeled key={px} label={`${px} px`}>
          <span className="flex h-12 items-end">
            <FileClock size={px} />
          </span>
        </Labeled>
      ))}
    </div>
  )
}

// The review page: both options at three sizes, once on light and once on dark.
function SheetPic() {
  const pane = (cls: string) => (
    <div className={`space-y-2 rounded-[12px] p-2.5 ${cls}`}>
      {[0.5, 0.42].map((s, i) => (
        <div key={s} className="flex items-center gap-2">
          <span className="w-3 font-mono text-[10px] opacity-60">{i + 1}</span>
          <FileClock size={16} s={s} />
          <FileClock size={24} s={s} />
          <FileClock size={36} s={s} />
        </div>
      ))}
    </div>
  )
  return (
    <div className="flex gap-2 rounded-[16px] border border-sand-200 bg-sand-50 p-2 dark:border-sand-800 dark:bg-sand-950">
      {pane('bg-sand-50 text-sand-900 ring-1 ring-sand-200')}
      {pane('bg-sand-950 text-sand-50')}
    </div>
  )
}

function AddPic() {
  const rows: [string, string, boolean][] = [
    ['file-clock.tsx', 'added', true],
    ['file-check.tsx', 'added', true],
    ['archive.tsx', 'yours, kept', false],
  ]
  return (
    <div className="w-full max-w-[260px] rounded-[14px] border border-sand-200 bg-sand-50 p-3 dark:border-sand-800 dark:bg-sand-950">
      <p className={`${MONO} ${DIM}`}>src/components/icons/</p>
      {rows.map(([file, note, added]) => (
        <p key={file} className={`flex items-center gap-2 pl-3 ${MONO}`}>
          {added ? <Check size={12} className="text-success" /> : <Lock size={12} className={DIM} />}
          <span className={INK}>{file}</span>
          <span className={`ml-auto ${DIM}`}>{note}</span>
        </p>
      ))}
    </div>
  )
}

function RecordPic() {
  const rows: [string, ReactNode, string][] = [
    ['pending', <FileClock key="c" size={16} />, 'file-clock'],
    ['approved', <FileCheck key="k" size={16} />, 'file-check'],
    ['expired', <CalendarX key="x" size={16} />, 'calendar-x'],
  ]
  return (
    <div className="w-full max-w-[260px] rounded-[14px] border border-sand-200 bg-sand-50 p-3 dark:border-sand-800 dark:bg-sand-950">
      <p className={`${MONO} ${DIM}`}>.aicanvas-icons.json</p>
      {rows.map(([meaning, icon, name]) => (
        <p key={meaning} className={`mt-1 flex items-center gap-2 ${MONO}`}>
          <span className={`w-16 ${INK}`}>{meaning}</span>
          <span className={INK}>{icon}</span>
          <span className={DIM}>{name}</span>
        </p>
      ))}
    </div>
  )
}

const WALL = [
  Activity, Archive, Bell, Bookmark, Box, Calendar, ChartPie, Cloud,
  Compass, CreditCard, Database, Download, Eye, FileImage, FileText, Flag,
  Folder, Gear, Globe, Heart, House, Key, Layers, Lightbulb,
  Mail, MapPin, Megaphone, Mic, Package, Palette, Rocket, Send,
]

function LibraryPic({ cols = 8 }: { cols?: number }) {
  return (
    <div
      className="grid gap-1.5 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {WALL.slice(0, cols * 4).map((I, i) => (
        <Tile key={i} size="aspect-square w-full">
          <I size={20} />
        </Tile>
      ))}
    </div>
  )
}

function StylesPic() {
  const styles: [string, ReactNode][] = [
    ['line', <FileCheck key="l" size={26} />],
    ['duotone', <FileCheckDuotone key="d" size={26} />],
    ['solid', <FileCheckSolid key="s" size={26} />],
    ['solid duotone', <FileCheckSolidDuotone key="sd" size={26} />],
  ]
  return (
    <div className="flex flex-wrap items-start justify-center gap-3">
      {styles.map(([label, icon]) => (
        <Labeled key={label} label={label}>
          <Tile on>{icon}</Tile>
        </Labeled>
      ))}
    </div>
  )
}

function PartsPic() {
  return (
    <div className="grid grid-cols-4 gap-2 rounded-[16px] border border-dashed border-sand-300 p-2.5 dark:border-sand-700">
      {[File, Folder, Clock, Lock, User, Star, ShieldCheck, Tag].map((I, i) => (
        <Tile key={i} size="h-11 w-11">
          <I size={22} />
        </Tile>
      ))}
    </div>
  )
}

function RecipePic() {
  return (
    <div className="flex items-end gap-2.5">
      <Labeled label="folder">
        <Tile>
          <Folder size={26} />
        </Tile>
      </Labeled>
      <Op>+</Op>
      <Labeled label="clock">
        <Tile>
          <Clock size={26} />
        </Tile>
      </Labeled>
      <Op>=</Op>
      <Labeled label="folder-clock">
        <Tile on>
          <FolderClock size={26} />
        </Tile>
      </Labeled>
    </div>
  )
}

// One icon on its 24 unit grid, the frame our style is written against.
function GridPic() {
  return (
    <div
      className={`relative h-36 w-36 rounded-[12px] border border-sand-200 bg-sand-50 dark:border-sand-800 dark:bg-sand-950 ${INK}`}
      style={{
        backgroundImage:
          'linear-gradient(to right, color-mix(in srgb, currentColor 9%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, currentColor 9%, transparent) 1px, transparent 1px)',
        backgroundSize: '6px 6px',
      }}
    >
      <span className="absolute inset-0 flex items-center justify-center">
        <FileCheck size={144} weight="thin" />
      </span>
    </div>
  )
}

function ExportPic() {
  return (
    <div className="w-full max-w-[270px] space-y-2">
      <div className={`rounded-[14px] border border-sand-200 bg-sand-50 p-3 dark:border-sand-800 dark:bg-sand-950 ${MONO}`}>
        <p className={DIM}>React</p>
        <p className={INK}>
          {'<'}FileClock size={'{20}'} /{'>'}
        </p>
      </div>
      <div className={`rounded-[14px] border border-sand-200 bg-sand-50 p-3 dark:border-sand-800 dark:bg-sand-950 ${MONO}`}>
        <p className={DIM}>SVG</p>
        <p className={INK}>file-clock.svg</p>
      </div>
    </div>
  )
}

// ---- option A: every card shows what it says ----

const STEPS = [
  { title: 'Finds what exists', body: 'It searches the library by name, meaning and parts. "Approved document" finds file-check, used as it is.', pic: <SearchPic /> },
  { title: 'Builds from our parts', body: 'File plus clock: it puts our own parts together the way our icons already do. It never redraws a part we have.', pic: <BuildPic /> },
  { title: 'Checks it small', body: 'Every new icon is looked at again at 16 px and fixed there. A picture we have no parts for is drawn in our style.', pic: <SizesPic /> },
  { title: 'Shows you one page', body: 'Every option at 16, 24 and 48 px, on light and dark, beside the library icons you are getting.', pic: <SheetPic /> },
  { title: 'Adds only your pick', body: 'React components or SVG files in your icons folder. It shows the plan first and never overwrites an icon you changed.', pic: <AddPic /> },
  { title: 'Remembers your choices', body: 'A small record in your project keeps what each icon means, so next time "expired" will not look like "pending".', pic: <RecordPic /> },
]

function PicCard({ eyebrow, title, body, pic, className = '', picClass = 'h-44' }: { eyebrow: string; title: string; body: string; pic: ReactNode; className?: string; picClass?: string }) {
  return (
    <article className={`flex h-full flex-col overflow-hidden ${CARD} ${className}`}>
      <div className={`flex items-center justify-center border-b border-sand-200 bg-sand-50/70 px-5 dark:border-sand-800 dark:bg-sand-950/40 ${picClass}`}>
        {pic}
      </div>
      <div className="p-5">
        <span className={`font-mono text-[11px] tracking-wide ${DIM}`}>{eyebrow}</span>
        <h3 className={`mt-2 text-base font-bold ${INK}`}>{title}</h3>
        <p className={`mt-1.5 text-[15px] leading-relaxed ${DIM}`}>{body}</p>
      </div>
    </article>
  )
}

const HOW = {
  eyebrow: 'How it works',
  title: 'Find first, make only what is missing',
  sub: 'The same order on every request. Your agent asks for nothing it can find, and nothing new reaches your project before you choose it.',
}
const INSIDE_HEAD = {
  eyebrow: 'Inside the skill',
  title: 'Your agent gets the whole set, and how it was made',
  sub: 'Not a folder of SVGs. The icons, the parts they are built from and the rules they follow, so a new icon sits beside ours as if it was always there.',
}

export function OptionA() {
  return (
    <>
      <section aria-labelledby="a-how" className="mx-auto mt-16 max-w-6xl">
        <SectionHead id="a-how" {...HOW} />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={(i % 3) * 0.06} className="h-full">
              <PicCard eyebrow={`Step ${String(i + 1).padStart(2, '0')}`} {...s} />
            </Reveal>
          ))}
        </div>
      </section>

      <section aria-labelledby="a-inside" className="mx-auto mt-20 max-w-6xl sm:mt-32">
        <SectionHead id="a-inside" {...INSIDE_HEAD} />
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          <Reveal className="h-full lg:col-span-2 lg:row-span-2">
            <article className={`flex h-full flex-col overflow-hidden ${CARD}`}>
              <div className="flex-1 space-y-6 border-b border-sand-200 bg-sand-50/70 p-5 dark:border-sand-800 dark:bg-sand-950/40">
                <LibraryPic cols={8} />
                <StylesPic />
              </div>
              <div className="p-5">
                <span className={`font-mono text-[11px] tracking-wide ${DIM}`}>1,009 icons</span>
                <h3 className={`mt-2 text-base font-bold ${INK}`}>The library</h3>
                <p className={`mt-1.5 text-[15px] leading-relaxed ${DIM}`}>
                  Every icon in line, duotone, solid and solid duotone, with its name, its meanings and the parts it is made of.
                </p>
              </div>
            </article>
          </Reveal>
          <Reveal delay={0.06} className="h-full">
            <PicCard eyebrow="Our kit" title="The parts" body="The file sheets, folders, clocks, locks and marks our icons are built from, and the helpers that size and cut them." pic={<PartsPic />} />
          </Reveal>
          <Reveal delay={0.12} className="h-full">
            <PicCard eyebrow="4 recipes" title="Proven builds" body="Each recipe rebuilds a library icon exactly: folder plus clock gives our own folder-clock. A mark that would not stay clear at 16 px is drawn instead." pic={<RecipePic />} />
          </Reveal>
          <Reveal className="h-full">
            <PicCard eyebrow="The rules" title="Our style" body="Line, corners, proportion and what keeps an icon readable at 16 px, written down for your agent." pic={<GridPic />} picClass="h-52" />
          </Reveal>
          <Reveal delay={0.06} className="h-full">
            <PicCard eyebrow="Export" title="React or SVG" body="React components that mix with the icons you install from aicanvas.me, or plain SVG files." pic={<ExportPic />} picClass="h-52" />
          </Reveal>
          <Reveal delay={0.12} className="h-full">
            <PicCard eyebrow="One file" title="Your project record" body="What each icon means in your app, so a new state never repeats an old picture." pic={<RecordPic />} picClass="h-52" />
          </Reveal>
        </div>
      </section>
    </>
  )
}

// ---- option B: one request, answered step by step; then the skill opened up ----

const REPLY = [
  { title: 'Found 3 in the library', note: 'share, archive and, for "approved", file-check', pic: (
    <div className={`flex gap-2 ${INK}`}>
      {[Share, Archive, FileCheck].map((I, i) => (
        <Tile key={i} size="h-10 w-10">
          <I size={20} />
        </Tile>
      ))}
    </div>
  ) },
  { title: 'Built the one that was missing', note: '"pending" is not in the library: file plus clock, from our parts', pic: <BuildPic /> },
  { title: 'Checked it at 16 px', note: 'and fixed what it saw', pic: <SizesPic /> },
  { title: 'Showed you one page', note: 'two options, three sizes, light and dark', pic: <SheetPic /> },
  { title: 'Added your pick', note: 'and kept the icon you had changed', pic: <AddPic /> },
  { title: 'Noted it for next time', note: 'pending now means file-clock in this project', pic: <RecordPic /> },
]

function Reply() {
  const box = useRef<HTMLDivElement>(null)
  const seen = useInView(box, { once: true, amount: 0.25 })
  const still = useReducedMotion()
  return (
    <div ref={box} className="relative mx-auto mt-10 max-w-4xl overflow-hidden rounded-section p-5 sm:p-8">
      <StageLight />
      <div className="relative">
        <div className="ml-auto w-fit max-w-md rounded-[18px] rounded-br-md bg-sand-900 px-4 py-2.5 text-[15px] text-sand-50 dark:bg-sand-50 dark:text-sand-900">
          Icons for the files page: share, archive, approved and pending.
        </div>
        <ol className="mt-8 space-y-0">
          {REPLY.map((r, i) => (
            <motion.li
              key={r.title}
              initial={still ? false : { opacity: 0, y: 10 }}
              animate={seen || still ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.5, ease: EASE, delay: still ? 0 : 0.25 + i * 0.45 }}
              className="relative grid gap-4 pb-8 pl-10 last:pb-0 sm:grid-cols-[1fr_auto] sm:items-center"
            >
              {i < REPLY.length - 1 && <span aria-hidden className="absolute left-[11px] top-7 bottom-0 w-px bg-sand-300 dark:bg-sand-800" />}
              <span className="absolute left-0 top-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-sand-300 bg-sand-50 dark:border-sand-700 dark:bg-sand-950">
                <Check size={12} className="text-success" />
              </span>
              <div>
                <p className={`font-mono text-[11px] tracking-wide ${DIM}`}>Step {String(i + 1).padStart(2, '0')}</p>
                <h3 className={`mt-1 text-base font-bold ${INK}`}>{r.title}</h3>
                <p className={`mt-0.5 text-[15px] leading-relaxed ${DIM}`}>{r.note}</p>
              </div>
              <div className="sm:justify-self-end">{r.pic}</div>
            </motion.li>
          ))}
        </ol>
      </div>
    </div>
  )
}

const PARTS = [
  { count: '1,009 icons', title: 'The library', body: 'Every icon in four styles, with its name, its meanings and the parts it is made of.', pic: (
    <div className="w-[min(100%,380px)] space-y-5">
      <LibraryPic cols={6} />
      <StylesPic />
    </div>
  ) },
  { count: 'Our kit', title: 'The parts', body: 'The file sheets, folders, clocks, locks and marks our icons are built from.', pic: <PartsPic /> },
  { count: '4 recipes', title: 'Proven builds', body: 'Each rebuilds a library icon exactly, like folder plus clock into our folder-clock.', pic: <RecipePic /> },
  { count: 'The rules', title: 'Our style', body: 'Line, corners, proportion and what keeps an icon readable at 16 px.', pic: <GridPic /> },
  { count: 'Export', title: 'React or SVG', body: 'Components that mix with the icons you install from aicanvas.me, or plain SVG.', pic: <ExportPic /> },
  { count: 'One file', title: 'Your project record', body: 'What each icon means in your app, so a new state never repeats an old picture.', pic: <RecordPic /> },
]

function Explorer() {
  const [on, setOn] = useState(0)
  const [held, setHeld] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const seen = useInView(box, { amount: 0.4 })
  const still = useReducedMotion()
  // Walks the list on its own until the visitor picks a row.
  useEffect(() => {
    if (!seen || held || still) return
    const id = setInterval(() => setOn((n) => (n + 1) % PARTS.length), 4000)
    return () => clearInterval(id)
  }, [seen, held, still])
  return (
    <div ref={box} className="mt-10 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <ul className="space-y-1.5">
        {PARTS.map((p, i) => {
          const active = i === on
          return (
            <li key={p.title}>
              <button
                type="button"
                onClick={() => {
                  setOn(i)
                  setHeld(true)
                }}
                aria-pressed={active}
                className={`w-full cursor-pointer rounded-card border px-4 py-3 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                  active
                    ? 'border-sand-300 bg-sand-100 dark:border-sand-700 dark:bg-sand-900'
                    : 'border-transparent hover:bg-sand-100 dark:hover:bg-sand-900/60'
                }`}
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className={`text-base font-bold ${active ? INK : 'text-sand-700 dark:text-sand-300'}`}>{p.title}</span>
                  <span className={`font-mono text-[11px] tracking-wide ${DIM}`}>{p.count}</span>
                </span>
                {active && <span className={`mt-1 block text-[15px] leading-relaxed ${DIM}`}>{p.body}</span>}
              </button>
            </li>
          )
        })}
      </ul>
      <div className="relative flex min-h-[380px] items-center justify-center overflow-hidden rounded-section p-6">
        <StageLight />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={on}
            initial={still ? false : { opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={still ? undefined : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="relative flex w-full justify-center [&>*]:origin-center lg:[&>*]:scale-[1.15]"
          >
            {PARTS[on].pic}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export function OptionB() {
  return (
    <>
      <section aria-labelledby="b-how" className="mx-auto mt-16 max-w-6xl">
        <SectionHead id="b-how" {...HOW} />
        <Reply />
        <p className={`mx-auto mt-6 max-w-xl text-center text-[15px] leading-relaxed ${DIM}`}>
          No part fits a picture? It draws two options in our style, checks them at 16 px, and you pick.
        </p>
      </section>

      <section aria-labelledby="b-inside" className="mx-auto mt-20 max-w-6xl sm:mt-32">
        <SectionHead id="b-inside" {...INSIDE_HEAD} />
        <Explorer />
      </section>
    </>
  )
}
