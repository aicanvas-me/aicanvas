'use client'

import { useEffect, useState, type ComponentType } from 'react'
import type { IconProps } from '@/app/_icons/IconBase'
import { Bell } from '@/app/_icons/icons/bell'
import { BellDuotone } from '@/app/_icons/icons/bell-duotone'
import { BellSolid } from '@/app/_icons/icons/bell-solid'
import { BellSolidDuotone } from '@/app/_icons/icons/bell-solid-duotone'
import { Calendar } from '@/app/_icons/icons/calendar'
import { CalendarDuotone } from '@/app/_icons/icons/calendar-duotone'
import { CalendarSolid } from '@/app/_icons/icons/calendar-solid'
import { CalendarSolidDuotone } from '@/app/_icons/icons/calendar-solid-duotone'
import { Cloud } from '@/app/_icons/icons/cloud'
import { CloudDuotone } from '@/app/_icons/icons/cloud-duotone'
import { CloudSolid } from '@/app/_icons/icons/cloud-solid'
import { CloudSolidDuotone } from '@/app/_icons/icons/cloud-solid-duotone'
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
import { Heart } from '@/app/_icons/icons/heart'
import { HeartDuotone } from '@/app/_icons/icons/heart-duotone'
import { HeartSolid } from '@/app/_icons/icons/heart-solid'
import { HeartSolidDuotone } from '@/app/_icons/icons/heart-solid-duotone'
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
import { DIM, INK, MONO, SURFACE, useStage } from './kit'

type Icon = ComponentType<IconProps>
type Four = readonly [Icon, Icon, Icon, Icon]

const STYLES = [
  { label: 'Line', tag: 'drawn' },
  { label: 'Duotone', tag: 'built from line' },
  { label: 'Solid', tag: 'built from line' },
  { label: 'Solid duotone', tag: 'built from line' },
] as const

const FEATURED: Four = [FileCheck, FileCheckDuotone, FileCheckSolid, FileCheckSolidDuotone]
const WALL: Four[] = [
  [FolderClock, FolderClockDuotone, FolderClockSolid, FolderClockSolidDuotone],
  [Lightbulb, LightbulbDuotone, LightbulbSolid, LightbulbSolidDuotone],
  [Bell, BellDuotone, BellSolid, BellSolidDuotone],
  [Heart, HeartDuotone, HeartSolid, HeartSolidDuotone],
  [Star, StarDuotone, StarSolid, StarSolidDuotone],
  [Cloud, CloudDuotone, CloudSolid, CloudSolidDuotone],
  [Lock, LockDuotone, LockSolid, LockSolidDuotone],
  [User, UserDuotone, UserSolid, UserSolidDuotone],
  [Mail, MailDuotone, MailSolid, MailSolidDuotone],
  [Calendar, CalendarDuotone, CalendarSolid, CalendarSolidDuotone],
  [Gear, GearDuotone, GearSolid, GearSolidDuotone],
  [Rocket, RocketDuotone, RocketSolid, RocketSolidDuotone],
]
const ADVANCE_MS = 2400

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
  const { ref, live, still } = useStage<HTMLDivElement>()
  const [at, setAt] = useState(0)
  const [held, setHeld] = useState(false)

  useEffect(() => {
    if (!live || still || held) return
    const id = setInterval(() => setAt((n) => (n + 1) % STYLES.length), ADVANCE_MS)
    return () => clearInterval(id)
  }, [live, still, held])

  return (
    <section aria-labelledby="icons-styles" className="mx-auto mt-20 max-w-6xl sm:mt-32">
      <SectionHead
        id="icons-styles"
        eyebrow="Four styles"
        title="Drawn once in line. Four matching styles in seconds."
        sub="Your agent draws and shows you the line style. The tools build duotone, solid and solid duotone from that same drawing, so all four match, and a fix to the drawing fixes every style. Ask for another style and it is already there."
      />
      <div ref={ref} className="mt-10">
        <div
          role="group"
          aria-label="Icon style"
          className={`mx-auto grid w-full max-w-sm grid-cols-2 gap-1 rounded-card p-1 sm:flex sm:w-fit sm:max-w-none sm:rounded-full ${SURFACE}`}
        >
          {STYLES.map((s, i) => (
            <button
              key={s.label}
              type="button"
              aria-pressed={i === at}
              onClick={() => {
                setHeld(true)
                setAt(i)
              }}
              className={`flex items-baseline justify-center gap-2 rounded-control px-3.5 py-1.5 text-sm font-semibold transition-colors sm:rounded-full ${
                i === at
                  ? 'bg-sand-900 text-sand-50 dark:bg-sand-50 dark:text-sand-900'
                  : 'text-sand-700 hover:text-sand-900 dark:text-sand-300 dark:hover:text-sand-50'
              }`}
            >
              {s.label}
              <span className={`hidden font-mono text-[11px] font-normal md:inline ${i === at ? 'opacity-70' : DIM}`}>{s.tag}</span>
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,5fr)]">
          {/* The featured icon on both page colours, the way the pick page shows it. */}
          <div className="grid grid-cols-2 overflow-hidden rounded-section border border-sand-200 dark:border-sand-800">
            {[false, true].map((dark) => (
              <div
                key={String(dark)}
                className={`flex flex-col items-center justify-center gap-4 px-4 py-10 ${
                  dark ? 'bg-sand-950 text-sand-50' : 'bg-sand-50 text-sand-900'
                }`}
              >
                <Stack four={FEATURED} at={at} size={72} />
                <span className="font-mono text-[11px] opacity-60">{dark ? 'dark' : 'light'}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-3">
            {WALL.map((four, i) => (
              <span key={i} className={`flex aspect-square items-center justify-center rounded-card bg-sand-100 dark:bg-sand-900/70 ${INK}`}>
                <Stack four={four} at={at} size={28} />
              </span>
            ))}
          </div>
        </div>
        <p className={`mt-6 text-center ${MONO} ${DIM}`}>
          {STYLES[at].label}: every icon here is in the library in all four styles, and a new one gets them the same way.
        </p>
      </div>
    </section>
  )
}
