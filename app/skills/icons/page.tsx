import type { Metadata } from 'next'
import { pageMetadata } from '../../lib/page-metadata'
import { ICONS_FILM } from '../_lib/media'
import { FourStyles } from './FourStyles'
import { DESCRIPTION, IconsPage, PAGE_URL } from './IconsPage'
import { LibraryWall } from './LibraryWall'
import { Tools } from './Tools'
import { Workflow } from './Workflow'

export const metadata: Metadata = pageMetadata({
  title: 'AI Canvas Icons: Icon Skill for Claude Code',
  social: 'AI Canvas Icons: your agent adds icons that belong',
  description: DESCRIPTION,
  url: PAGE_URL,
  image: { url: ICONS_FILM.poster, width: 1920, height: 1080 },
  imageAlt: 'A frame from the AI Canvas Icons film: a file icon with a clock, built from library parts',
})

export default function IconsSkillPage() {
  return (
    <IconsPage>
      <Workflow />
      <LibraryWall />
      <FourStyles />
      <Tools />
    </IconsPage>
  )
}
