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
import { ShieldCheck } from '@/app/_icons/icons/shield-check'
import { ShieldCheckDuotone } from '@/app/_icons/icons/shield-check-duotone'
import { ShieldCheckSolid } from '@/app/_icons/icons/shield-check-solid'
import { ShieldCheckSolidDuotone } from '@/app/_icons/icons/shield-check-solid-duotone'
import { House } from '@/app/_icons/icons/house'
import { HouseDuotone } from '@/app/_icons/icons/house-duotone'
import { HouseSolid } from '@/app/_icons/icons/house-solid'
import { HouseSolidDuotone } from '@/app/_icons/icons/house-solid-duotone'
import { Camera } from '@/app/_icons/icons/camera'
import { CameraDuotone } from '@/app/_icons/icons/camera-duotone'
import { CameraSolid } from '@/app/_icons/icons/camera-solid'
import { CameraSolidDuotone } from '@/app/_icons/icons/camera-solid-duotone'
import { ImageIcon } from '@/app/_icons/icons/image'
import { ImageDuotone } from '@/app/_icons/icons/image-duotone'
import { ImageSolid } from '@/app/_icons/icons/image-solid'
import { ImageSolidDuotone } from '@/app/_icons/icons/image-solid-duotone'
import { Music } from '@/app/_icons/icons/music'
import { MusicDuotone } from '@/app/_icons/icons/music-duotone'
import { MusicSolid } from '@/app/_icons/icons/music-solid'
import { MusicSolidDuotone } from '@/app/_icons/icons/music-solid-duotone'
import { Trophy } from '@/app/_icons/icons/trophy'
import { TrophyDuotone } from '@/app/_icons/icons/trophy-duotone'
import { TrophySolid } from '@/app/_icons/icons/trophy-solid'
import { TrophySolidDuotone } from '@/app/_icons/icons/trophy-solid-duotone'
import { Palette } from '@/app/_icons/icons/palette'
import { PaletteDuotone } from '@/app/_icons/icons/palette-duotone'
import { PaletteSolid } from '@/app/_icons/icons/palette-solid'
import { PaletteSolidDuotone } from '@/app/_icons/icons/palette-solid-duotone'
import { Gift } from '@/app/_icons/icons/gift'
import { GiftDuotone } from '@/app/_icons/icons/gift-duotone'
import { GiftSolid } from '@/app/_icons/icons/gift-solid'
import { GiftSolidDuotone } from '@/app/_icons/icons/gift-solid-duotone'
import { MapPin } from '@/app/_icons/icons/map-pin'
import { MapPinDuotone } from '@/app/_icons/icons/map-pin-duotone'
import { MapPinSolid } from '@/app/_icons/icons/map-pin-solid'
import { MapPinSolidDuotone } from '@/app/_icons/icons/map-pin-solid-duotone'
import { Globe } from '@/app/_icons/icons/globe'
import { GlobeDuotone } from '@/app/_icons/icons/globe-duotone'
import { GlobeSolid } from '@/app/_icons/icons/globe-solid'
import { GlobeSolidDuotone } from '@/app/_icons/icons/globe-solid-duotone'
import { Compass } from '@/app/_icons/icons/compass'
import { CompassDuotone } from '@/app/_icons/icons/compass-duotone'
import { CompassSolid } from '@/app/_icons/icons/compass-solid'
import { CompassSolidDuotone } from '@/app/_icons/icons/compass-solid-duotone'
import { Headphones } from '@/app/_icons/icons/headphones'
import { HeadphonesDuotone } from '@/app/_icons/icons/headphones-duotone'
import { HeadphonesSolid } from '@/app/_icons/icons/headphones-solid'
import { HeadphonesSolidDuotone } from '@/app/_icons/icons/headphones-solid-duotone'
import { SectionHead } from '../../../components/PageKit'
import { Reveal } from '../../../home/Reveal'
import { INK, SURFACE } from './kit'

type Icon = ComponentType<IconProps>
type Four = readonly [Icon, Icon, Icon, Icon]

const STYLES = ['Line', 'Duotone', 'Solid', 'Solid duotone'] as const

const WALL: Four[] = [
  [FileCheck, FileCheckDuotone, FileCheckSolid, FileCheckSolidDuotone],
  [ShieldCheck, ShieldCheckDuotone, ShieldCheckSolid, ShieldCheckSolidDuotone],
  [FolderClock, FolderClockDuotone, FolderClockSolid, FolderClockSolidDuotone],
  [House, HouseDuotone, HouseSolid, HouseSolidDuotone],
  [Lightbulb, LightbulbDuotone, LightbulbSolid, LightbulbSolidDuotone],
  [Camera, CameraDuotone, CameraSolid, CameraSolidDuotone],
  [Bell, BellDuotone, BellSolid, BellSolidDuotone],
  [ImageIcon, ImageDuotone, ImageSolid, ImageSolidDuotone],
  [Sparkles, SparklesDuotone, SparklesSolid, SparklesSolidDuotone],
  [Music, MusicDuotone, MusicSolid, MusicSolidDuotone],
  [Star, StarDuotone, StarSolid, StarSolidDuotone],
  [Trophy, TrophyDuotone, TrophySolid, TrophySolidDuotone],
  [Lock, LockDuotone, LockSolid, LockSolidDuotone],
  [Palette, PaletteDuotone, PaletteSolid, PaletteSolidDuotone],
  [User, UserDuotone, UserSolid, UserSolidDuotone],
  [Gift, GiftDuotone, GiftSolid, GiftSolidDuotone],
  [Mail, MailDuotone, MailSolid, MailSolidDuotone],
  [MapPin, MapPinDuotone, MapPinSolid, MapPinSolidDuotone],
  [Calendar, CalendarDuotone, CalendarSolid, CalendarSolidDuotone],
  [Globe, GlobeDuotone, GlobeSolid, GlobeSolidDuotone],
  [Gear, GearDuotone, GearSolid, GearSolidDuotone],
  [Compass, CompassDuotone, CompassSolid, CompassSolidDuotone],
  [Rocket, RocketDuotone, RocketSolid, RocketSolidDuotone],
  [Headphones, HeadphonesDuotone, HeadphonesSolid, HeadphonesSolidDuotone],
]

// The 24 unit drawing template, the tile is the icon's canvas: the 2 unit padding,
// lines every 4, diagonals and the keyline shapes the icons are drawn on.
function Keylines() {
  const line = { stroke: 'currentColor', strokeWidth: 1, vectorEffect: 'non-scaling-stroke' } as const
  const shape = { ...line, strokeOpacity: 0.22 }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full">
      <rect x="1" y="1" width="22" height="22" rx="3" stroke="currentColor" strokeWidth="2" strokeOpacity="0.04" />
      <path d="M4 0V24M8 0V24M12 0V24M16 0V24M20 0V24M0 4H24M0 8H24M0 12H24M0 16H24M0 20H24M0 0L24 24M24 0L0 24" {...line} strokeOpacity="0.07" />
      <circle cx="12" cy="12" r="10" {...shape} />
      <circle cx="12" cy="12" r="5" {...shape} />
      <rect x="3" y="3" width="18" height="18" rx="2" {...shape} />
      <rect x="4" y="2" width="16" height="20" rx="2" {...shape} />
      <rect x="2" y="4" width="20" height="16" rx="2" {...shape} />
    </svg>
  )
}

// All four styles stay mounted and stacked over the template, so a switch is an opacity crossfade.
function Stack({ four, at }: { four: Four; at: number }) {
  return (
    <>
      {four.map((I, i) => (
        <span key={i} className="absolute inset-0 transition-opacity duration-[250ms]" style={{ opacity: i === at ? 1 : 0 }}>
          <I size="100%" weight="thin" />
        </span>
      ))}
    </>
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
      <Reveal className="mt-10">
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
      </Reveal>

      <div className="mx-auto mt-8 grid max-w-4xl grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8 lg:gap-3">
        {WALL.map((four, i) => (
          <Reveal
            key={i}
            delay={(i % 8) * 0.04 + Math.floor(i / 8) * 0.08}
            className={`relative aspect-square overflow-hidden rounded-card border border-sand-200 bg-sand-100/60 dark:border-sand-800 dark:bg-sand-900/40 ${INK}`}
          >
            <Keylines />
            <Stack four={four} at={at} />
          </Reveal>
        ))}
      </div>
    </section>
  )
}
