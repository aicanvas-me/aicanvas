@AGENTS.md

# AI Canvas — Global Rules

## What this project is
AI Canvas (aicanvas.me) is an open component marketplace where every component ships with:
- Its full source code
- A CLI and agent install

Older components also carry one AI remix prompt (platform-agnostic). New components and blocks ship without one (ruled 2026-12-11).

## How work is organized

Three tiers; every task routes to exactly one:

| Tier | Folder | Design rules | Details |
|---|---|---|---|
| Standalone components | `components-workspace/<slug>/` | Creative freedom (except container chrome) | `components-workspace/CLAUDE.md` |
| Design systems | `design-systems/<system>/` | Strict, each system's own `tokens.ts` | `design-systems/CLAUDE.md` |
| Site chrome | `app/`, `app/components/` | sand/accent/Manrope | `supervisor/skills/site-design-tokens.md` |

The component pipeline (create + modify, gates, registry rules) lives in `supervisor/CLAUDE.md`. Every built or modified component gets an independent review pass against the checklist in `reviewer/CLAUDE.md` before the user sees it. Integration steps live in `integration/CLAUDE.md`. Known recurring mistakes: `supervisor/mistakes.md`. The component inventory is `app/lib/component-registry.tsx` — the registry IS the status ledger; do not maintain a separate one.

## Secrets & credentials — this is an OPEN-SOURCE repo

This repository is public. A leaked secret is exposed the moment it is committed. Treat every key as radioactive:

- **Never commit a secret.** Real values live only in `.env.local` (already gitignored). Confirm `.env.local` and any `*service_role*` / `*secret*` files are covered by `.gitignore` before touching keys. Never paste a live key into a tracked file, a doc, a commit message, or chat output.
- **`NEXT_PUBLIC_` ships to the browser.** Only the Supabase anon/publishable key may carry that prefix. The `service_role` / `SUPABASE_SECRET_KEY` must NEVER be `NEXT_PUBLIC_` and must only be read in server code.
- **Prefer the Supabase CLI over keys on disk.** `supabase login` stores the token in the OS keychain, not the repo — nothing to accidentally commit. Use a `service_role` key in `.env.local` only as a last resort, never beyond it.
- **Supabase access is read-only by default.** Run writes/migrations only when the user explicitly asks, one at a time, showing the SQL first. It is the production project — no destructive or schema changes without sign-off.
- If a secret is ever found in tracked history, treat it as compromised: rotate it in the provider, don't just delete the line.

## Tech stack
- **Framework**: Next.js 16 App Router (`app/` directory)
- **Language**: TypeScript (strict)
- **Styling**: Tailwind CSS v4 (configured via CSS `@theme inline`, no `tailwind.config.ts`)
- **Animations**: Framer Motion (required for all animated components)
- **Icons**: AI Canvas icons, one file per icon (`import { Check } from '@/app/_icons/icons/check'`, installed as `@/components/icons/check`); Line style, a new name is added to `app/_icons/site-icons.json` first
- **Font**: Manrope (self-hosted from `app/_fonts/` via `next/font/local`, registered as `--font-sans`)
- **3D**: Three.js (optional, only when truly needed)

## Design system (site chrome)

- **Default theme**: dark. The toggle lives at the bottom of the left rail and persists to a `theme` cookie, read server-side in `app/layout.tsx` so the first byte carries the right class and there is no flash. Dark is class-based (`.dark` on `<html>`, Tailwind v4 `@variant dark`). Aesthetic: neutral cool-gray surfaces, editorial typography, a neutral ink accent (no brand hue).
- **Site theme and preview theme are ONE linked theme (ruled 2026-09-29), with one writer.** `ThemeProvider` is the only writer of `<html>` and the cookie. A component, block or Andromeda preview reads the site theme, and its own light/dark toggle calls `ThemeProvider.setTheme`, so flipping the site moves every preview and flipping a preview moves the site (the template pages always worked this way). A dark-only component pins itself dark and its toggle is disabled. A preview still owns a `[data-card-theme]` wrapper, and the `@variant dark` selector at the top of `app/globals.css` keeps that wrapper correct when it disagrees with the site (dark-only on a light site, a preview route with `?theme=`); its comment explains both directions. Never write `<html>` or the cookie from a preview: two writers is the exact bug that got the first site toggle deleted, and `lib/theme/scope.test.ts` guards it.
- **Full token reference** (sand scale, accent roles, hex values, typography table, spacing grid): `supervisor/skills/site-design-tokens.md` — the single source of truth for site-chrome styling.

Semantic quick reference:

| Role | Light | Dark |
|---|---|---|
| Page background | `bg-sand-50` | `dark:bg-sand-950` |
| Card / surface | `bg-sand-100` | `dark:bg-sand-900` |
| Primary text | `text-sand-900` | `dark:text-sand-50` |
| Body text | `text-sand-700` | `dark:text-sand-300` |
| Secondary text | `text-sand-600` | `dark:text-sand-400` |
| Border | `border-sand-200` | `dark:border-sand-800` |
| Border hover | `border-sand-300` | `dark:border-sand-700` |
| Accent text, icon, fill | `text-accent` / `bg-accent` (flips on its own, no `dark:` half) | same |
| Text on an accent fill | `text-accent-foreground` | same |
| Confirmation (copied, sent, saved) | `text-success` | same |

The site accent is neutral (ruled 2026-10-29): `accent` is ink, sand-900 on light and sand-50 on dark, defined once in `app/globals.css` (`--accent`), so a colour change is one line. Site chrome has six roles: `accent` is neutral ink, `premium` is cyan for the Premium tier, `free` is orange for the Free or MIT tier, `new` is purple for new marks, `ai` is cyan for AI Brain marks and matches `premium`, and `success` is green for confirmations; the red family remains for errors. Hue is limited to chips, tier icons, eyebrows and check glyphs, never buttons, fills behind body text or headings, and olive is not a site colour. Tints come from opacity on the role (`bg-accent/10`, `ring-accent/40`); an accent-text hover fades to `hover:text-accent/70`. A surface that is dark in both themes (the component preview stage) takes fixed `sand-50` ink, not `accent`. Selected text is `sand-300` under `sand-900` on light, `sand-700` under `sand-50` on dark. `text-sand-500` is not a text colour in light mode (3.9:1); it survives only on a decorative glyph.

This table is for NEW code. When adding a light half to an element that already had only a dark value, keep that element's existing dark value exactly and change only the light base: dark is the default theme and must not shift. `lib/theme/scope.test.ts` guards the scope contract itself.

- Accent fills carry `text-accent-foreground`, never a fixed sand step (it flips with the fill). Component preview backgrounds are always `bg-sand-950` regardless of theme. Typography weights: 800 hero h1, 700 section headings, 600 UI labels/buttons, 400 body.

## Prompt file contract
Every `prompts.ts` exports a `prompts` object typed `Partial<Record<Platform, string>>`. The `Platform` union is defined in `app/components/ComponentCard.tsx` — verify against that file, not docs. The UI surfaces ONE general prompt per component: the `'Claude Code'` lane (the comprehensive, platform-agnostic one), shown in the Remix side panel and server-rendered for SEO. Legacy `'Lovable'`/`'V0'` lanes remain valid data on older components but are never surfaced and no longer authored. New components and blocks get no `prompts.ts` (ruled 2026-12-11): the registry entry carries `prompts: {}` and the Remix button and panel stay hidden. An existing `prompts.ts` stays, carries the `'Claude Code'` lane only, and is kept accurate when its component changes.

```ts
import type { Platform } from '../../app/components/ComponentCard'
export const prompts: Partial<Record<Platform, string>> = { 'Claude Code': `...` }
```

## Component registry
`app/lib/component-registry.tsx` is the single source of truth. It imports `PreviewComponent: ComponentType` (not JSX elements) and the code/prompts strings for each component. Append-only: never delete or rename existing entries (slugs are a public contract — see `supervisor/CLAUDE.md`).

## Next.js conventions
- `params` in dynamic routes is `Promise<{ slug: string }>` — always `await params`
- `generateStaticParams()` required for all `[slug]` routes
- Server components pass `<PreviewComponent />` JSX as `children` to client components (never store JSX in module-level data)
- `'use client'` required on all interactive components

## Visual verification
The maintainer reviews all visual changes himself — do not run browser tooling or screenshots to self-verify UI work, and never block on a screenshot you cannot take. The one exception is the component-card screenshot pipeline (`npm run screenshot -- <slug>` via `scripts/screenshot.mjs`), which is part of publishing. A screenshot shared by the maintainer IS the bug report: diagnose and fix from it.

"Do not invoke superpowers skills automatically. Only use them when I explicitly ask."
