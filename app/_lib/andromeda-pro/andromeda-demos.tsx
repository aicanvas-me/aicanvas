// @ts-nocheck — design-systems components are not type-checked yet
// (see design-systems/CLAUDE.md). Demos consume those components, so this
// file inherits the same posture.
//
// CAPTURE-ONLY. Its single remaining consumer is
// app/andromeda-capture/[slug]/CaptureFrame.tsx, which shoots the 16:9 card
// posters. The system page and the component pages now render from the matrix
// declarations (app/_lib/andromeda-pro/matrix/) instead. Flipping capture over too
// would silently re-shoot every card poster, so until that is a deliberate
// change, this file is curation for the posters and nothing else. Do not add a
// new consumer.
'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import { LayoutGroup } from 'framer-motion'
import { RotateCw } from '@/app/_icons/icons/rotate-cw';
import { Bell } from '@/app/_icons/icons/bell';
import { BookOpen } from '@/app/_icons/icons/book-open';
import { ChartBar } from '@/app/_icons/icons/chart-bar';
import { ChartLine } from '@/app/_icons/icons/chart-line';
import { MessageCircle } from '@/app/_icons/icons/message-circle';
import { ClockIcon } from '@/app/_icons/icons/clock';
import { Compass } from '@/app/_icons/icons/compass';
import { CopyIcon } from '@/app/_icons/icons/copy';
import { Database } from '@/app/_icons/icons/database';
import { Download } from '@/app/_icons/icons/download';
import { MailOpen } from '@/app/_icons/icons/mail-open';
import { Mail } from '@/app/_icons/icons/mail';
import { ShareIcon } from '@/app/_icons/icons/share';
import { EyeOff } from '@/app/_icons/icons/eye-off';
import { FileSpreadsheet } from '@/app/_icons/icons/file-spreadsheet';
import { Funnel } from '@/app/_icons/icons/funnel';
import { Gear } from '@/app/_icons/icons/gear';
import { InfoIcon } from '@/app/_icons/icons/info';
import { KeyboardIcon } from '@/app/_icons/icons/keyboard';
import { Search } from '@/app/_icons/icons/search';
import { Pen } from '@/app/_icons/icons/pen';
import { Pen2 } from '@/app/_icons/icons/pen-2';
import { Activity } from '@/app/_icons/icons/activity';
import { Pin } from '@/app/_icons/icons/pin';
import { LogOut } from '@/app/_icons/icons/log-out';
import { SlidersVertical } from '@/app/_icons/icons/sliders-vertical';
import { Sparkle } from '@/app/_icons/icons/sparkle';
import { Star } from '@/app/_icons/icons/star';
import { ThumbsUp } from '@/app/_icons/icons/thumbs-up';
import { Trash } from '@/app/_icons/icons/trash';
import { CircleUser } from '@/app/_icons/icons/circle-user';
import { Users } from '@/app/_icons/icons/users';
import { TriangleAlert } from '@/app/_icons/icons/triangle-alert';
import { Calendar } from '@/app/_icons/icons/calendar';
import { GlobeSimple } from '@/app/_icons/icons/globe-simple';
import { PlugsConnected } from '@/app/_icons/icons/plugs-connected';
import { VolumeHigh } from '@/app/_icons/icons/volume-high';
import { VolumeOff } from '@/app/_icons/icons/volume-off';

import { tokens } from '../../lib/andromeda-pro.generated'
import { Alert, AlertContent, AlertDescription, AlertIcon, AlertTitle } from '../../lib/andromeda-pro.generated'
import { Avatar } from '../../lib/andromeda-pro.generated'
import { Badge } from '../../lib/andromeda-pro.generated'
import { Button } from '../../lib/andromeda-pro.generated'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../lib/andromeda-pro.generated'
import { Checkbox } from '../../lib/andromeda-pro.generated'
import { ChoiceCard } from '../../lib/andromeda-pro.generated'
import { CornerMarkers } from '../../lib/andromeda-pro.generated'
import { DateRangePicker } from '../../lib/andromeda-pro.generated'
import { Drawer, DrawerBody, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '../../lib/andromeda-pro.generated'
import { EmptyState, EmptyStateAction, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from '../../lib/andromeda-pro.generated'
import { IconButton } from '../../lib/andromeda-pro.generated'
import { Input } from '../../lib/andromeda-pro.generated'
import { SearchField } from '../../lib/andromeda-pro.generated'
import { NavItem } from '../../lib/andromeda-pro.generated'
import { Sidebar } from '../../lib/andromeda-pro.generated'
import { PanelHeader } from '../../lib/andromeda-pro.generated'
import { PanelMenu } from '../../lib/andromeda-pro.generated'
import { SegmentedControl } from '../../lib/andromeda-pro.generated'
import { Select } from '../../lib/andromeda-pro.generated'
import { ProgressBar } from '../../lib/andromeda-pro.generated'
import { HeatGrid } from '../../lib/andromeda-pro.generated'
import { RadarChart } from '../../lib/andromeda-pro.generated'
import { TrendChart } from '../../lib/andromeda-pro.generated'
import { Radio, RadioGroup } from '../../lib/andromeda-pro.generated'
import { Slider } from '../../lib/andromeda-pro.generated'
import { Spinner } from '../../lib/andromeda-pro.generated'
import { Skeleton } from '../../lib/andromeda-pro.generated'
import { Suggestion } from '../../lib/andromeda-pro.generated'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../lib/andromeda-pro.generated'
import { Marquee } from '../../lib/andromeda-pro.generated'
import { LogoCloud } from '../../lib/andromeda-pro.generated'
import { SectionHeading } from '../../lib/andromeda-pro.generated'
import { PricingCard, PricingGrid } from '../../lib/andromeda-pro.generated'
import { BentoGrid, BentoGridItem } from '../../lib/andromeda-pro.generated'
import { Navbar } from '../../lib/andromeda-pro.generated'
import { Footer } from '../../lib/andromeda-pro.generated'
import { PaymentCard } from '../../lib/andromeda-pro.generated'
import { Stepper, StepperDescription, StepperItem, StepperMeta, StepperTitle } from '../../lib/andromeda-pro.generated'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../../lib/andromeda-pro.generated'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../../lib/andromeda-pro.generated'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '../../lib/andromeda-pro.generated'
import { Popover, PopoverContent, PopoverLabel, PopoverSeparator, PopoverTrigger } from '../../lib/andromeda-pro.generated'
import { Tool } from '../../lib/andromeda-pro.generated'
import { StatTile } from '../../lib/andromeda-pro.generated'
import { StrengthMeter } from '../../lib/andromeda-pro.generated'
import { Tag } from '../../lib/andromeda-pro.generated'
import { Textarea } from '../../lib/andromeda-pro.generated'
import { Toggle } from '../../lib/andromeda-pro.generated'
import { Tooltip } from '../../lib/andromeda-pro.generated'
import { UserCard } from '../../lib/andromeda-pro.generated'
import { UserMenu } from '../../lib/andromeda-pro.generated'
import { Planet } from '../../lib/andromeda-pro.generated'
import {
  Table, TableHead, TableBody, TableRow, TableHeader, TableCell, TableStyles,
} from '../../lib/andromeda-pro.generated'
// v2 components come from the build-time-injected shim (real re-exports when
// injected, placeholder panels on degraded builds) — never import them from
// design-systems/ directly. See scripts/inject-premium.mjs.
import { MetricChart, Gauge, Waveform, MediaCard, DataTable, FunnelChart, Orb, Nodes, Burst, Cube } from '../../lib/andromeda-pro.generated'
import { MusicPlayerDemo as WiredMusicPlayer } from './matrix/music-player'
import { LiveArtifact, downloadRiskCsv } from './matrix/artifact'
import { PickerCombobox } from './matrix/combobox'
import { SELECT_OPTIONS } from './matrix/select'
import { AssistantTurn, UserTurn } from './matrix/message'
import { ModelPicker } from './matrix/popover'
import { LiveComposer } from './matrix/prompt-input'
import { SAMPLE_AVATARS, SAMPLE_COVERS } from './sample-pictures'

// ─── Layout helpers ──────────────────────────────────────────────────────────

function Row({ label, children }: { label?: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        marginBottom: tokens.spacing[5],
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {label ? (
        <div
          style={{
            marginBottom: tokens.spacing[3],
            fontFamily: tokens.typography.fontMono,
            fontSize: tokens.typography.size.xs,
            color: `var(--at-text-faint, ${tokens.color.text.faint})`,
            textTransform: 'uppercase',
            letterSpacing: tokens.typography.tracking.widest,
          }}
        >
          {label}
        </div>
      ) : null}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: tokens.spacing[3],
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {children}
      </div>
    </div>
  )
}

// ─── Size ramp ───────────────────────────────────────────────────────────────

// THE way a component's size ladder is shown, on both the component page and
// the system showcase. One definition, imported by both, so the two surfaces
// cannot drift apart.
//
// A two-row grid, not a flex row of stacked columns. Stacked columns have
// different total heights (a 24px control and a 40px control make 42px and 58px
// columns), so no value of alignItems can put BOTH the controls and the captions
// on a shared line — centring walks both edges, flex-end walks the tops. Here
// row 1 holds every control and row 2 holds every caption, so the caption
// baseline is shared by construction.
//
// The grid also means no slot-height constant. Row 1 auto-sizes to the
// tallest control, which is the only thing that survives Spinner (14/20/28) and
// Gauge (80/110/144) using the same helper.
// direction='column' stacks the ramp instead, for components too wide to sit
// three-across (UserCard, and anything else block-scale). The shared caption
// LINE simply becomes a shared caption COLUMN — same guarantee, same grid, one
// axis flipped.
// No longer exported: the system page and the component pages used to import
// this, and its lack of a state axis IS the drift this project removed. It
// survives as a private helper of the poster demos below.
function SizeRamp({ sizes = ['sm', 'md', 'lg'], render, direction = 'row' }) {
  const column = direction === 'column'
  return (
    <div
      style={{
        display: 'grid',
        ...(column
          ? { gridTemplateColumns: 'max-content max-content', gridAutoFlow: 'row' }
          : { gridTemplateRows: 'auto auto', gridAutoFlow: 'column', gridAutoColumns: 'max-content' }),
        columnGap: tokens.spacing[column ? 3 : 5],
        rowGap: tokens.spacing[column ? 3 : 2],
        alignItems: 'center',
        justifyItems: column ? 'start' : 'center',
      }}
    >
      {sizes.map((s) => (
        <Fragment key={s}>
          {render(s)}
          <span
            style={{
              fontFamily: tokens.typography.fontMono,
              fontSize: tokens.typography.size.xs,
              // Pins the caption box so font metrics cannot reintroduce drift.
              lineHeight: tokens.typography.lineHeight.none,
              color: `var(--at-text-faint, ${tokens.color.text.faint})`,
              textTransform: 'uppercase',
              // One notch below the cell label's `widest`, so it reads as
              // subordinate to the label above the ramp.
              letterSpacing: tokens.typography.tracking.wider,
            }}
          >
            {s}
          </span>
        </Fragment>
      ))}
    </div>
  )
}

// ─── Per-slug demos ──────────────────────────────────────────────────────────

// A short live readout beside a demo control, so a toggle visibly changes
// something besides its own paint. Muted, not faint: it is a value.
function Readout({ children }: { children: React.ReactNode }) {
  return (
    <span
      aria-live="polite"
      style={{
        fontFamily: tokens.typography.fontSans,
        fontSize: tokens.typography.size.sm,
        color: `var(--at-text-muted, ${tokens.color.text.muted})`,
      }}
    >
      {children}
    </span>
  )
}

function IconButtonDemo() {
  // Toggle buttons: `pressed` is always a boolean here, never undefined, so
  // each announces as a toggle from its first paint. The labels stay constant;
  // the state is read from aria-pressed.
  const [muted, setMuted] = useState(false)
  const [liked, setLiked] = useState(false)
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <Row label="Variants">
        <IconButton variant="default" aria-label="Notifications" icon={Bell} />
        <IconButton variant="outline" aria-label="Settings" icon={Gear} />
        <IconButton variant="ghost" aria-label="Refresh" icon={RotateCw} />
        <IconButton variant="destructive" aria-label="Delete" icon={Trash} />
      </Row>
      <Row label="Pressed">
        <IconButton
          variant="outline"
          aria-label="Mute"
          icon={muted ? VolumeOff : VolumeHigh}
          pressed={muted}
          onClick={() => setMuted((v) => !v)}
        />
        <IconButton
          variant="ghost"
          aria-label="Good response"
          icon={ThumbsUp}
          pressed={liked}
          onClick={() => setLiked((v) => !v)}
        />
        <Readout>
          {muted ? 'Muted' : 'Sound on'} · {liked ? 'Rated good' : 'Not rated'}
        </Readout>
      </Row>
      <Row label="Sizes">
        <SizeRamp render={(s) => <IconButton size={s} aria-label={`Settings (${s})`} icon={Gear} />} />
      </Row>
      <Row label="Disabled">
        <IconButton aria-label="Settings" icon={Gear} disabled />
        <IconButton variant="default" aria-label="Notifications" icon={Bell} disabled />
      </Row>
    </div>
  )
}

// Twenty-four issues; nine are assigned to you, seven are unread, three are both.
const ISSUE_COUNT = { all: 24, mine: 9, unread: 7, both: 3 }

function ButtonDemo() {
  // Two filter toggles over one list. `pressed` is a boolean from the first
  // paint, and each label stays the same whether it is on or off.
  const [mine, setMine] = useState(false)
  const [unread, setUnread] = useState(false)
  const shown = mine && unread ? ISSUE_COUNT.both : mine ? ISSUE_COUNT.mine : unread ? ISSUE_COUNT.unread : ISSUE_COUNT.all
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <Row label="Variants">
        <Button variant="default">Default</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="link">Link</Button>
      </Row>
      <Row label="Pressed">
        <Button variant="outline" icon={CircleUser} pressed={mine} onClick={() => setMine((v) => !v)}>
          Assigned to me
        </Button>
        <Button variant="ghost" icon={Mail} pressed={unread} onClick={() => setUnread((v) => !v)}>
          Unread
        </Button>
        <Readout>{shown} issues</Readout>
      </Row>
      <Row label="Sizes">
        <SizeRamp render={(s) => <Button size={s}>Deploy</Button>} />
      </Row>
      <Row label="With icon">
        <Button icon={Bell}>Notifications</Button>
        <Button variant="outline" icon={Gear}>Settings</Button>
        <Button variant="destructive" icon={Bell}>Delete</Button>
      </Row>
      <Row label="Disabled">
        <Button disabled>Default</Button>
        <Button variant="outline" disabled>Outline</Button>
      </Row>
    </div>
  )
}

function BadgeDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <Row label="Variants">
        <Badge variant="default">Default</Badge>
        <Badge variant="accent">Live</Badge>
        <Badge variant="warning">Caution</Badge>
        <Badge variant="fault">Fault</Badge>
        <Badge variant="subtle">Subtle</Badge>
        <Badge variant="outline">Outline</Badge>
      </Row>
      <Row label="Sizes">
        <SizeRamp render={(s) => <Badge size={s} variant="accent">Live</Badge>} />
      </Row>
    </div>
  )
}

function AvatarDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <Row label="Sizes">
        <SizeRamp render={(s) => <Avatar name="Reza Quinn" size={s} />} />
      </Row>
      <Row label="With status">
        <Avatar name="Reza Quinn" status="online" />
        <Avatar name="Mira Voss" status="caution" />
        <Avatar name="Kai Ortiz" status="fault" />
        <Avatar name="June Park" status="offline" />
      </Row>
    </div>
  )
}

function CardDemo() {
  return (
    <div
      style={{
        display: 'grid',
        // auto-fit, not '1fr 1fr': the pair stacks to one column rather than
        // crushing both when the preview gets narrow.
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: tokens.spacing[5],
        width: '100%',
        maxWidth: 720,
      }}
    >
      <Card>
        <CardHeader>
          <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[1] }}>
            <span
              style={{
                fontFamily: tokens.typography.fontMono,
                fontSize: tokens.typography.size.xs,
                color: `var(--at-text-muted, ${tokens.color.text.muted})`,
                textTransform: 'uppercase',
                letterSpacing: tokens.typography.tracking.widest,
              }}
            >
              /// Default
            </span>
            <CardTitle>Default card</CardTitle>
          </div>
          <Badge variant="default">Idle</Badge>
        </CardHeader>
        <CardContent>
          <CardDescription>
            Sharp corners with bracket markers. The brackets are the frame.
          </CardDescription>
        </CardContent>
        <CardFooter>
          <Button size="sm" variant="outline">Configure</Button>
        </CardFooter>
      </Card>
      <Card variant="glow">
        <CardHeader>
          <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[1] }}>
            <span
              style={{
                fontFamily: tokens.typography.fontMono,
                fontSize: tokens.typography.size.xs,
                color: `var(--at-text-muted, ${tokens.color.text.muted})`,
                textTransform: 'uppercase',
                letterSpacing: tokens.typography.tracking.widest,
              }}
            >
              /// Glow
            </span>
            <CardTitle>Highlight card</CardTitle>
          </div>
          <Badge variant="accent">Live</Badge>
        </CardHeader>
        <CardContent>
          <CardDescription>Tinted accent gradient surface.</CardDescription>
        </CardContent>
        <CardFooter>
          <Button size="sm">Save</Button>
        </CardFooter>
      </Card>
    </div>
  )
}

function CornerMarkersDemo() {
  return (
    <div style={{ display: 'flex', gap: tokens.spacing[5], flexWrap: 'wrap' }}>
      {[
        { label: 'Default', props: {} },
        { label: 'Larger', props: { size: 18 } },
        { label: 'Inset 6px', props: { offset: 6 } },
        { label: 'Accent', props: { color: tokens.color.accent[300] } },
      ].map(({ label, props }) => (
        <div
          key={label}
          style={{
            position: 'relative',
            width: 180,
            height: 100,
            background: `var(--at-surface-raised, ${tokens.color.surface.raised})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CornerMarkers {...props} />
          <span
            style={{
              fontFamily: tokens.typography.fontMono,
              fontSize: tokens.typography.size.xs,
              color: `var(--at-text-muted, ${tokens.color.text.muted})`,
              textTransform: 'uppercase',
              letterSpacing: tokens.typography.tracking.widest,
            }}
          >
            {label}
          </span>
        </div>
      ))}
    </div>
  )
}

function InputDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 720 }}>
      <Row label="Sizes">
        <SizeRamp
          direction="column"
          render={(s) => <Input size={s} placeholder="Enter a display name" style={{ width: 260 }} />}
        />
      </Row>
      <div
        style={{
          display: 'grid',
          // auto-fit so the pair stacks instead of squeezing on a narrow card
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: tokens.spacing[5],
          width: '100%',
        }}
      >
        <Input label="Display name" placeholder="Enter a display name" />
        <Input label="Search" icon={Search} placeholder="Search" />
        <Input label="Email" icon={Mail} placeholder="you@company.com" />
        <Input label="Validation" defaultValue="INVALID" error="Field cannot be empty" />
      </div>
    </div>
  )
}

function SelectDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 720 }}>
      <Row label="Sizes">
        <SizeRamp
          direction="column"
          render={(s) => (
            <div style={{ width: 260 }}>
              <Select size={s} aria-label="Region" placeholder="Select a region" options={SELECT_OPTIONS} />
            </div>
          )}
        />
      </Row>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: tokens.spacing[5],
          width: '100%',
        }}
      >
        <Select label="Region" defaultValue="fra" hint="Data stays in this region." options={SELECT_OPTIONS} />
        <Select label="Backup region" placeholder="Select a region" error="Select a region to continue" options={SELECT_OPTIONS} />
      </div>
    </div>
  )
}

function SearchFieldDemo() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: tokens.spacing[5],
        width: '100%',
        maxWidth: 520,
      }}
    >
      <Row label="Sizes">
        <SizeRamp
          direction="column"
          render={(s) => <SearchField size={s} placeholder="Search anything" style={{ width: 320 }} />}
        />
      </Row>
      <SearchField placeholder="Search anything" />
      <SearchField placeholder="Search tracks, channels, waveforms" shortcut="⌘ F" />
      <SearchField placeholder="No shortcut" shortcut={null} />
      <SearchField defaultValue="invoice 2043" />
    </div>
  )
}

const NAV_ITEMS = [
  { icon: Compass, label: 'Overview' },
  { icon: Activity, label: 'Activity' },
  { icon: ChartLine, label: 'Reports' },
  { icon: Bell, label: 'Alerts' },
  { icon: Users, label: 'Members' },
  { icon: Database, label: 'Logs' },
  { icon: Gear, label: 'Settings' },
]

const INITIAL_CHATS = [
  { id: 'c1', title: 'Deorbit burn checklist', pinned: true },
  { id: 'c2', title: 'Telemetry gaps on node 7', pinned: false },
  { id: 'c3', title: 'Q3 launch cadence', pinned: false },
  { id: 'c4', title: 'Ground station handover', pinned: false },
]

// Metadata label over a group of rows. Faint is right here: it names the
// group, it is not a value.
function GroupLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        padding: `${tokens.spacing[3]} ${tokens.spacing[3]} ${tokens.spacing[1]}`,
        fontFamily: tokens.typography.fontMono,
        fontSize: tokens.typography.size.xs,
        color: `var(--at-text-faint, ${tokens.color.text.faint})`,
        textTransform: 'uppercase',
        letterSpacing: tokens.typography.tracking.widest,
      }}
    >
      {children}
    </div>
  )
}

// A chat list: `selected` marks the open chat (neutral, not the current page),
// and each row's `action` is a sm PanelMenu of things to do to that chat.
// Rename swaps the row for an inline field; Pin moves the row between the
// Pinned and Recent groups.
function ChatList() {
  const [chats, setChats] = useState(INITIAL_CHATS)
  const [openId, setOpenId] = useState('c2')
  const [renamingId, setRenamingId] = useState<string | null>(null)
  // A menu item that moves or replaces the row puts focus back on that row
  // itself: the menu's own focus return targets a trigger that may have just
  // unmounted. Runs after the menu's effect, so it has the last word.
  const [focusId, setFocusId] = useState<string | null>(null)
  const rows = useRef<Record<string, HTMLButtonElement | null>>({})
  const renameDone = useRef(false)

  useEffect(() => {
    if (!focusId) return
    rows.current[focusId]?.focus()
    setFocusId(null)
  }, [focusId])

  const togglePin = (id: string) => {
    setChats((list) => list.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c)))
    setFocusId(id)
  }
  const finishRename = (id: string, value: string | null) => {
    if (renameDone.current) return
    renameDone.current = true
    const title = value?.trim()
    if (title) setChats((list) => list.map((c) => (c.id === id ? { ...c, title } : c)))
    setRenamingId(null)
    setFocusId(id)
  }

  const pinned = chats.filter((c) => c.pinned)
  const recent = chats.filter((c) => !c.pinned)
  // One flat keyed list, group labels included, so a pinned row MOVES rather
  // than remounting in a second container.
  const entries = [
    ...(pinned.length ? [{ group: 'Pinned' }, ...pinned] : []),
    ...(recent.length ? [{ group: 'Recent' }, ...recent] : []),
  ]

  return (
    <div
      style={{
        width: 240,
        paddingBottom: tokens.spacing[1],
        background: `var(--at-surface-raised, ${tokens.color.surface.raised})`,
        position: 'relative',
      }}
    >
      <CornerMarkers />
      {entries.map((entry) => {
        if ('group' in entry) return <GroupLabel key={entry.group}>{entry.group}</GroupLabel>
        const chat = entry
        if (renamingId === chat.id) {
          return (
            // 28px sm field plus 4px above and below keeps the 36px row height.
            <div key={chat.id} style={{ padding: `${tokens.spacing[1]} 0` }}>
              <Input
                size="sm"
                aria-label="Chat name"
                defaultValue={chat.title}
                autoFocus
                onFocus={(e) => e.target.select()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') finishRename(chat.id, e.currentTarget.value)
                  if (e.key === 'Escape') finishRename(chat.id, null)
                }}
                onBlur={(e) => finishRename(chat.id, e.currentTarget.value)}
              />
            </div>
          )
        }
        return (
          <NavItem
            key={chat.id}
            ref={(el) => {
              rows.current[chat.id] = el
            }}
            icon={MessageCircle}
            label={chat.title}
            selected={openId === chat.id}
            onClick={() => setOpenId(chat.id)}
            action={
              <PanelMenu
                size="sm"
                ariaLabel={`${chat.title} options`}
                items={[
                  {
                    label: 'Rename',
                    icon: Pen2,
                    onSelect: () => {
                      renameDone.current = false
                      setRenamingId(chat.id)
                    },
                  },
                  { label: chat.pinned ? 'Unpin' : 'Pin', icon: Pin, onSelect: () => togglePin(chat.id) },
                ]}
              />
            }
          />
        )
      })}
    </div>
  )
}

function NavItemDemo() {
  // One current page shared by both rails, so a click on either moves the
  // active row in both.
  const [current, setCurrent] = useState(0)
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: tokens.spacing[5], alignItems: 'flex-start' }}>
      {/* LayoutGroup so the active edge line slides between rows. */}
      <LayoutGroup id="nav-demo-expanded">
        <div
          style={{
            width: 260,
            background: `var(--at-surface-raised, ${tokens.color.surface.raised})`,
            position: 'relative',
          }}
        >
          <CornerMarkers />
          {NAV_ITEMS.map((item, i) => (
            <NavItem
              key={item.label}
              icon={item.icon}
              label={item.label}
              active={i === current}
              onClick={() => setCurrent(i)}
            />
          ))}
        </div>
      </LayoutGroup>

      {/* The same list collapsed to an icon rail. Same component: the accent
          glyph and the same trailing edge line mark the current row, so the
          rail reads the same folded or open. The label is still there for
          screen readers. Its own layoutGroupId, so its line never slides
          across to the expanded list. */}
      <LayoutGroup id="nav-demo-rail">
        <div
          style={{
            width: 56,
            background: `var(--at-surface-raised, ${tokens.color.surface.raised})`,
            position: 'relative',
          }}
        >
          <CornerMarkers />
          {NAV_ITEMS.map((item, i) => (
            <Tooltip
              key={item.label}
              label={item.label}
              position="right"
              // inline-flex by default, which would shrink-wrap the row and
              // leave the hover fill and tap target narrower than the rail.
              style={{ display: 'flex', width: '100%' }}
            >
              <NavItem
                collapsed
                icon={item.icon}
                label={item.label}
                active={i === current}
                layoutGroupId="andromeda-navitem-indicator-rail"
                onClick={() => setCurrent(i)}
              />
            </Tooltip>
          ))}
        </div>
      </LayoutGroup>

      <ChatList />
    </div>
  )
}

function ProgressBarDemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[5], width: '100%', maxWidth: 520 }}>
      <ProgressBar label="Storage Used" value={72} variant="default" />
      <ProgressBar label="Bandwidth" value={48} variant="warning" />
      <ProgressBar label="Memory Critical" value={91} variant="fault" />
    </div>
  )
}

// Organic demo telemetry — deterministic (no Math.random) so SSR/client agree.
const _tdFract = (x) => x - Math.floor(x)
const _tdNoise = (i, s) => _tdFract(Math.sin((i + 1) * 12.9898 + s * 78.233) * 43758.5453)
const _tdClamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
const TREND_DATA = Array.from({ length: 18 }, (_, i) => {
  const planned = _tdClamp(
    Math.round(120 + Math.sin(i / 4) * 14 + Math.sin(i / 1.7 + 1) * 9 + (_tdNoise(i, 1) - 0.5) * 26),
    78,
    150,
  )
  return {
    t: i + 1,
    planned,
    actual: Math.round(planned * (0.78 + _tdNoise(i, 2) * 0.18)),
    reserve: Math.round(20 + (_tdNoise(i, 3) - 0.5) * 5),
  }
})

function TrendChartDemo() {
  return (
    <div style={{ position: 'relative', background: `var(--at-surface-raised, ${tokens.color.surface.raised})`, padding: tokens.spacing[5], width: '100%', maxWidth: 640 }}>
      <CornerMarkers />
      <TrendChart
        data={TREND_DATA}
        title="Throughput vs plan"
        yLabel="Requests / sec"
        // `t` is a day of the month, so the axis and the tooltip heading read as dates.
        formatX={(d) => `Sep ${d}`}
        height={220}
        series={[
          { key: 'planned', label: 'Planned', role: 'baseline' },
          { key: 'actual', label: 'Actual', role: 'live' },
          { key: 'reserve', label: 'Reserve', role: 'context' },
        ]}
      />
    </div>
  )
}

function HeatGridDemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[6] }}>
      <HeatGrid value={60} label="Window risk" />
      <div style={{ display: 'flex', gap: tokens.spacing[8], flexWrap: 'wrap' }}>
        <HeatGrid value={25} cellSize={16} gap={2} label="Low" />
        <HeatGrid value={85} cellSize={16} gap={2} label="High" />
      </div>
    </div>
  )
}

// Two funnels, because the interesting thing about this chart is not its
// shape but what its colour is allowed to mean.
//
// The first declares no tones, so every band rests in neutral ink: nothing
// about any single stage is a reading, so nothing earns colour.
// The second derives a tone per stage from that stage's own step conversion,
// which is the only sanctioned reason a band changes colour — never to tell
// the five stages apart, which the labels already do.
// Fault is reserved for the ONE step that actually falls out. At a 0.75 cut
// every ordinary step read as a failure and three of five bands went red, which
// left the genuinely bad step with nothing louder to say.
const FUNNEL_TONE = (share: number) =>
  share >= 0.85 ? 'accent' : share >= 0.6 ? 'warning' : 'fault'

const FUNNEL_STAGES = [
  { id: 'awareness', label: 'Awareness', value: 4100 },
  { id: 'interest', label: 'Interest', value: 2957 },
  { id: 'consideration', label: 'Consideration', value: 2184 },
  { id: 'intent', label: 'Intent', value: 1038 },
  { id: 'purchase', label: 'Purchase', value: 820 },
]

const FUNNEL_TONED = FUNNEL_STAGES.map((stage, i) => ({
  ...stage,
  tone: i === 0 ? 'accent' : FUNNEL_TONE(stage.value / FUNNEL_STAGES[i - 1].value),
}))

function MetricChartDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <MetricChart label="/// API" title="Response time" unit="ms" />
    </div>
  )
}

function FunnelChartDemo() {
  return (
    <div style={{ width: '100%' }}>
      <Row label="Overall conversion">
        <FunnelChart stages={FUNNEL_STAGES} height={160} style={{ width: '100%' }} />
      </Row>
      <Row label="Step conversion, tone from the data">
        <FunnelChart
          stages={FUNNEL_TONED}
          percentOf="previous"
          height={160}
          style={{ width: '100%' }}
        />
      </Row>
    </div>
  )
}

function GaugeDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <Row label="Sizes">
        <SizeRamp render={(s) => <Gauge size={s} value={68} />} />
      </Row>
      <Row label="Variants">
        <Gauge variant="accent" value={82} label="CPU" />
        <Gauge variant="warning" value={64} label="BATTERY" />
        <Gauge variant="fault" value={12} label="DISK FREE" />
      </Row>
    </div>
  )
}

function WaveformDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640, display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Waveform />
      <Waveform height={80} showBars={false} />
    </div>
  )
}

function MediaCardDemo() {
  return (
    <div
      style={{
        width: '100%',
        maxWidth: 720,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 16,
      }}
    >
      <MediaCard
        code="MIX-01"
        title="Your Mix"
        meta="Updates daily"
        action="play"
        image={SAMPLE_COVERS.starlightConductor.dark}
        lightImage={SAMPLE_COVERS.starlightConductor.light}
      />
      <MediaCard
        code="CH-04"
        title="Deep Focus"
        meta="Ambient · 2h"
        action="cta"
        ctaLabel="Open"
        image={SAMPLE_COVERS.earthOverlook.dark}
        lightImage={SAMPLE_COVERS.earthOverlook.light}
      />
    </div>
  )
}

function DataTableDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 720 }}>
      <DataTable selectedRowKey="track-02" />
    </div>
  )
}

function MusicPlayerDemo() {
  return (
    <div style={{ width: '100%' }}>
      <WiredMusicPlayer playing />
    </div>
  )
}

function PlanetDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640, height: 460, position: 'relative', margin: '0 auto' }}>
      <Planet />
    </div>
  )
}

// Orb, Nodes, Burst and Cube are Objects: set-pieces, one per surface, framed by
// the system's own Card instead of floating on a bare page. One shared frame —
// the only thing that differs between them is the title and the body.
// The box is deliberately large: an Object fills a surface, and at 280px it
// reads as a widget instead.
function ObjectPanel({ title, children }) {
  return (
    <Card style={{ width: '100%', maxWidth: 640, margin: '0 auto' }}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <div style={{ padding: tokens.spacing[4] }}>
        <div style={{ height: 420, position: 'relative' }}>{children}</div>
      </div>
    </Card>
  )
}

function OrbDemo() {
  return (
    <ObjectPanel title="Core">
      <Orb />
    </ObjectPanel>
  )
}

function NodesDemo() {
  return (
    <ObjectPanel title="Signal lattice">
      <Nodes />
    </ObjectPanel>
  )
}

function BurstDemo() {
  return (
    <ObjectPanel title="Convergence">
      <Burst />
    </ObjectPanel>
  )
}

function CubeDemo() {
  return (
    <ObjectPanel title="Lattice">
      <Cube />
    </ObjectPanel>
  )
}

function StatTileDemo() {
  return (
    <div style={{ display: 'flex', gap: tokens.spacing[5], flexWrap: 'wrap' }}>
      <StatTile label="Throughput" code="REQ-01" value="7842" unit="rps" delta={2.4} deltaLabel="vs prior period" />
      {/* Latency falling is an improvement — polarity keeps the ▼ accent, not fault. */}
      <StatTile label="Latency" code="LAT-02" value="412" unit="ms" delta={-1.2} polarity="lower-is-better" deltaLabel="vs prior period" />
      <StatTile label="Errors" code="ERR-03" value="1.04" unit="%" />
      {/* Bare tiles drop their own frame and share one Card, split by hairlines. */}
      <Card style={{ width: '100%' }}>
        <CardContent style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
          {[
            { prefix: '$', value: '12', suffix: 'B', label: 'Moved last year' },
            { value: '3.4', suffix: 'M', label: 'People and teams on board' },
            { value: '24', suffix: '/7', label: 'Human support, every day' },
          ].map((item, i) => (
            <StatTile
              key={item.label}
              bare
              size="lg"
              labelPosition="bottom"
              {...item}
              style={i === 0 ? { paddingRight: tokens.spacing[6] } : { paddingInline: tokens.spacing[6], borderLeft: `1px solid var(--at-border-subtle, ${tokens.color.border.subtle})` }}
            />
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function TagDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <Row label="Variants">
        <Tag variant="default">Default</Tag>
        <Tag variant="accent">Accent</Tag>
        <Tag variant="warning">Warning</Tag>
        <Tag variant="fault">Fault</Tag>
      </Row>
      <Row label="Sizes">
        <SizeRamp render={(s) => <Tag size={s} variant="accent">Accent</Tag>} />
      </Row>
      <Row label="Dismissible">
        <Tag variant="default" onClose={() => {}}>Removable</Tag>
        <Tag variant="accent" onClose={() => {}}>Active filter</Tag>
      </Row>
    </div>
  )
}

function CheckboxDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <Row label="States">
        <Checkbox label="Unchecked" />
        <Checkbox label="Checked" defaultChecked />
        <Checkbox label="Disabled" disabled />
        <Checkbox label="Disabled checked" disabled defaultChecked />
      </Row>
      <Row label="Sizes">
        <SizeRamp sizes={['md', 'lg']} render={(s) => <Checkbox size={s} label={s} defaultChecked />} />
      </Row>
    </div>
  )
}

function ChoiceCardDemo() {
  // Capture scene: the selection moment — one committed card between two
  // resting siblings, the approved matrix look at md.
  return (
    <div style={{ width: '100%', maxWidth: 480, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <ChoiceCard control="radio" title="Standard" description="Balanced speed and cost." value="standard" />
      <ChoiceCard control="radio" title="Express" description="Faster, at a higher cost." value="express" defaultChecked />
      <ChoiceCard control="radio" title="Custom" description="Full control over every setting." value="custom" />
    </div>
  )
}

function RadioDemo() {
  const [value, setValue] = useState('default')
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <Row label="Group">
        <RadioGroup
          value={value}
          onValueChange={setValue}
          style={{ flexDirection: 'row', gap: tokens.spacing[4] }}
        >
          <Radio value="default" label="Default" />
          <Radio value="alternate" label="Alternate" />
          <Radio value="ground" label="Ground" />
          <Radio value="disabled" label="Restricted" disabled />
        </RadioGroup>
      </Row>
      <Row label="Sizes">
        <SizeRamp sizes={['md', 'lg']} render={(s) => <Radio size={s} label={s} defaultChecked />} />
      </Row>
      <Row label="Standalone">
        <Radio label="Standalone" defaultChecked />
        <Radio label="Off" />
      </Row>
    </div>
  )
}

function TableDemo() {
  // Every header states that it sorts; only the active one states a direction.
  // The primitive paints the marker and sets aria-sort — the reordering below
  // is the caller's job, which is exactly the split this demo is showing.
  const [sort, setSort] = useState<{ key: 'lvl' | 'vol'; dir: 'asc' | 'desc' } | null>({ key: 'lvl', dir: 'asc' })
  const marker = (key: 'lvl' | 'vol') =>
    sort?.key === key ? sort.dir : ('sortable' as const)
  const toggle = (key: 'lvl' | 'vol') =>
    setSort((prev) => (prev?.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }))
  const rows = [
    { id: 'AB-00032734', part: 'X60 BJGJ29839281', source: 'US, Denver - 24071',       lvl: 66, vol: '10.9985' },
    { id: 'AB-00032612', part: 'X62 BAGJ28599202', source: 'US, New York - 25018',     lvl: 86, vol: '7.28699' },
    { id: 'AB-00032736', part: 'X61 BHH09027512',  source: 'US, San Francisco - 27381', lvl: 75, vol: '8.85221' },
  ]
  return (
    <div style={{ width: '100%', position: 'relative', background: `var(--at-surface-raised, ${tokens.color.surface.raised})` }}>
      <TableStyles />
      <Table>
        <TableHead>
          <TableRow hoverable={false}>
            <TableHeader>Order ID</TableHeader>
            <TableHeader>Part ID</TableHeader>
            <TableHeader>Source Location</TableHeader>
            <TableHeader sort={marker('lvl')} style={{ cursor: 'pointer' }} onClick={() => toggle('lvl')}>
              Source Level
            </TableHeader>
            <TableHeader sort={marker('vol')} style={{ cursor: 'pointer' }} onClick={() => toggle('vol')}>
              Total Volume
            </TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((r, i) => (
            <TableRow key={r.id} selected={i === 1}>
              <TableCell muted>{r.id}</TableCell>
              <TableCell>{r.part}</TableCell>
              <TableCell muted>{r.source}</TableCell>
              <TableCell>{r.lvl}%</TableCell>
              <TableCell>{r.vol}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function TooltipDemo() {
  // The poster hovers a bottom-row button. The spacer at the end is the room
  // its bubble opens into: the capture fits the demo by its children's boxes,
  // so padding would not count.
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[8] }}>
      <Row label="Position · top (default)">
        <Tooltip label="Refresh">
          <IconButton aria-label="Refresh" icon={RotateCw} />
        </Tooltip>
        <Tooltip label="Settings">
          <IconButton aria-label="Settings" icon={Gear} />
        </Tooltip>
        <Tooltip label="Notifications">
          <IconButton aria-label="Notifications" icon={Bell} />
        </Tooltip>
      </Row>
      <Row label="Position · bottom">
        <Tooltip label="Refresh" position="bottom">
          <IconButton aria-label="Refresh" icon={RotateCw} />
        </Tooltip>
        <Tooltip label="Settings" position="bottom">
          <IconButton aria-label="Settings" icon={Gear} />
        </Tooltip>
      </Row>
      <div aria-hidden style={{ height: 1 }} />
    </div>
  )
}

function ToggleDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <Row label="States">
        <Toggle label="Off" />
        <Toggle label="On" defaultChecked />
        <Toggle label="Disabled" disabled />
        <Toggle label="Disabled on" disabled defaultChecked />
      </Row>
      <Row label="Sizes">
        <SizeRamp sizes={['md', 'lg']} render={(s) => <Toggle size={s} label={s} defaultChecked />} />
      </Row>
    </div>
  )
}

function SkeletonDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <Row label="Sizes">
        <SizeRamp
          sizes={['sm', 'md']}
          render={(s) => (
            <div style={{ width: 240 }}>
              <Skeleton size={s} />
            </div>
          )}
        />
      </Row>
    </div>
  )
}

function SuggestionDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <Row label="Default">
        <Suggestion icon={Sparkle}>Summarize</Suggestion>
        <Suggestion>Draft a reply</Suggestion>
        <Suggestion selected>Selected</Suggestion>
      </Row>
      <Row label="Sizes">
        <SizeRamp sizes={['sm', 'md']} render={(s) => <Suggestion size={s} icon={Sparkle}>Suggestion</Suggestion>} />
      </Row>
    </div>
  )
}

const TABS_DEMO = [
  { value: 'spend', label: 'Everyday spending', text: 'One account for pay day, bills and the small things in between.' },
  { value: 'pay', label: 'Paying people', text: 'Pay friends, contractors or suppliers, with a check on every payment.' },
  { value: 'abroad', label: 'Sending abroad', text: 'See the rate and the fee before you send.' },
]

function TabsDemo() {
  const panel = {
    margin: 0,
    paddingTop: 16,
    fontFamily: 'var(--andromeda-font-sans)',
    fontSize: 'var(--andromeda-text-sm)',
    lineHeight: 'var(--andromeda-leading-text-sm)',
    color: 'var(--andromeda-text-secondary)',
  }
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <Row label="Horizontal">
        <Tabs defaultValue="spend">
          <TabsList aria-label="Use cases">
            {TABS_DEMO.map((t) => (
              <TabsTrigger key={t.value} value={t.value}>{t.label.split(' ')[0]}</TabsTrigger>
            ))}
          </TabsList>
          {TABS_DEMO.map((t) => (
            <TabsContent key={t.value} value={t.value}><p style={panel}>{t.text}</p></TabsContent>
          ))}
        </Tabs>
      </Row>
      <Row label="Vertical, with index and description">
        <div style={{ width: '100%', maxWidth: 440 }}>
          <Tabs defaultValue="spend" orientation="vertical">
            <TabsList aria-label="Use cases">
              {TABS_DEMO.map((t, i) => (
                <TabsTrigger key={t.value} value={t.value} leading={String(i + 1).padStart(2, '0')} description={t.text}>
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </Row>
    </div>
  )
}

// ─── AI chat set ─────────────────────────────────────────────────────────────
// Composed the way a chat surface uses them, and every control is wired: the
// wired pieces live beside their matrix declarations (./matrix/*) and are
// reused here, so the poster and the component page run the same behaviour.

const aiBody = {
  margin: 0,
  // Custom properties, not token paths: the section sits inside the root that
  // writes them, and a module-level token path would throw on a degraded
  // build whose fallback tokens lack it.
  fontFamily: 'var(--andromeda-font-sans)',
  fontSize: 'var(--andromeda-text-sm)',
  lineHeight: 'var(--andromeda-leading-text-sm)',
  color: `var(--andromeda-text-secondary, ${tokens.color.text.secondary})`,
}

function MessageDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640, display: 'flex', flexDirection: 'column', gap: tokens.spacing[5] }}>
      <UserTurn />
      <AssistantTurn />
    </div>
  )
}

// A done step whose body is the receipt of what it wrote: an outline Item
// whose one action downloads that file.
function ReceiptItem() {
  return (
    <Item variant="outline" size="sm">
      <ItemMedia>
        <FileSpreadsheet size="1em" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>q3-pipeline-risk.csv</ItemTitle>
        <ItemDescription>3 rows · 4 KB</ItemDescription>
      </ItemContent>
      <ItemActions>
        <IconButton size="sm" variant="ghost" icon={Download} aria-label="Download q3-pipeline-risk.csv" onClick={downloadRiskCsv} />
      </ItemActions>
    </Item>
  )
}

function ToolDemo() {
  // One step per status, stacked spacing[1] apart the way they sit inside an
  // assistant turn. Done and failed steps open; running and stopped cannot.
  return (
    <div style={{ width: 360, maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: tokens.spacing[1] }}>
      <Tool title="Searched the web" duration={1240}>
        <p style={aiBody}>Read 3 sources on Q3 renewals and kept the two with dated figures.</p>
      </Tool>
      <Tool title="Wrote the risk table" duration={860} defaultOpen>
        <ReceiptItem />
      </Tool>
      <Tool title="Queried the CRM" status="error">
        <p style={aiBody}>The CRM returned 429 Too Many Requests. Nothing was read.</p>
      </Tool>
      <Tool title="Drafting the summary" status="stopped" />
      <Tool title="Scoring each deal" status="running" />
    </div>
  )
}

function ArtifactDemo() {
  return (
    <div style={{ width: 640, maxWidth: '100%' }}>
      <LiveArtifact />
    </div>
  )
}

function PromptInputDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640, display: 'flex', flexDirection: 'column', gap: tokens.spacing[5] }}>
      <LiveComposer draft="Summarize the three riskiest Q3 deals" tools={<ModelPicker side="auto" />} />
      <LiveComposer status="streaming" />
    </div>
  )
}

function ComboboxDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 420 }}>
      <Row label="Search chats and accounts">
        <div style={{ width: 360, maxWidth: '100%' }}>
          <PickerCombobox />
        </div>
      </Row>
      <Row label="Sizes">
        <SizeRamp
          sizes={['sm', 'md']}
          render={(s) => (
            <div style={{ width: 240 }}>
              <PickerCombobox size={s} />
            </div>
          )}
        />
      </Row>
    </div>
  )
}

const CONNECTIONS = [
  { id: 'warehouse', label: 'Warehouse', detail: 'Synced 4 minutes ago', icon: Database, on: true },
  { id: 'calendar', label: 'Calendar', detail: 'Read only', icon: Calendar, on: false },
]

// A popover of mixed content: rows that each carry their own switch. The
// rows stay plain (the switch is the hit area), so they do not lift.
function ConnectionsPopover() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <IconButton variant="outline" icon={PlugsConnected} aria-label="Connections" />
      </PopoverTrigger>
      <PopoverContent side="bottom" width={280} aria-label="Connections">
        <PopoverLabel>Data</PopoverLabel>
        {CONNECTIONS.map((c) => {
          const Icon = c.icon
          return (
            <Item key={c.id} size="sm">
              <ItemMedia>
                <Icon size="1em" />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{c.label}</ItemTitle>
                <ItemDescription>{c.detail}</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Toggle size="sm" defaultChecked={c.on} aria-label={`Use ${c.label}`} />
              </ItemActions>
            </Item>
          )
        })}
        <PopoverSeparator />
        <PopoverLabel>Web</PopoverLabel>
        <Item size="sm">
          <ItemMedia>
            <GlobeSimple size="1em" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Search the web</ItemTitle>
          </ItemContent>
          <ItemActions>
            <Toggle size="sm" defaultChecked aria-label="Search the web" />
          </ItemActions>
        </Item>
      </PopoverContent>
    </Popover>
  )
}

function PopoverDemo() {
  return (
    <div style={{ display: 'flex', gap: tokens.spacing[8], alignItems: 'flex-start', flexWrap: 'wrap', minHeight: 260 }}>
      <Row label="Model picker">
        <ModelPicker defaultOpen />
      </Row>
      <Row label="Mixed content">
        <ConnectionsPopover />
      </Row>
    </div>
  )
}

const ACCORDION_DEMO = [
  { q: 'How long does opening an account take?', a: 'About five minutes. Confirm your email, show one photo ID, and the wallet opens as soon as the check clears.' },
  { q: 'When does a transfer arrive?', a: 'Between accounts, at once. To a bank, usually the same day; abroad, within one or two working days.' },
  { q: 'What does sending money abroad cost?', a: 'The exact rate and fee appear before you confirm, and that is what you pay.' },
  { q: 'Can I cancel at any time?', a: 'Yes. Move back to the free plan in settings and keep your wallet and its history.' },
]

function AccordionDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 520 }}>
      <Accordion as="ol" type="single" collapsible defaultValue="0">
        {ACCORDION_DEMO.map((item, i) => (
          <AccordionItem key={item.q} value={String(i)}>
            <AccordionTrigger leading={String(i + 1).padStart(2, '0')}>{item.q}</AccordionTrigger>
            <AccordionContent>{item.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}

function CollapsibleDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 420 }}>
      <Row label="Open · guide">
        <div style={{ width: 360, maxWidth: '100%' }}>
          <Collapsible defaultOpen>
            <CollapsibleTrigger meta="3 sources">Searched the web</CollapsibleTrigger>
            <CollapsibleContent guide>
              <p style={aiBody}>Read 3 sources on Q3 renewals and kept the two with dated figures.</p>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </Row>
      <Row label="Closed">
        <div style={{ width: 360, maxWidth: '100%' }}>
          <Collapsible>
            <CollapsibleTrigger meta="2 options">Advanced settings</CollapsibleTrigger>
            <CollapsibleContent>
              <Toggle size="sm" label="Cite sources" defaultChecked />
              <Toggle size="sm" label="Search the web" />
            </CollapsibleContent>
          </Collapsible>
        </div>
      </Row>
      <Row label="Sizes">
        <SizeRamp
          sizes={['sm', 'md']}
          render={(s) => (
            <div style={{ width: 200 }}>
              <Collapsible>
                <CollapsibleTrigger size={s}>Details</CollapsibleTrigger>
                <CollapsibleContent>
                  <p style={aiBody}>Opened from the {s} row.</p>
                </CollapsibleContent>
              </Collapsible>
            </div>
          )}
        />
      </Row>
    </div>
  )
}

function ItemDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 420 }}>
      <Row label="Default · rows in a list">
        <div style={{ width: 360, maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: tokens.spacing[1] }}>
          {CONNECTIONS.map((c) => {
            const Icon = c.icon
            return (
              <Item key={c.id}>
                <ItemMedia>
                  <Icon size="1em" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{c.label}</ItemTitle>
                  <ItemDescription>{c.detail}</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Toggle size="sm" defaultChecked={c.on} aria-label={`Use ${c.label}`} />
                </ItemActions>
              </Item>
            )
          })}
        </div>
      </Row>
      <Row label="Outline · a receipt">
        <div style={{ width: 360, maxWidth: '100%' }}>
          <Item variant="outline">
            <ItemMedia variant="icon">
              <FileSpreadsheet size="1em" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>q3-pipeline-risk.csv</ItemTitle>
              <ItemDescription>3 rows · written by the agent</ItemDescription>
            </ItemContent>
            <ItemActions>
              <IconButton size="sm" variant="ghost" icon={Download} aria-label="Download q3-pipeline-risk.csv" onClick={downloadRiskCsv} />
            </ItemActions>
          </Item>
        </div>
      </Row>
      <Row label="Sizes">
        <SizeRamp
          sizes={['sm', 'md']}
          render={(s) => (
            <div style={{ width: 180 }}>
              <Item size={s} variant="outline">
                <ItemMedia>
                  <Database size="1em" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>Warehouse</ItemTitle>
                </ItemContent>
              </Item>
            </div>
          )}
        />
      </Row>
    </div>
  )
}

function SectionHeadingDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 960, display: 'flex', flexDirection: 'column', gap: 64 }}>
      <SectionHeading
        eyebrow="Why Andromeda"
        title="Your money, clear at a glance"
        description="Three things every account does from day one."
      />
      <SectionHeading
        align="left"
        eyebrow="FAQ"
        title="Questions, answered"
        description="Short answers to what people ask before they open an account."
      />
      <SectionHeading
        align="split"
        eyebrow="Plans"
        title="Simple pricing that grows with you"
        description="Every plan includes the multi-currency wallet and free transfers between accounts. Change or cancel at any time."
        actions={<Button variant="outline">Compare plans</Button>}
      />
    </div>
  )
}

const BENTO_DEMO = [
  { title: 'Overview', text: 'Balances, income and spending for the month, across the wide panel.', colSpan: 2 },
  { title: 'Alerts', text: 'Payments that need a look, newest first.', rowSpan: 2 },
  { title: 'Cards', text: 'Every virtual card and what is left on it.' },
  { title: 'Savings', text: 'Pots and how close each is to its goal.' },
]

function BentoGridDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 960 }}>
      <BentoGrid columns={3}>
        {BENTO_DEMO.map(({ title, text, ...place }) => (
          <BentoGridItem key={title} asChild {...place}>
            <Card>
              <CardHeader>
                <CardTitle>{title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{text}</CardDescription>
              </CardContent>
            </Card>
          </BentoGridItem>
        ))}
      </BentoGrid>
    </div>
  )
}

const NAVBAR_LINKS = [
  { label: 'Toolkit', href: '#features' },
  { label: 'Use cases', href: '#solutions' },
  { label: 'Plans', href: '#pricing' },
  { label: 'Journal', href: '#insights' },
]

function NavbarBrand() {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: tokens.spacing[2],
        ...tokens.typography.role.label,
        fontWeight: tokens.typography.weight.semibold,
        color: `var(--at-text-primary, ${tokens.color.text.primary})`,
        whiteSpace: 'nowrap',
      }}
    >
      <Compass size={tokens.iconSize.xl} aria-hidden />
      Andromeda
    </span>
  )
}

// The fintech page's bar in a frame: static, since it does not sit at the
// top of a page scroller here.
function NavbarDemo() {
  return (
    <div
      style={{
        width: '100%',
        maxWidth: 960,
        border: `1px solid var(--at-border-subtle, ${tokens.color.border.subtle})`,
        overflow: 'hidden',
      }}
    >
      <Navbar
        sticky={false}
        brand={<NavbarBrand />}
        links={NAVBAR_LINKS}
        secondaryActions={<Button variant="ghost">Sign in</Button>}
        actions={<Button>Open account</Button>}
        menuActions={
          <>
            <Button>Open account</Button>
            <Button variant="outline">Sign in</Button>
          </>
        }
      />
    </div>
  )
}

// The Andromeda mark's two shapes on its 28 x 24 grid: the lockup draws
// them in the text ink, the wordmark fills them with its own.
const FOOTER_MARK = [
  'M0 24L13.1483 0L14.9111 7.19476C14.4502 8.0149 14.0026 8.81944 13.5507 9.63168L9.86787 16.2221C10.7337 15.869 11.6049 15.5292 12.4707 15.1762L16.531 13.5278L0 24Z',
  'M14.7637 0L19.9727 20.3637L27.9998 24C26.8086 21.7712 25.5259 19.5191 24.3008 17.3031L17.7544 5.4295C17.5204 5.00473 14.8816 0.132369 14.7637 0Z',
].map((d) => <path key={d} d={d} />)

const FOOTER_COLUMNS = [
  { title: 'Accounts', links: ['Personal', 'Joint', 'Business', 'Savings pots'] },
  { title: 'Tools', links: ['Exchange', 'Virtual cards', 'Spending reports', 'Team approvals'] },
  { title: 'Company', links: ['About', 'Journal', 'Careers', 'Security'] },
  { title: 'Legal', links: ['Terms', 'Privacy', 'Legal', 'Imprint'] },
].map(({ title, links }) => ({ title, links: links.map((label) => ({ label })) }))

function FooterBrand() {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: tokens.spacing[2],
        ...tokens.typography.role.label,
        fontWeight: tokens.typography.weight.semibold,
        color: `var(--at-text-primary, ${tokens.color.text.primary})`,
        whiteSpace: 'nowrap',
      }}
    >
      <svg
        aria-hidden
        viewBox="0 0 28 24"
        width={tokens.iconSize.xl}
        height={(tokens.iconSize.xl * 24) / 28}
        fill="currentColor"
      >
        {FOOTER_MARK}
      </svg>
      Andromeda
    </span>
  )
}

// The fintech page's footer in a frame, signing off with the wordmark.
function FooterDemo() {
  return (
    <div
      style={{
        width: '100%',
        maxWidth: 960,
        border: `1px solid var(--at-border-subtle, ${tokens.color.border.subtle})`,
        overflow: 'hidden',
      }}
    >
      <Footer
        brand={<FooterBrand />}
        description="Accounts, cards and transfers on one live screen."
        columns={FOOTER_COLUMNS}
        wordmark="Andromeda"
        wordmarkMark={FOOTER_MARK}
        wordmarkMarkViewBox="0 0 28 24"
      />
    </div>
  )
}

// The fintech page's three cards side by side, one per lacquer. A mouse over
// a card turns it toward the pointer and moves a light across it.
const PAYMENT_CARD_DEMO = [
  { tone: 'ember', kind: 'Debit', label: 'Everyday', last4: '4821', expiry: '08/29' },
  { tone: 'graphite', kind: 'Virtual', label: 'Travel', last4: '7305', expiry: '03/28' },
  { tone: 'steel', kind: 'Virtual', label: 'Bills', last4: '1190', expiry: '11/27' },
] as const

function PaymentCardDemo() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: tokens.spacing[6] }}>
      {PAYMENT_CARD_DEMO.map((card) => (
        <PaymentCard key={card.last4} brand="Andromeda" width={288} {...card} />
      ))}
    </div>
  )
}

const PRICING_DEMO = [
  {
    name: 'Starter',
    description: 'For one person and one wallet.',
    price: 0,
    period: 'Free for good, no card asked',
    cta: 'Open free account',
    features: ['One multi-currency wallet', 'Free transfers between accounts', 'One virtual card', 'Help by email'],
  },
  {
    name: 'Plus',
    description: 'For freelancers and households.',
    price: 29,
    period: 'per month',
    cta: 'Try Plus free for 30 days',
    featured: true,
    features: ['Everything in Starter', 'Up to 10 virtual cards', 'Lower fees abroad', 'Savings pots', 'Chat support'],
  },
  {
    name: 'Business',
    description: 'For teams that spend together.',
    price: 149,
    period: 'per month',
    cta: 'Book a call',
    features: ['Everything in Plus', 'A card for every teammate', 'Approval rules for payments', 'Accounting exports', 'API access'],
  },
]

function PricingCardDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 960 }}>
      <PricingGrid>
        {PRICING_DEMO.map((plan) => (
          <PricingCard key={plan.name} {...plan} featuredLabel="Most picked" />
        ))}
      </PricingGrid>
    </div>
  )
}

const LOGO_CLOUD_DEMO = ['Northwind', 'Lumen', 'Parallax', 'Vantage', 'Kestrel', 'Meridian']

function LogoCloudDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 720 }}>
      <LogoCloud
        label="Teams that already run their money on Andromeda"
        logos={LOGO_CLOUD_DEMO.map((name) => ({ name }))}
      />
    </div>
  )
}

const MARQUEE_DEMO = ['Payments', 'Cards', 'Payroll', 'Invoices', 'Treasury', 'Exchange', 'Reporting', 'Lending']

function MarqueeDemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[6], width: '100%', maxWidth: 720 }}>
      <Marquee aria-label="Products" gap={4}>
        {MARQUEE_DEMO.map((word) => (
          <Tag key={word}>{word}</Tag>
        ))}
      </Marquee>
      <Marquee aria-label="Products, reversed" reverse separator gap={8}>
        {MARQUEE_DEMO.map((word) => (
          <span
            key={word}
            style={{
              fontSize: tokens.typography.size.textLg,
              fontWeight: tokens.typography.weight.medium,
              color: `var(--andromeda-text-secondary, ${tokens.color.text.secondary})`,
              whiteSpace: 'nowrap',
            }}
          >
            {word}
          </span>
        ))}
      </Marquee>
    </div>
  )
}

const STEPPER_DEMO = [
  { title: 'Amount reserved', text: 'Held from your balance', time: '0.2 s' },
  { title: 'Recipient verified', text: 'Name and account checked', time: '0.4 s' },
  { title: 'Rate locked', text: 'The quote you confirmed', time: '0.3 s' },
  { title: 'Funds delivered', text: 'In the recipient account', time: '0.9 s' },
]

function StepperDemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[8], width: '100%', maxWidth: 360 }}>
      <Stepper activeStep={1} aria-label="Transfer in progress">
        {STEPPER_DEMO.map((step) => (
          <StepperItem key={step.title}>
            <StepperTitle>{step.title}</StepperTitle>
            <StepperDescription>{step.text}</StepperDescription>
            <StepperMeta>{step.time}</StepperMeta>
          </StepperItem>
        ))}
      </Stepper>
      <Stepper activeStep={STEPPER_DEMO.length} aria-label="Transfer complete">
        {STEPPER_DEMO.map((step) => (
          <StepperItem key={step.title}>
            <StepperTitle>{step.title}</StepperTitle>
            <StepperMeta>{step.time}</StepperMeta>
          </StepperItem>
        ))}
      </Stepper>
    </div>
  )
}

function SpinnerDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <Row label="Sizes">
        <SizeRamp render={(s) => <Spinner size={s} />} />
      </Row>
      <Row label="Variants">
        <Spinner variant="default" />
        <Spinner variant="accent" />
        <Spinner variant="warning" />
        <Spinner variant="fault" />
      </Row>
    </div>
  )
}

function SliderDemo() {
  const [a, setA] = useState(64)
  const [b, setB] = useState(38)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[5], width: '100%', maxWidth: 520 }}>
      <Row label="Sizes">
        <SizeRamp
          direction="column"
          // Slider's ladder starts at md; sm would index an entry that is gone.
          sizes={['md', 'lg']}
          render={(s) => <Slider size={s} value={64} showValue={false} style={{ width: 300 }} />}
        />
      </Row>
      <Slider label="Volume" unit="%" value={a} onValueChange={setA} />
      <Slider label="Rotation" unit="°" min={-30} max={30} value={b} onValueChange={setB} />
      <Slider label="Locked" value={50} disabled />
    </div>
  )
}

function TextareaDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 720 }}>
      <Row label="Sizes">
        <SizeRamp
          direction="column"
          render={(s) => <Textarea size={s} placeholder="Add a description" rows={2} style={{ width: 300 }} />}
        />
      </Row>
      {/* One line at rest; it grows with every line typed, up to six, then
          scrolls. No resize handle: the height is the field's to set. */}
      <Row label="Auto-grow">
        <div style={{ width: '100%', maxWidth: 420 }}>
          <Textarea
            label="Reply"
            placeholder="Type a few lines. It grows to six, then scrolls."
            autoGrow
            rows={1}
            maxRows={6}
          />
        </div>
      </Row>
      <div
        style={{
          display: 'grid',
          // auto-fit so the pair stacks instead of squeezing on a narrow card
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: tokens.spacing[5],
          width: '100%',
        }}
      >
        <Textarea label="Description" placeholder="Add a description" rows={4} />
        <Textarea label="Validation" defaultValue="TOO SHORT" error="Brief must be at least 80 characters" rows={4} />
      </div>
    </div>
  )
}

function AlertDemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[3], width: '100%', maxWidth: 640 }}>
      <Alert variant="default">
        <AlertIcon><InfoIcon size="1em" /></AlertIcon>
        <AlertContent>
          <AlertTitle>All good</AlertTitle>
          <AlertDescription>Every service is running normally.</AlertDescription>
        </AlertContent>
      </Alert>
      <Alert variant="accent">
        <AlertIcon><Activity size="1em" /></AlertIcon>
        <AlertContent>
          <AlertTitle>New activity</AlertTitle>
          <AlertDescription>3 new events in the last hour.</AlertDescription>
        </AlertContent>
      </Alert>
      <Alert variant="warning">
        <AlertIcon><TriangleAlert size="1em" /></AlertIcon>
        <AlertContent>
          <AlertTitle>Caution</AlertTitle>
          <AlertDescription>Storage is at 88% of your limit.</AlertDescription>
        </AlertContent>
      </Alert>
      <Alert variant="fault">
        <AlertIcon><TriangleAlert size="1em" /></AlertIcon>
        <AlertContent>
          <AlertTitle>Connection lost</AlertTitle>
          <AlertDescription>Reconnecting. ETA 8 seconds.</AlertDescription>
        </AlertContent>
      </Alert>
    </div>
  )
}

function EmptyStateDemo() {
  return (
    <EmptyState>
      <EmptyStateIcon><MailOpen size="1em" /></EmptyStateIcon>
      <EmptyStateTitle>No activity</EmptyStateTitle>
      <EmptyStateDescription>
        Nothing has happened in the last 30 days. New events arrive
        approximately 14 minutes.
      </EmptyStateDescription>
      <EmptyStateAction>
        <Button variant="outline" size="sm">Refresh</Button>
        <Button size="sm">Open log</Button>
      </EmptyStateAction>
    </EmptyState>
  )
}

function RadarChartDemo() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: tokens.spacing[5], width: '100%' }}>
      <RadarChart label="/// Services" title="Service health" />
      <RadarChart
        label="/// Performance"
        title="System Performance"
        description="Current performance by area"
        data={[
          { axis: 'CPU', score: 94 },
          { axis: 'MEMORY', score: 81 },
          { axis: 'STORAGE', score: 76 },
          { axis: 'NETWORK', score: 88 },
          { axis: 'SECURITY', score: 65 },
          { axis: 'API', score: 90 },
        ]}
        series={[{ key: 'score', label: 'Score', color: tokens.color.accent[300] }]}
      />
    </div>
  )
}

function SegmentedControlDemo() {
  const [chartType, setChartType] = useState('line')
  const [period, setPeriod] = useState('1w')
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <Row label="Sizes">
        <SizeRamp
          render={(s) => (
            <SegmentedControl
              size={s}
              // Distinct per instance: the sliding indicator is a shared
              // layoutId, and three ramp instances would fight over one.
              layoutGroupId={`andromeda-segmented-size-${s}`}
              value={chartType}
              onChange={setChartType}
              options={[
                { value: 'line', icon: ChartLine, ariaLabel: 'Line chart' },
                { value: 'bars', icon: ChartBar,  ariaLabel: 'Bar chart' },
              ]}
            />
          )}
        />
      </Row>
      <Row label="Control group">
        {/* Stacked: a four-segment lg strip runs past 250px, so three of them
            will not sit three-across in this cell. */}
        <SizeRamp
          direction="column"
          render={(s) => (
            <SegmentedControl
              size={s}
              layoutGroupId={`andromeda-segmented-labels-${s}`}
              value={period}
              onChange={setPeriod}
              options={[
                { value: '1d',  label: '1D' },
                { value: '1w',  label: '1W' },
                { value: '1m',  label: '1M' },
                { value: 'all', label: 'ALL' },
              ]}
            />
          )}
        />
      </Row>
    </div>
  )
}

function PanelHeaderDemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[5], width: '100%', maxWidth: 640 }}>
      <Row label="Title only">
        <div style={{ width: '100%', position: 'relative', background: `var(--at-surface-raised, ${tokens.color.surface.raised})` }}>
          <CornerMarkers />
          <PanelHeader title="Capacity" />
        </div>
      </Row>
      <Row label="Title + actions (PanelMenu)">
        <div style={{ width: '100%', position: 'relative', background: `var(--at-surface-raised, ${tokens.color.surface.raised})` }}>
          <CornerMarkers />
          <PanelHeader
            title="Requests"
            actions={
              <PanelMenu
                ariaLabel="Requests options"
                items={[
                  { label: 'Refresh', icon: RotateCw, onSelect: () => {} },
                  { label: 'Export',  icon: ShareIcon,         onSelect: () => {} },
                  { type: 'separator' },
                  { label: 'Hide',    icon: EyeOff,       onSelect: () => {} },
                ]}
              />
            }
          />
        </div>
      </Row>
      <Row label="Sizes">
        {/* Stacked, and each rung gets its own fixed-width panel: a block
            header has no intrinsic width, so a max-content ramp column would
            otherwise shrink every panel to its own title. The actions control
            matches the header rung by name, which is the pairing the
            component's JSDoc prescribes. */}
        <SizeRamp
          direction="column"
          render={(s) => (
            <div style={{ width: 320, maxWidth: '100%', position: 'relative', background: `var(--at-surface-raised, ${tokens.color.surface.raised})` }}>
              <CornerMarkers />
              <PanelHeader
                size={s}
                title={{ sm: 'Capacity', md: 'Requests', lg: 'Fleet Overview' }[s]}
                actions={<IconButton size={s} variant="ghost" aria-label={`Refresh (${s})`} icon={RotateCw} />}
              />
            </div>
          )}
        />
      </Row>
    </div>
  )
}

function PanelMenuDemo() {
  return (
    <div style={{ display: 'flex', gap: tokens.spacing[6], alignItems: 'flex-start', flexWrap: 'wrap', minHeight: 280 }}>
      <div style={{ width: 200 }}>
        <Row label="Default · panel actions">
          <PanelMenu
            align="left"
            defaultOpen
            items={[
              { label: 'Refresh',   icon: RotateCw, onSelect: () => {} },
              { label: 'Configure', icon: SlidersVertical,        onSelect: () => {} },
              { label: 'Export',    icon: ShareIcon,         onSelect: () => {} },
              { type: 'separator' },
              { label: 'Hide',      icon: EyeOff,       onSelect: () => {} },
            ]}
          />
        </Row>
      </div>
      <div style={{ width: 200 }}>
        <Row label="With submenu">
          <PanelMenu
            align="left"
            defaultOpen
            items={[
              { label: 'Edit', icon: Pen, onSelect: () => {} },
              { label: 'Copy', icon: CopyIcon,   onSelect: () => {} },
              {
                label: 'Move to',
                icon: Database,
                submenu: [
                  { label: 'Starred', icon: Star,     onSelect: () => {} },
                  { label: 'Archive', icon: Database, onSelect: () => {} },
                  { label: 'Snoozed', icon: ClockIcon,    onSelect: () => {} },
                ],
              },
              { type: 'separator' },
              { label: 'Delete', icon: Trash, destructive: true, onSelect: () => {} },
            ]}
          />
        </Row>
      </div>
      <div style={{ width: 200 }}>
        <Row label="Trigger size">
          <SizeRamp
            render={(s) => (
              <PanelMenu
                size={s}
                align="left"
                ariaLabel={`Panel options (${s})`}
                items={[
                  { label: 'Refresh', icon: RotateCw, onSelect: () => {} },
                  { label: 'Export',  icon: ShareIcon,         onSelect: () => {} },
                ]}
              />
            )}
          />
        </Row>
      </div>
    </div>
  )
}

function DateRangePickerDemo() {
  const [range, setRange] = useState({
    start: new Date(2026, 6, 20),
    end:   new Date(2026, 7, 20),
  })
  const [presetLabel, setPresetLabel] = useState<string | null>('Last month')
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[5] }}>
      <Row label="Range">
        <DateRangePicker
          value={range}
          presetLabel={presetLabel}
          onChange={(next) => {
            setRange(next)
            setPresetLabel(null)
          }}
        />
      </Row>
      <Row label="No preset">
        <DateRangePicker
          value={{ start: new Date(2026, 7, 1), end: new Date(2026, 7, 14) }}
          onChange={() => {}}
        />
      </Row>
    </div>
  )
}

// Andromeda law: dividers sit inset 12px from panel edges (rules.md "Section
// dividers"). DrawerBody already pads content by var(--andromeda-3) = 12px,
// so a full-width hairline here lands exactly on that inset with no extra
// positioning needed.
const CHECKLIST_STYLE = {
  groupLabel: {
    fontFamily: 'var(--andromeda-font-mono)',
    fontSize: 'var(--andromeda-text-sm)',
    textTransform: 'uppercase' as const,
    letterSpacing: 'var(--andromeda-tracking-wider)',
    color: 'var(--andromeda-text-muted)',
  },
  lead: {
    margin: 0,
    fontFamily: 'var(--andromeda-font-sans)',
    fontSize: 'var(--andromeda-text-md)',
    color: 'var(--andromeda-text-secondary)',
  },
  // Native markers, not mark spans. A nested <ul> starts flush with its
  // parent li's text by default, so the sub list's indent continues from
  // the parent bullet's text with no extra math needed.
  list: {
    listStyle: 'disc' as const,
    listStylePosition: 'outside' as const,
    paddingLeft: '1.1em',
    margin: 0,
  },
  subList: {
    listStyle: 'circle' as const,
    listStylePosition: 'outside' as const,
    paddingLeft: '1.1em',
    margin: 0,
  },
  // ::marker inherits color from the li itself; the text span below sets its
  // own color, so only the marker takes this dimmer tone.
  // Rhythm between items is a margin, not a flex gap: `display:flex` on a
  // <ul> suppresses the native ::marker, which is the bullet itself. The
  // li color only tints the marker — the text span keeps its own.
  li:    { color: 'var(--andromeda-text-faint)',   marginBottom: 'var(--andromeda-2)' },
  liLast:{ color: 'var(--andromeda-text-faint)',   marginBottom: 0 },
  subLi: { color: 'var(--andromeda-border-bright)', marginBottom: 'var(--andromeda-1)' },
  bulletText: {
    fontFamily: 'var(--andromeda-font-sans)',
    fontSize: 'var(--andromeda-text-md)',
    color: 'var(--andromeda-text-secondary)',
  },
  subBulletText: {
    fontFamily: 'var(--andromeda-font-sans)',
    fontSize: 'var(--andromeda-text-sm)',
    color: 'var(--andromeda-text-muted)',
  },
  divider: { height: 1, background: 'var(--andromeda-border-subtle)' },
}

function DrawerDemo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Row label="Trigger">
        <Button onClick={() => setOpen(true)}>Open drawer</Button>
      </Row>
      <Drawer open={open} onOpenChange={setOpen} side="right" size={420}>
        <DrawerHeader>
          <DrawerTitle>Workspace settings</DrawerTitle>
          <DrawerDescription>Configure how this workspace behaves</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[5] }}>
            <Input label="Display name" placeholder="Enter a display name" />
            <Toggle label="Auto-save" defaultChecked />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--andromeda-3)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--andromeda-2)' }}>
                <span style={CHECKLIST_STYLE.groupLabel}>CHECKLIST</span>
                <p style={CHECKLIST_STYLE.lead}>Confirm each item before saving.</p>
                <ul style={CHECKLIST_STYLE.list}>
                  <li style={CHECKLIST_STYLE.li}>
                    <span style={CHECKLIST_STYLE.bulletText}>Display name is available</span>
                  </li>
                  <li style={CHECKLIST_STYLE.li}>
                    <span style={CHECKLIST_STYLE.bulletText}>Auto-save is connected</span>
                    <ul style={CHECKLIST_STYLE.subList}>
                      <li style={CHECKLIST_STYLE.subLi}>
                        <span style={CHECKLIST_STYLE.subBulletText}>Backups run nightly</span>
                      </li>
                      <li style={CHECKLIST_STYLE.subLi}>
                        <span style={CHECKLIST_STYLE.subBulletText}>Sync is up to date</span>
                      </li>
                    </ul>
                  </li>
                  <li style={CHECKLIST_STYLE.liLast}>
                    <span style={CHECKLIST_STYLE.bulletText}>Usage is within your plan</span>
                  </li>
                </ul>
              </div>
              <div aria-hidden style={CHECKLIST_STYLE.divider} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--andromeda-2)' }}>
                <span style={CHECKLIST_STYLE.groupLabel}>LIMITS</span>
                <ul style={CHECKLIST_STYLE.list}>
                  <li style={CHECKLIST_STYLE.li}>
                    <span style={CHECKLIST_STYLE.bulletText}>50 GB of storage</span>
                  </li>
                  <li style={CHECKLIST_STYLE.li}>
                    <span style={CHECKLIST_STYLE.bulletText}>10 seats included</span>
                  </li>
                  <li style={CHECKLIST_STYLE.liLast}>
                    <span style={CHECKLIST_STYLE.bulletText}>20% of storage kept free</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </DrawerBody>
        <DrawerFooter>
          <Button size="sm" onClick={() => setOpen(false)}>Save</Button>
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
        </DrawerFooter>
      </Drawer>
    </>
  )
}

const USER_MENU_ITEMS = [
  { id: 'profile',     label: 'Profile',             icon: CircleUser },
  { id: 'preferences', label: 'Preferences',         icon: Gear },
  { id: 'shortcuts',   label: 'Keyboard Shortcuts',  icon: KeyboardIcon },
  { id: 'sep1',        type: 'separator' as const },
  { id: 'signout',     label: 'Sign Out',            icon: LogOut },
]

const USER_AVATAR_SRC = SAMPLE_AVATARS.butterflyVisor.dark
const USER_AVATAR_LIGHT_SRC = SAMPLE_AVATARS.butterflyVisor.light

const USER_CARD_SRC = SAMPLE_AVATARS.butterflyVisor.dark
const USER_CARD_LIGHT_SRC = SAMPLE_AVATARS.butterflyVisor.light

function UserMenuDemo() {
  return (
    <div style={{ display: 'flex', gap: tokens.spacing[8], alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', width: '100%' }}>
      <Row label="Open down">
        <UserMenu
          name="OPS-01"
          src={USER_AVATAR_SRC}
          lightSrc={USER_AVATAR_LIGHT_SRC}
          status="online"
          items={USER_MENU_ITEMS}
          placement="bottom"
          align="end"
        />
      </Row>
      <Row label="Open up">
        <UserMenu
          name="OPS-01"
          src={USER_AVATAR_SRC}
          lightSrc={USER_AVATAR_LIGHT_SRC}
          status="online"
          items={USER_MENU_ITEMS}
          placement="top"
          align="end"
        />
      </Row>
      <Row label="Sizes">
        <SizeRamp
          render={(s) => (
            <UserMenu
              name="OPS-01"
              src={USER_AVATAR_SRC}
              lightSrc={USER_AVATAR_LIGHT_SRC}
              status="online"
              size={s}
              items={USER_MENU_ITEMS}
              ariaLabel={`User menu (${s})`}
            />
          )}
        />
      </Row>
    </div>
  )
}

function UserCardDemo() {
  return (
    <div style={{ display: 'flex', gap: tokens.spacing[8], alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', width: '100%' }}>
      <div style={{ width: 224 }}>
        <Row label="Open up">
          <div style={{ width: '100%', background: `var(--at-surface-raised, ${tokens.color.surface.raised})` }}>
            <UserCard
              name="Reza Quinn"
              role="Product Designer"
              src={USER_CARD_SRC}
              lightSrc={USER_CARD_LIGHT_SRC}
              status="online"
              items={USER_MENU_ITEMS}
              placement="top"
              align="stretch"
            />
          </div>
        </Row>
      </div>
      <div style={{ width: 224 }}>
        <Row label="Open down">
          <div style={{ width: '100%', background: `var(--at-surface-raised, ${tokens.color.surface.raised})` }}>
            <UserCard
              name="Reza Quinn"
              role="Product Designer"
              src={USER_CARD_SRC}
              lightSrc={USER_CARD_LIGHT_SRC}
              status="online"
              items={USER_MENU_ITEMS}
              placement="bottom"
              align="stretch"
            />
          </div>
        </Row>
      </div>
      <div style={{ width: 224 }}>
        <Row label="Sizes">
          {/* Stacked: three 200px cards will not sit three-across in this cell. */}
          <SizeRamp
            direction="column"
            render={(s) => (
              <div style={{ width: 200, background: `var(--at-surface-raised, ${tokens.color.surface.raised})` }}>
                <UserCard
                  name="Reza Quinn"
                  role="Product Designer"
                  src={USER_CARD_SRC}
                  lightSrc={USER_CARD_LIGHT_SRC}
                  status="online"
                  size={s}
                  items={USER_MENU_ITEMS}
                  placement="top"
                  align="stretch"
                  ariaLabel={`User card (${s})`}
                />
              </div>
            )}
          />
        </Row>
      </div>
    </div>
  )
}

function StrengthMeterDemo() {
  // Real strings, and the component judges them itself. A demo that handed the
  // meter a level could show a reading the component would never give, which is
  // the one thing this page exists to prevent.
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[5], width: '100%', maxWidth: 420 }}>
      <Row label="Too short">
        <StrengthMeter value="sunflower" />
      </Row>
      <Row label="Long enough, one family">
        <StrengthMeter value="sunflowerpath" />
      </Row>
      <Row label="Length alone">
        <StrengthMeter value="correct horse battery" />
      </Row>
    </div>
  )
}

// ─── Public switcher ─────────────────────────────────────────────────────────

function SidebarDemo() {
  const items = [
    { icon: Compass, label: 'Overview', active: true },
    { icon: Activity, label: 'Activity' },
    { icon: ChartLine, label: 'Reports' },
    { icon: Bell, label: 'Alerts' },
    { icon: Users, label: 'Members' },
  ]
  const footerItems = [
    { icon: BookOpen, label: 'Docs' },
    { icon: Gear, label: 'Settings' },
  ]
  // The rail has no height of its own: it fills a console's left edge, so the
  // poster gives it one to stand in. Both forms side by side, because the
  // folding between them is the component.
  return (
    <div style={{ display: 'flex', gap: tokens.spacing[5], alignItems: 'flex-start', height: 420 }}>
      <Sidebar title="Console" items={items} footerItems={footerItems} collapsible={false} />
      <Sidebar title="Console" items={items} footerItems={footerItems} collapsible={false} defaultCollapsed />
    </div>
  )
}

const DEMOS: Record<string, () => React.ReactElement> = {
  accordion: AccordionDemo,
  alert: AlertDemo,
  artifact: ArtifactDemo,
  avatar: AvatarDemo,
  badge: BadgeDemo,
  'bento-grid': BentoGridDemo,
  button: ButtonDemo,
  card: CardDemo,
  checkbox: CheckboxDemo,
  suggestion: SuggestionDemo,
  tabs: TabsDemo,
  'choice-card': ChoiceCardDemo,
  collapsible: CollapsibleDemo,
  combobox: ComboboxDemo,
  'corner-markers': CornerMarkersDemo,
  'date-range-picker': DateRangePickerDemo,
  drawer: DrawerDemo,
  'empty-state': EmptyStateDemo,
  footer: FooterDemo,
  'chart-funnel': FunnelChartDemo,
  gauge: GaugeDemo,
  'heat-grid': HeatGridDemo,
  'icon-button': IconButtonDemo,
  input: InputDemo,
  item: ItemDemo,
  waveform: WaveformDemo,
  'logo-cloud': LogoCloudDemo,
  marquee: MarqueeDemo,
  'media-card': MediaCardDemo,
  message: MessageDemo,
  'table-data': DataTableDemo,
  'music-player': MusicPlayerDemo,
  'nav-item': NavItemDemo,
  navbar: NavbarDemo,
  'panel-header': PanelHeaderDemo,
  'panel-menu': PanelMenuDemo,
  'payment-card': PaymentCardDemo,
  planet: PlanetDemo,
  popover: PopoverDemo,
  orb: OrbDemo,
  nodes: NodesDemo,
  burst: BurstDemo,
  cube: CubeDemo,
  'search-field': SearchFieldDemo,
  'section-heading': SectionHeadingDemo,
  'pricing-card': PricingCardDemo,
  'strength-meter': StrengthMeterDemo,
  sidebar: SidebarDemo,
  skeleton: SkeletonDemo,
  'segmented-control': SegmentedControlDemo,
  select: SelectDemo,
  'progress-bar': ProgressBarDemo,
  'prompt-input': PromptInputDemo,
  'chart-metric': MetricChartDemo,
  'chart-radar': RadarChartDemo,
  radio: RadioDemo,
  slider: SliderDemo,
  spinner: SpinnerDemo,
  stepper: StepperDemo,
  'stat-tile': StatTileDemo,
  tag: TagDemo,
  'chart-trend': TrendChartDemo,
  textarea: TextareaDemo,
  toggle: ToggleDemo,
  tool: ToolDemo,
  'table-basic': TableDemo,
  tooltip: TooltipDemo,
  'user-card': UserCardDemo,
  'user-menu': UserMenuDemo,
}

export function AndromedaDemo({ slug }: { slug: string }) {
  const Demo = DEMOS[slug]
  if (!Demo) {
    return (
      <div
        style={{
          fontFamily: tokens.typography.fontMono,
          fontSize: tokens.typography.size.sm,
          color: `var(--at-text-muted, ${tokens.color.text.muted})`,
          textTransform: 'uppercase',
          letterSpacing: tokens.typography.tracking.wider,
        }}
      >
        /// No demo wired for "{slug}"
      </div>
    )
  }
  return <Demo />
}
