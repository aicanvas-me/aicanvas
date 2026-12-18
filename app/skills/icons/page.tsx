import type { Metadata } from 'next'
import { pageMetadata } from '../../lib/page-metadata'
import { HowAndInside } from './Explain'
import { DESCRIPTION, IconsPage, PAGE_URL } from './IconsPage'

export const metadata: Metadata = pageMetadata({
  title: 'AI Canvas Icons: an Icon Skill for Claude Code and Codex',
  social: 'AI Canvas Icons: your agent adds icons that belong',
  description: DESCRIPTION,
  url: PAGE_URL,
})

export default function IconsSkillPage() {
  return (
    <IconsPage>
      <HowAndInside />
    </IconsPage>
  )
}
