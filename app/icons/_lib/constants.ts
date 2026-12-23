import { DEFAULT_VIEW_3D, gradientId, type View3D } from './gradients'
import { iconComponentName, iconFileName, styleSuffix, takesStroke, type IconWeight } from './icon-utils'
import type { IconStyle } from './types'

const REGISTRY_BASE = 'https://aicanvas.me'
export const MASKED_INSTALL_TOKEN = 'aic_••••••••'
const installCommand = (item: string, token?: string | null) =>
  `npx shadcn@latest add ${token ? `"${REGISTRY_BASE}/r/${item}.json?token=${token}"` : `@aicanvas/${item}`}`
export const allIconsInstall = (style: IconStyle, token?: string | null) =>
  installCommand(`icons${styleSuffix(style)}`, token)
export const ALL_ICONS_INSTALL = allIconsInstall('line')
// Reuse the existing registry's premium install wording.
export const PREMIUM_ICON_INSTALL_NOTE = 'Requires AI Canvas Premium to install.'
export const DARK_PREVIEW_COLOUR = '#F4F4FA'
export const LIGHT_PREVIEW_COLOUR = '#1B1B1C'
// The grid tiles' fills (sand-100, sand-900), for the colour picker's contrast note.
export const LIGHT_TILE = '#EEEEF3'
export const DARK_TILE = '#1B1B1C'
// The note on Weight while a solid style is picked.
export const FIXED_WEIGHT = 'Solid styles are filled shapes with a fixed weight'
export const NOT_LOADED_NOTE = '3D did not load, so the icons show flat. Check your connection, then pick 3D again.'
// 3D needs WebGL 2; the installed icons fall back to a flat drawing in the same way.
export const NO_3D_NOTE = 'This browser cannot draw 3D, so the icons show flat here. In code they turn 3D wherever they can.'

// The colour picker's presets. Content colours, not chrome: every one has the
// same contrast, 3.3:1 on the light tile and 4.5:1 on the dark one, so no pick
// reads weaker than another in either theme, and each hue is as vivid as sRGB
// allows at that lightness (OKLCH; amber and teal can go no further).
export const COLOUR_SWATCHES: { label: string; hex: string }[] = [
  { label: 'Grey', hex: '#828285' },
  { label: 'Red', hex: '#EA4747' },
  { label: 'Orange', hex: '#C8690F' },
  { label: 'Amber', hex: '#A57C0F' },
  { label: 'Green', hex: '#119647' },
  { label: 'Teal', hex: '#12918E' },
  { label: 'Blue', hex: '#277FF9' },
  { label: 'Violet', hex: '#9A65F0' },
  { label: 'Pink', hex: '#DB4AA0' },
]

export const iconInstallCommand = (name: string, style: IconStyle = 'line', token?: string | null) =>
  installCommand(`icon-${iconFileName(name, style)}`, token)

export const iconImportLine = (name: string, style: IconStyle = 'line') =>
  `import { ${iconComponentName(name, style)} } from '@/components/icons/${iconFileName(name, style)}'`

// weight goes in only when it is not IconBase's default (regular), and never
// on a solid style, which it does not change.
const namesWeight = (weight: IconWeight, style: IconStyle) => takesStroke(style) && weight !== 'regular'

// A 3D icon starts in the default gradient, so a plain colour is always written out.
const paint = (style: IconStyle, colour: string | null, { gradient, motion }: View3D) => {
  if (style !== '3d') return colour ? ` color="${colour}"` : ''
  const id = gradientId(gradient)
  const tone = !id ? ` color="${colour ?? 'currentColor'}"` : gradient === DEFAULT_VIEW_3D.gradient ? '' : ` gradient="${id}"`
  return `${tone}${motion ? ` animate="${motion}"` : ''}`
}

// colour: the user's pick, or null to leave the icon on the text colour
export const iconJsxLine = (name: string, size: number, weight: IconWeight, style: IconStyle, colour: string | null = null, view3D: View3D = DEFAULT_VIEW_3D) =>
  `<${iconComponentName(name, style)} size={${size}}${namesWeight(weight, style) ? ` weight="${weight}"` : ''}${paint(style, colour, view3D)} />`

const MOTION_TEXT = { load: 'drawing itself once when it scrolls into view', hover: 'drawing itself on hover', loop: 'drawing itself in a loop' }

export function agentPrompt(name: string, size: number, weight: IconWeight, style: IconStyle, colour: string | null = null, token?: string | null, view3D: View3D = DEFAULT_VIEW_3D): string {
  const weightText = namesWeight(weight, style) ? ` in the ${weight} weight` : ''
  const title = name.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')
  const tier = style === 'line' ? 'a free' : 'a Premium'
  const gradient = style === '3d' && gradientId(view3D.gradient)
  const look = gradient ? `, in the ${gradient} gradient` : colour ? `, in ${colour}` : ''
  const motion = style === '3d' && view3D.motion ? `, ${MOTION_TEXT[view3D.motion]}` : ''
  const steps = [
    `If \`components/icons/${iconFileName(name, style)}.tsx\` (under \`src/\` if the project has one) exists and is the real icon, skip to step 3. Never redraw it.`,
    `Run \`${iconInstallCommand(name, style, token)}\` (${token ? 'keep the token out of committed files; ' : ''}add \`--overwrite\` only to replace a placeholder from an earlier try). No \`components.json\`? Run \`npx shadcn@latest init\` first.${style === 'line' ? '' : ` ${PREMIUM_ICON_INSTALL_NOTE}`} If the new file is only an \`AccountRequired\` or \`PremiumLocked\` notice, stop and tell me.`,
    `Import it with \`${iconImportLine(name, style)}\` (use this project's alias if it is not \`@/\`) and render \`${iconJsxLine(name, size, weight, style, colour, view3D)}\` where I ask.${style === '3d' ? ' Keep it at 24px or more, and leave room around it: the tilt and shadow reach about a third of its size past its box, so a parent with overflow hidden cuts them off.' : ''}`,
    `Check it type-checks and renders with no console errors, and tell me anything you did differently.`,
  ]
  return `Add the ${title} icon to my project: ${tier} icon from AI Canvas, in the ${style === '3d' ? '3D' : style} style at ${size}px${weightText}${look}${motion}.\n\n${steps.map((step, i) => `${i + 1}. ${step}`).join('\n')}`
}
