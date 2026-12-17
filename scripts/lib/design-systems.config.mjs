/**
 * Design-system declarations, the source of truth for both the registry
 * generator and the website. Kept in `.mjs` so the build script and Next.js can
 * both import it without parsing TS or duplicating the data.
 *
 * Template registry items keep shadcn's `registry:block` type in the JSON because
 * shadcn's CLI only recognises a fixed set of `type` values; everything
 * user-facing says "template".
 */

/**
 * First line of the placeholder inject-premium writes for a free-lane
 * design-system component that was EXPECTED but NOT injected. It exists only so
 * static imports resolve without crashing the build; the generators treat any
 * file starting with this sentinel as absent, so a placeholder is never
 * registered or installed. Writer and readers MUST agree, hence one source.
 */
export const FREE_DS_PLACEHOLDER_SENTINEL = '// @aicanvas-inject-degraded-placeholder'

/**
 * @typedef {Object} DesignSystemTemplate
 * @property {string} slug         Registry slug, e.g. 'andromeda-mission-control'
 * @property {string} name         Human label for the template widget
 * @property {string} [category]   What the template IS, in buyer words:
 *                                 Dashboard, CRM, Scheduling, Media, Authentication,
 *                                 Marketing (ruled 2026-10-06).
 *                                 Closed vocabulary; adding one is a product call.
 * @property {string} entryPath    Entry file relative to the system's `rootDir`. The
 *                                 generator walks transitive imports from here and
 *                                 ships every file inside `rootDir` it reaches.
 */

/**
 * @typedef {Object} DesignSystem
 * @property {'andromeda'|'andromeda-pro'} slug
 * @property {string} name
 * @property {string} rootDir         Path from repo root. Layout is preserved verbatim
 *                                    so internal relative imports continue to resolve.
 * @property {string[]} tokenEntries  Foundation files (tokens, utils, system icons).
 *                                    Shipped as the `<slug>-tokens` registry item;
 *                                    every other item depends on it.
 * @property {string[]} systemEntries Component files. Shipped as the `<slug>` system
 *                                    item, which depends on `<slug>-tokens` so the
 *                                    foundation isn't duplicated. Walked transitively.
 * @property {string[]} [optionalSystemEntries] Component files flagged OPTIONAL:
 *                                    v2 components injected at build time by
 *                                    scripts/inject-premium.mjs (vault manifest key
 *                                    `freeSystemComponents`). When present they are
 *                                    emitted exactly like systemEntries; when absent
 *                                    (degraded build / older premium pin) the
 *                                    generator skips them with a warning instead of
 *                                    failing.
 * @property {boolean} [paidToInstall] Every item this system emits (components,
 *                                    tokens, aggregates, templates) requires a
 *                                    premium entitlement to INSTALL. Browsing
 *                                    the pages stays free. Andromeda Legacy is
 *                                    MIT and omits this; Andromeda Pro sets it.
 * @property {boolean} [pinDependencies] Emit each npm dependency with the range
 *                                    this app itself installs (from package.json),
 *                                    plus the matching `@types/*` package as a
 *                                    devDependency, so a buyer's fresh project
 *                                    gets the majors the system was built against
 *                                    and typechecks under strict TypeScript.
 * @property {boolean} [skipIfMissing] Skip the whole system when its root is not
 *                                    on disk (an injected-only system on a build
 *                                    with no vault access), instead of failing.
 * @property {{ module: string, export: string }} [themeSets] A module (path from
 *                                    rootDir) exporting a function that returns
 *                                    `{ light, dark }` custom-property sets. The
 *                                    tokens item then ships them as CSS: light on
 *                                    `:root`, dark on `.dark`, so installs follow
 *                                    the app's own light/dark class.
 * @property {Record<string, string>} [componentExamples] A ready-made example per
 *                                    component entry (both paths from rootDir). The
 *                                    component's own item ships the example and the
 *                                    files it imports, so a fresh install opens on
 *                                    the same first view as the component page. An
 *                                    example absent from the tree is skipped with a
 *                                    warning and the component ships alone.
 * @property {DesignSystemTemplate[]} templates
 */

// NOTE: this module is imported by CLIENT components, so it must stay free of
// `node:` imports. Anything needing the filesystem (e.g. "is this system's tree
// actually on disk") belongs in app/lib/available-design-systems.ts instead.

/** @type {DesignSystem[]} */
export const DESIGN_SYSTEMS = [
  {
    slug: 'andromeda',
    name: 'Andromeda Legacy',
    rootDir: 'design-systems/andromeda',
    tokenEntries: [
      'tokens.ts',
      'components/lib/utils.ts',
      'AndromedaIcon.tsx',
    ],
    systemEntries: [
      'components/Alert.tsx',
      'components/Avatar.tsx',
      'components/Badge.tsx',
      'components/Button.tsx',
      'components/Card.tsx',
      'components/Checkbox.tsx',
      'components/CornerMarkers.tsx',
      'components/DateRangePicker.tsx',
      'components/Drawer.tsx',
      'components/EmptyState.tsx',
      'components/HeatGrid.tsx',
      'components/IconButton.tsx',
      'components/Input.tsx',
      'components/NavItem.tsx',
      'components/PanelHeader.tsx',
      'components/PanelMenu.tsx',
      'components/Planet.tsx',
      'components/ProgressBar.tsx',
      'components/RadarChart.tsx',
      'components/Radio.tsx',
      'components/SearchField.tsx',
      'components/SegmentedControl.tsx',
      'components/Slider.tsx',
      'components/Spinner.tsx',
      'components/StatTile.tsx',
      'components/Table.tsx',
      'components/Tag.tsx',
      'components/Textarea.tsx',
      'components/Toggle.tsx',
      'components/Tooltip.tsx',
      'components/TrendChart.tsx',
      'components/UserCard.tsx',
      'components/UserMenu.tsx',
      'components/MetricChart.tsx',
      'components/Gauge.tsx',
      'components/Waveform.tsx',
      'components/MediaCard.tsx',
      'components/DataTable.tsx',
      'components/MusicPlayer.tsx',
    ],
    // The design-system Button ships as andromeda-button-system, the slug that
    // Saved rows and install commands already hold; the retired andromeda-button
    // install URL redirects to it (next.config.ts).
    slugOverrides: {
      'components/Button.tsx': 'andromeda-button-system',
    },
    // Without this, installs get unpinned packages and no @types/three for Planet.
    pinDependencies: true,
    // The app provides --font-jetbrains-mono via next/font, but installed projects
    // don't, so the shipped tokens item self-loads it. The import goes into the
    // SHIPPED file only, so the on-disk source stays clean and the app has no
    // double-load.
    fontPackages: ['@fontsource-variable/jetbrains-mono'],
    fontInjectInto: 'tokens.ts',
    templates: [
      { slug: 'andromeda-mission-control',   name: 'Mission Control',   category: 'Dashboard',     entryPath: 'examples/mission-control/index.tsx' },
      { slug: 'andromeda-service-order',     name: 'Service Order',     category: 'CRM',    entryPath: 'examples/service-order/index.tsx' },
      // exchange-terminal is hidden from the registry, sidebar and showcase.
      // Restore by uncommenting the entry below plus the matching entries in
      // app/lib/component-registry.tsx and app/_components/IdeationSidebar.tsx.
      // { slug: 'andromeda-exchange-terminal', name: 'Exchange Terminal', category: 'Dashboard', entryPath: 'examples/exchange-terminal/index.tsx' },
      { slug: 'andromeda-resource-planning', name: 'Resource Planning', category: 'Scheduling', entryPath: 'examples/resource-planning/index.tsx' },
      { slug: 'andromeda-signal-room',       name: 'Signal Room',       category: 'Media',      entryPath: 'examples/signal-room/index.tsx' },
    ],
  },
  {
    slug: 'andromeda-pro',
    name: 'Andromeda Pro',
    // Free to explore, paid to install. Without this every
    // andromeda-pro-* item classifies as a free design-system component and the
    // whole premium library installs for nothing.
    paidToInstall: true,
    // Andromeda Pro has NO committed source: its whole tree is injected from
    // the vault (design-systems/andromeda-pro/) by scripts/inject-premium.mjs
    // (manifest key `systems`). On a build without that injection the tree is
    // absent and the generator skips the system entirely rather than emitting
    // half of it.
    rootDir: 'design-systems/andromeda-pro',
    skipIfMissing: true,
    themeSets: { module: 'components/lib/theme-vars.ts', export: 'andromedaThemeSets' },
    tokenEntries: [
      'tokens.ts',
      'components/lib/utils.ts',
      'AndromedaIcon.tsx',
    ],
    systemEntries: [
      'components/Accordion.tsx',
      'components/Alert.tsx',
      'components/Artifact.tsx',
      'components/Avatar.tsx',
      'components/Badge.tsx',
      'components/BentoGrid.tsx',
      'components/Burst.tsx',
      'components/Button.tsx',
      'components/Card.tsx',
      'components/Checkbox.tsx',
      'components/ChoiceCard.tsx',
      'components/Collapsible.tsx',
      'components/Combobox.tsx',
      'components/CornerMarkers.tsx',
      'components/Cube.tsx',
      'components/DataTable.tsx',
      'components/DateRangePicker.tsx',
      'components/Drawer.tsx',
      'components/EmptyState.tsx',
      'components/Footer.tsx',
      'components/FunnelChart.tsx',
      'components/Gauge.tsx',
      'components/HeatGrid.tsx',
      'components/IconButton.tsx',
      'components/Input.tsx',
      'components/Item.tsx',
      'components/LogoCloud.tsx',
      'components/Marquee.tsx',
      'components/MediaCard.tsx',
      'components/Message.tsx',
      'components/MetricChart.tsx',
      'components/MusicPlayer.tsx',
      'components/NavItem.tsx',
      'components/Navbar.tsx',
      'components/Nodes.tsx',
      'components/Orb.tsx',
      'components/PanelHeader.tsx',
      'components/PanelMenu.tsx',
      'components/PaymentCard.tsx',
      'components/Planet.tsx',
      'components/Popover.tsx',
      'components/ProgressBar.tsx',
      'components/PricingCard.tsx',
      'components/PromptInput.tsx',
      'components/RadarChart.tsx',
      'components/Radio.tsx',
      'components/SearchField.tsx',
      'components/SectionHeading.tsx',
      'components/SegmentedControl.tsx',
      'components/Select.tsx',
      'components/Sidebar.tsx',
      'components/Skeleton.tsx',
      'components/Slider.tsx',
      'components/Spinner.tsx',
      'components/StatTile.tsx',
      'components/Stepper.tsx',
      'components/StrengthMeter.tsx',
      'components/Suggestion.tsx',
      'components/Table.tsx',
      'components/Tabs.tsx',
      'components/Tag.tsx',
      'components/Textarea.tsx',
      'components/Toggle.tsx',
      'components/Tool.tsx',
      'components/Tooltip.tsx',
      'components/TopBar.tsx',
      'components/TrendChart.tsx',
      'components/UserCard.tsx',
      'components/UserMenu.tsx',
      'components/Waveform.tsx',
    ],
    // Pro owns its own `andromeda-pro-` slug namespace, so nothing here can
    // collide with a published Andromeda Legacy slug and Button needs no
    // override the way Legacy's does.
    pinDependencies: true,
    // Manrope is Pro's default face (tokens.ts fontSans), JetBrains Mono its
    // mono face. The app loads both through next/font; an installed project
    // loads neither, so the shipped tokens file self-loads both.
    fontPackages: ['@fontsource-variable/jetbrains-mono', '@fontsource-variable/manrope'],
    fontInjectInto: 'tokens.ts',
    // The picture components install with an example that carries the sample
    // pictures their pages show, never a default photo baked into the component.
    componentExamples: {
      'components/Avatar.tsx': 'examples/_usage/AvatarExample.tsx',
      'components/MediaCard.tsx': 'examples/_usage/MediaCardExample.tsx',
      'components/UserCard.tsx': 'examples/_usage/UserCardExample.tsx',
      'components/UserMenu.tsx': 'examples/_usage/UserMenuExample.tsx',
    },
    templates: [
      // Order here IS the order the overview bento shows. The first one also
      // takes the lead slot, which spans both columns.
      { slug: 'andromeda-pro-city-operations',   name: 'City Operations',   category: 'Dashboard',      entryPath: 'examples/city-operations/index.tsx' },
      { slug: 'andromeda-pro-ai-chat',           name: 'AI Chat',           category: 'CRM',    entryPath: 'examples/ai-chat/index.tsx' },
      { slug: 'andromeda-pro-sign-in',           name: 'Sign In',           category: 'Authentication', entryPath: 'examples/sign-in/index.tsx' },
      { slug: 'andromeda-pro-signal-room',       name: 'Signal Room',       category: 'Media',      entryPath: 'examples/signal-room/index.tsx' },
      { slug: 'andromeda-pro-mission-control',   name: 'Mission Control',   category: 'Dashboard',     entryPath: 'examples/mission-control/index.tsx' },
      { slug: 'andromeda-pro-service-order',     name: 'Service Order',     category: 'CRM',    entryPath: 'examples/service-order/index.tsx' },
      { slug: 'andromeda-pro-resource-planning', name: 'Resource Planning', category: 'Scheduling', entryPath: 'examples/resource-planning/index.tsx' },
      { slug: 'andromeda-pro-sign-up',           name: 'Sign Up',           category: 'Authentication', entryPath: 'examples/sign-up/index.tsx' },
      { slug: 'andromeda-pro-fintech-landing',   name: 'Fintech Landing',   category: 'Marketing',   entryPath: 'examples/fintech-landing/index.tsx' },
    ],
  },
]
