'use client'

import { useState, type ComponentType } from 'react'
import type { IconProps } from '@/app/_icons/IconBase'
import { Bell } from '@/app/_icons/icons/bell'
import { BellDuotone } from '@/app/_icons/icons/bell-duotone'
import { BellSolid } from '@/app/_icons/icons/bell-solid'
import { BellSolidDuotone } from '@/app/_icons/icons/bell-solid-duotone'
import { Calendar } from '@/app/_icons/icons/calendar'
import { CalendarDuotone } from '@/app/_icons/icons/calendar-duotone'
import { CalendarSolid } from '@/app/_icons/icons/calendar-solid'
import { CalendarSolidDuotone } from '@/app/_icons/icons/calendar-solid-duotone'
import { FileCheck } from '@/app/_icons/icons/file-check'
import { FileCheckDuotone } from '@/app/_icons/icons/file-check-duotone'
import { FileCheckSolid } from '@/app/_icons/icons/file-check-solid'
import { FileCheckSolidDuotone } from '@/app/_icons/icons/file-check-solid-duotone'
import { FolderClock } from '@/app/_icons/icons/folder-clock'
import { FolderClockDuotone } from '@/app/_icons/icons/folder-clock-duotone'
import { FolderClockSolid } from '@/app/_icons/icons/folder-clock-solid'
import { FolderClockSolidDuotone } from '@/app/_icons/icons/folder-clock-solid-duotone'
import { Gear } from '@/app/_icons/icons/gear'
import { GearDuotone } from '@/app/_icons/icons/gear-duotone'
import { GearSolid } from '@/app/_icons/icons/gear-solid'
import { GearSolidDuotone } from '@/app/_icons/icons/gear-solid-duotone'
import { Lightbulb } from '@/app/_icons/icons/lightbulb'
import { LightbulbDuotone } from '@/app/_icons/icons/lightbulb-duotone'
import { LightbulbSolid } from '@/app/_icons/icons/lightbulb-solid'
import { LightbulbSolidDuotone } from '@/app/_icons/icons/lightbulb-solid-duotone'
import { Lock } from '@/app/_icons/icons/lock'
import { LockDuotone } from '@/app/_icons/icons/lock-duotone'
import { LockSolid } from '@/app/_icons/icons/lock-solid'
import { LockSolidDuotone } from '@/app/_icons/icons/lock-solid-duotone'
import { Mail } from '@/app/_icons/icons/mail'
import { MailDuotone } from '@/app/_icons/icons/mail-duotone'
import { MailSolid } from '@/app/_icons/icons/mail-solid'
import { MailSolidDuotone } from '@/app/_icons/icons/mail-solid-duotone'
import { Sparkles } from '@/app/_icons/icons/sparkles'
import { SparklesDuotone } from '@/app/_icons/icons/sparkles-duotone'
import { SparklesSolid } from '@/app/_icons/icons/sparkles-solid'
import { SparklesSolidDuotone } from '@/app/_icons/icons/sparkles-solid-duotone'
import { Rocket } from '@/app/_icons/icons/rocket'
import { RocketDuotone } from '@/app/_icons/icons/rocket-duotone'
import { RocketSolid } from '@/app/_icons/icons/rocket-solid'
import { RocketSolidDuotone } from '@/app/_icons/icons/rocket-solid-duotone'
import { Star } from '@/app/_icons/icons/star'
import { StarDuotone } from '@/app/_icons/icons/star-duotone'
import { StarSolid } from '@/app/_icons/icons/star-solid'
import { StarSolidDuotone } from '@/app/_icons/icons/star-solid-duotone'
import { User } from '@/app/_icons/icons/user'
import { UserDuotone } from '@/app/_icons/icons/user-duotone'
import { UserSolid } from '@/app/_icons/icons/user-solid'
import { UserSolidDuotone } from '@/app/_icons/icons/user-solid-duotone'
import { SectionHead } from '../../../components/PageKit'
import { INK, SURFACE } from './kit'

type Icon = ComponentType<IconProps>
type Four = readonly [Icon, Icon, Icon, Icon]

const STYLES = ['Line', 'Duotone', 'Solid', 'Solid duotone'] as const

const WALL: Four[] = [
  [FileCheck, FileCheckDuotone, FileCheckSolid, FileCheckSolidDuotone],
  [FolderClock, FolderClockDuotone, FolderClockSolid, FolderClockSolidDuotone],
  [Lightbulb, LightbulbDuotone, LightbulbSolid, LightbulbSolidDuotone],
  [Bell, BellDuotone, BellSolid, BellSolidDuotone],
  [Sparkles, SparklesDuotone, SparklesSolid, SparklesSolidDuotone],
  [Star, StarDuotone, StarSolid, StarSolidDuotone],
  [Lock, LockDuotone, LockSolid, LockSolidDuotone],
  [User, UserDuotone, UserSolid, UserSolidDuotone],
  [Mail, MailDuotone, MailSolid, MailSolidDuotone],
  [Calendar, CalendarDuotone, CalendarSolid, CalendarSolidDuotone],
  [Gear, GearDuotone, GearSolid, GearSolidDuotone],
  [Rocket, RocketDuotone, RocketSolid, RocketSolidDuotone],
]

// Keylines on the icon's own 24 units: circle, square, portrait, landscape, centre and diagonals.
function Keylines({ size }: { size: number }) {
  const line = { stroke: 'currentColor', strokeWidth: 1, vectorEffect: 'non-scaling-stroke' } as const
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      overflow="visible"
      fill="none"
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.12]"
    >
      <circle cx="12" cy="12" r="10" {...line} />
      <circle cx="12" cy="12" r="20" {...line} />
      <rect x="3" y="3" width="18" height="18" rx="2" {...line} />
      <rect x="4" y="2" width="16" height="20" rx="2" {...line} />
      <rect x="2" y="4" width="20" height="16" rx="2" {...line} />
      <path d="M12 -60V84M-60 12H84M-60 -60L84 84M84 -60L-60 84" {...line} />
    </svg>
  )
}

// All four styles stay mounted and stacked, so a switch is an opacity crossfade.
function Stack({ four, at, size }: { four: Four; at: number; size: number }) {
  return (
    <span className="relative block" style={{ width: size, height: size }}>
      {four.map((I, i) => (
        <span key={i} className="absolute inset-0 transition-opacity duration-[250ms]" style={{ opacity: i === at ? 1 : 0 }}>
          <I size={size} />
        </span>
      ))}
    </span>
  )
}

export function FourStyles() {
  const [at, setAt] = useState(0)

  return (
    <section aria-labelledby="icons-styles" className="mx-auto mt-20 max-w-6xl sm:mt-32">
      <SectionHead
        id="icons-styles"
        eyebrow="Four styles"
        title="Drawn once in line. Four matching styles in seconds."
        sub="Your agent draws and shows you the line style. The tools build duotone, solid and solid duotone from that same drawing, so all four match, and a fix to the drawing fixes every style. Ask for another style and it is already there."
      />
      <div className="mt-10">
        <div
          role="group"
          aria-label="Icon style"
          className={`mx-auto grid w-full max-w-sm grid-cols-2 gap-1 rounded-card p-1 sm:flex sm:w-fit sm:max-w-none sm:rounded-full ${SURFACE}`}
        >
          {STYLES.map((s, i) => (
            <button
              key={s}
              type="button"
              aria-pressed={i === at}
              onClick={() => setAt(i)}
              className={`rounded-control px-3.5 py-1.5 text-sm font-semibold transition-colors sm:rounded-full ${
                i === at
                  ? 'bg-sand-900 text-sand-50 dark:bg-sand-50 dark:text-sand-900'
                  : 'text-sand-700 hover:text-sand-900 dark:text-sand-300 dark:hover:text-sand-50'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-3">
          {WALL.map((four, i) => (
            <span
              key={i}
              className={`relative flex aspect-square items-center justify-center overflow-hidden rounded-card border border-sand-200 bg-sand-100/60 dark:border-sand-800 dark:bg-sand-900/40 ${INK}`}
            >
              <Keylines size={40} />
              <Stack four={four} at={at} size={40} />
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
