import type { ReactNode } from 'react'
import { Browser } from '@/app/_icons/icons/browser'
import { Download } from '@/app/_icons/icons/download'
import { File } from '@/app/_icons/icons/file'
import { FolderClock } from '@/app/_icons/icons/folder-clock'
import { FolderTree } from '@/app/_icons/icons/folder-tree'
import { Layers } from '@/app/_icons/icons/layers'
import { PenTool } from '@/app/_icons/icons/pen-tool'
import { ScanSearch } from '@/app/_icons/icons/scan-search'
import { Search } from '@/app/_icons/icons/search'
import { ShieldCheck } from '@/app/_icons/icons/shield-check'
import { SectionHead } from '../../../components/PageKit'
import { Reveal } from '../../../home/Reveal'

const MONO = 'font-mono text-[12px] leading-relaxed'
const DIM = 'text-sand-600 dark:text-sand-400'
const INK = 'text-sand-900 dark:text-sand-50'
const CARD = 'rounded-card border border-sand-200 bg-sand-100 dark:border-sand-800 dark:bg-sand-900'

const TOOLS: { icon: ReactNode; name: string; cli: string; body: string }[] = [
  { icon: <Search size={20} />, name: 'Search', cli: 'find', body: 'Searches 1,009 icons by name, meaning and parts.' },
  { icon: <FolderClock size={20} />, name: 'Build', cli: 'recipes', body: 'Joins library parts the proven way, like a folder and a clock.' },
  { icon: <PenTool size={20} />, name: 'Draw', cli: 'new', body: 'Grid helpers for smooth corners, circles and curves, and every library part to import.' },
  { icon: <Layers size={20} />, name: 'Four styles', cli: 'build', body: 'Turns one line drawing into all four styles.' },
  { icon: <ShieldCheck size={20} />, name: 'Check', cli: 'check', body: 'Checks the geometry, the four styles and the pixels.' },
  { icon: <ScanSearch size={20} />, name: 'Look', cli: 'sheet', body: 'Renders new icons at 16 and 24 px, light and dark, beside library icons.' },
  { icon: <Browser size={20} />, name: 'Your page', cli: 'page', body: 'Every option at 16, 24 and 48 px, light and dark, for you to pick.' },
  { icon: <Download size={20} />, name: 'Add', cli: 'export', body: 'React or SVG into your icons folder, plan first, your edits kept.' },
]

const TREE: [string, string][] = [
  ['SKILL.md', 'how a request runs'],
  ['library/', '1,009 icons, 4 styles, their parts'],
  ['scripts/', 'the tools: search, draw, check, show, add'],
  ['references/', 'the style: grid, line, corners, taste'],
]

export function Tools() {
  return (
    <section aria-labelledby="icons-tools" className="mx-auto mt-20 max-w-6xl sm:mt-32">
      <SectionHead
        id="icons-tools"
        eyebrow="Not just instructions"
        title="Your agent gets real tools, not just a text file."
        sub="Most skills are one page of instructions. AI Canvas Icons also ships the library and a set of tools your agent runs on your machine to search, draw, check, show and add icons."
      />

      <Reveal className="mx-auto mt-10 grid max-w-3xl gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className={`p-5 ${CARD}`}>
          <p className={`text-xs font-semibold uppercase tracking-wider ${DIM}`}>A usual skill</p>
          <p className={`mt-4 flex items-center gap-2 ${MONO} ${INK}`}>
            <File size={16} className={DIM} />
            SKILL.md
          </p>
        </div>
        <div className={`p-5 ${CARD}`}>
          <p className={`text-xs font-semibold uppercase tracking-wider ${INK}`}>AI Canvas Icons</p>
          <div className="mt-4 flex gap-2">
            <FolderTree size={16} className={`mt-0.5 shrink-0 ${DIM}`} />
            <ul className="min-w-0 flex-1 space-y-1">
              {TREE.map(([name, note]) => (
                <li key={name} className={`flex flex-wrap gap-x-3 ${MONO}`}>
                  <span className={`w-24 shrink-0 ${INK}`}>{name}</span>
                  <span className={DIM}>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TOOLS.map((t, i) => (
          <Reveal key={t.name} delay={(i % 4) * 0.05} className="h-full">
            <article className={`h-full p-5 ${CARD}`}>
              <div className="flex items-center justify-between">
                <span className={INK}>{t.icon}</span>
                <span className={`rounded-chip border border-sand-200 px-1.5 dark:border-sand-800 ${MONO} ${DIM}`}>{t.cli}</span>
              </div>
              <h3 className={`mt-4 text-sm font-semibold ${INK}`}>{t.name}</h3>
              <p className={`mt-1 text-[15px] leading-relaxed ${DIM}`}>{t.body}</p>
            </article>
          </Reveal>
        ))}
      </div>
      <p className={`mt-6 text-center text-[15px] ${DIM}`}>
        It also keeps a small record in your project, so next time &ldquo;expired&rdquo; will not look like &ldquo;pending&rdquo;.
      </p>
    </section>
  )
}
