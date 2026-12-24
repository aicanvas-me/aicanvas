'use client'

// One lazy declaration per component, so a component page downloads only the
// demo it shows. A surface that draws many of them imports the barrel (index.ts).
// It has to be a client module: next/dynamic called from a server module does
// not split client code. And no `loading` option: that puts a Suspense boundary
// around the page, and React then sends the page's content after the page.
import dynamic from 'next/dynamic'
import type { ComponentType, ReactNode } from 'react'
import type { MatrixSpec } from './types'

type WithSpec = { children: (spec: MatrixSpec) => ReactNode }

/** A component that hands its declaration to the function it wraps. */
const provide = (spec: MatrixSpec) =>
  function Spec({ children }: WithSpec) {
    return children(spec)
  }

// Keyed by slug. lazy.test.tsx holds this map and the barrel together.
export const LAZY_SPECS: Record<string, ComponentType<WithSpec> | undefined> = {
  accordion: dynamic<WithSpec>(() => import('./accordion').then((m) => provide(m.accordion))),
  alert: dynamic<WithSpec>(() => import('./alert').then((m) => provide(m.alert))),
  artifact: dynamic<WithSpec>(() => import('./artifact').then((m) => provide(m.artifact))),
  avatar: dynamic<WithSpec>(() => import('./avatar').then((m) => provide(m.avatar))),
  badge: dynamic<WithSpec>(() => import('./badge').then((m) => provide(m.badge))),
  'bento-grid': dynamic<WithSpec>(() => import('./bento-grid').then((m) => provide(m.bentoGrid))),
  burst: dynamic<WithSpec>(() => import('./burst').then((m) => provide(m.burst))),
  button: dynamic<WithSpec>(() => import('./button').then((m) => provide(m.button))),
  card: dynamic<WithSpec>(() => import('./card').then((m) => provide(m.card))),
  'chart-funnel': dynamic<WithSpec>(() => import('./chart-funnel').then((m) => provide(m.funnelChart))),
  'chart-metric': dynamic<WithSpec>(() => import('./chart-metric').then((m) => provide(m.metricChart))),
  'chart-radar': dynamic<WithSpec>(() => import('./chart-radar').then((m) => provide(m.radarChart))),
  'chart-trend': dynamic<WithSpec>(() => import('./chart-trend').then((m) => provide(m.trendChart))),
  checkbox: dynamic<WithSpec>(() => import('./checkbox').then((m) => provide(m.checkbox))),
  'choice-card': dynamic<WithSpec>(() => import('./choice-card').then((m) => provide(m.choiceCard))),
  collapsible: dynamic<WithSpec>(() => import('./collapsible').then((m) => provide(m.collapsible))),
  combobox: dynamic<WithSpec>(() => import('./combobox').then((m) => provide(m.combobox))),
  'corner-markers': dynamic<WithSpec>(() => import('./corner-markers').then((m) => provide(m.cornerMarkers))),
  cube: dynamic<WithSpec>(() => import('./cube').then((m) => provide(m.cube))),
  'date-range-picker': dynamic<WithSpec>(() => import('./date-range-picker').then((m) => provide(m.dateRangePicker))),
  drawer: dynamic<WithSpec>(() => import('./drawer').then((m) => provide(m.drawer))),
  'empty-state': dynamic<WithSpec>(() => import('./empty-state').then((m) => provide(m.emptyState))),
  footer: dynamic<WithSpec>(() => import('./footer').then((m) => provide(m.footer))),
  gauge: dynamic<WithSpec>(() => import('./gauge').then((m) => provide(m.gauge))),
  'heat-grid': dynamic<WithSpec>(() => import('./heat-grid').then((m) => provide(m.heatGrid))),
  'icon-button': dynamic<WithSpec>(() => import('./icon-button').then((m) => provide(m.iconButton))),
  input: dynamic<WithSpec>(() => import('./input').then((m) => provide(m.input))),
  item: dynamic<WithSpec>(() => import('./item').then((m) => provide(m.item))),
  'logo-cloud': dynamic<WithSpec>(() => import('./logo-cloud').then((m) => provide(m.logoCloud))),
  marquee: dynamic<WithSpec>(() => import('./marquee').then((m) => provide(m.marquee))),
  'media-card': dynamic<WithSpec>(() => import('./media-card').then((m) => provide(m.mediaCard))),
  message: dynamic<WithSpec>(() => import('./message').then((m) => provide(m.message))),
  'music-player': dynamic<WithSpec>(() => import('./music-player').then((m) => provide(m.musicPlayer))),
  'nav-item': dynamic<WithSpec>(() => import('./nav-item').then((m) => provide(m.navItem))),
  navbar: dynamic<WithSpec>(() => import('./navbar').then((m) => provide(m.navbar))),
  nodes: dynamic<WithSpec>(() => import('./nodes').then((m) => provide(m.nodes))),
  orb: dynamic<WithSpec>(() => import('./orb').then((m) => provide(m.orb))),
  'panel-header': dynamic<WithSpec>(() => import('./panel-header').then((m) => provide(m.panelHeader))),
  'panel-menu': dynamic<WithSpec>(() => import('./panel-menu').then((m) => provide(m.panelMenu))),
  'payment-card': dynamic<WithSpec>(() => import('./payment-card').then((m) => provide(m.paymentCard))),
  planet: dynamic<WithSpec>(() => import('./planet').then((m) => provide(m.planet))),
  popover: dynamic<WithSpec>(() => import('./popover').then((m) => provide(m.popover))),
  'pricing-card': dynamic<WithSpec>(() => import('./pricing-card').then((m) => provide(m.pricingCard))),
  'progress-bar': dynamic<WithSpec>(() => import('./progress-bar').then((m) => provide(m.progressBar))),
  'prompt-input': dynamic<WithSpec>(() => import('./prompt-input').then((m) => provide(m.promptInput))),
  radio: dynamic<WithSpec>(() => import('./radio').then((m) => provide(m.radio))),
  'search-field': dynamic<WithSpec>(() => import('./search-field').then((m) => provide(m.searchField))),
  'section-heading': dynamic<WithSpec>(() => import('./section-heading').then((m) => provide(m.sectionHeading))),
  'segmented-control': dynamic<WithSpec>(() => import('./segmented-control').then((m) => provide(m.segmentedControl))),
  select: dynamic<WithSpec>(() => import('./select').then((m) => provide(m.select))),
  sidebar: dynamic<WithSpec>(() => import('./sidebar').then((m) => provide(m.sidebar))),
  skeleton: dynamic<WithSpec>(() => import('./skeleton').then((m) => provide(m.skeleton))),
  slider: dynamic<WithSpec>(() => import('./slider').then((m) => provide(m.slider))),
  spinner: dynamic<WithSpec>(() => import('./spinner').then((m) => provide(m.spinner))),
  'stat-tile': dynamic<WithSpec>(() => import('./stat-tile').then((m) => provide(m.statTile))),
  stepper: dynamic<WithSpec>(() => import('./stepper').then((m) => provide(m.stepper))),
  'strength-meter': dynamic<WithSpec>(() => import('./strength-meter').then((m) => provide(m.strengthMeter))),
  suggestion: dynamic<WithSpec>(() => import('./suggestion').then((m) => provide(m.suggestion))),
  'table-basic': dynamic<WithSpec>(() => import('./table-basic').then((m) => provide(m.table_))),
  'table-data': dynamic<WithSpec>(() => import('./table-data').then((m) => provide(m.dataTable))),
  tabs: dynamic<WithSpec>(() => import('./tabs').then((m) => provide(m.tabs))),
  tag: dynamic<WithSpec>(() => import('./tag').then((m) => provide(m.tag))),
  textarea: dynamic<WithSpec>(() => import('./textarea').then((m) => provide(m.textarea))),
  toggle: dynamic<WithSpec>(() => import('./toggle').then((m) => provide(m.toggle))),
  tool: dynamic<WithSpec>(() => import('./tool').then((m) => provide(m.tool))),
  tooltip: dynamic<WithSpec>(() => import('./tooltip').then((m) => provide(m.tooltip))),
  'top-bar': dynamic<WithSpec>(() => import('./top-bar').then((m) => provide(m.topBar))),
  'user-card': dynamic<WithSpec>(() => import('./user-card').then((m) => provide(m.userCard))),
  'user-menu': dynamic<WithSpec>(() => import('./user-menu').then((m) => provide(m.userMenu))),
  waveform: dynamic<WithSpec>(() => import('./waveform').then((m) => provide(m.waveform))),
}
