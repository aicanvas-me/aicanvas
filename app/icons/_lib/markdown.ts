import { SITE_URL } from '@/app/lib/config'
import { ICON_CATEGORIES, ICON_CATEGORY_COUNTS, ICON_CATEGORY_LABELS, ICON_COUNT } from './categories'
import { ALL_ICONS_INSTALL, iconImportLine, iconInstallCommand, iconJsxLine } from './constants'
import { DEFAULT_VIEW_3D, type View3D } from './gradients'
import { ICON_STYLES, PAID_STYLE_COUNT, STYLE_COUNT, titleCase, type IconWeight } from './icon-utils'
import type { IconMeta, IconStyle } from './types'

export function overviewMarkdown(): string {
  const categories = ICON_CATEGORIES.map(
    ([slug, label]) => `- [${label}](https://aicanvas.me/icons?category=${slug}): ${ICON_CATEGORY_COUNTS[slug]}`,
  ).join('\n')

  return `# Icons\n\nDrawn on one 24 px grid, in ${STYLE_COUNT} styles. Line is free with a one-line credit in the code, the other ${PAID_STYLE_COUNT} come with Premium.\n\n## Facts\n\n- Icons: ${ICON_COUNT}\n- Styles: ${ICON_STYLES.length}\n- Categories: ${ICON_CATEGORIES.length}\n\n## Categories\n\n${categories}\n\n## Install\n\n\`\`\`sh\n${ALL_ICONS_INSTALL}\n\`\`\``
}

// The icon as the page shows it: the picked style, size, weight and colour.
export type IconLook = { style: IconStyle; size: number; weight: IconWeight; colour: string | null }

// svg: the picked style's SVG, or null when it comes only with Premium. 3D has none.
export function iconMarkdown(icon: IconMeta, svg: string | null, look: IconLook, view3D: View3D = DEFAULT_VIEW_3D): string {
  const label = ICON_CATEGORY_LABELS[icon.category]
  const title = titleCase(icon.name)
  const { style, size, weight, colour } = look
  const installNote =
    style !== 'line'
      ? `\n\nRequires Premium. Set your AI Canvas token as AICANVAS_TOKEN and register the @aicanvas registry with it, as described in the Install section of ${SITE_URL}/llms.txt. Without a Premium token the command writes a placeholder (a \`PremiumLocked\` notice) instead of the icon.`
      : '\n\nFree, no account needed.'
  const svgSection = style === '3d' ? '' : `\n\n## SVG\n\n${svg ? `\`\`\`svg\n${svg}\n\`\`\`` : 'The SVG of this style comes with AI Canvas Premium.'}`
  // Who it is first, like every other page's Markdown: name, maker, where the index is.
  const identity = `${title} is an icon from AI Canvas (${SITE_URL}) for ${label} interfaces, drawn in ${STYLE_COUNT} styles; this page shows the ${style === '3d' ? '3D' : style} style (${style === 'line' ? 'free' : 'Premium'}). Index of every icon, component and install setup: ${SITE_URL}/llms.txt`
  return `# ${title}\n\n${identity}\n\n## Facts\n\n- Category: ${label}\n- Styles: ${ICON_STYLES.length}\n- Tags: ${icon.tags.join(', ')}\n\n## Install\n\n\`\`\`sh\n${iconInstallCommand(icon.name, style)}\n\`\`\`${installNote}\n\n## Import\n\n\`\`\`tsx\n${iconImportLine(icon.name, style)}\n\`\`\`\n\n## Usage\n\n\`\`\`tsx\n${iconJsxLine(icon.name, size, weight, style, colour, view3D)}\n\`\`\`${svgSection}`
}
