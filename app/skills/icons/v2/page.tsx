import type { Metadata } from 'next'
import { IconsPage } from '../IconsPage'
import { FourStyles } from './FourStyles'
import { GridDraw } from './GridDraw'
import { LibraryWall } from './LibraryWall'
import { Tools } from './Tools'
import { Workflow } from './Workflow'

// ponytail: a second version of the lower page to compare with /skills/icons; deleted once one is picked.
export const metadata: Metadata = { title: 'AI Canvas Icons: V2', robots: { index: false, follow: false } }

export default function IconsSkillPageV2() {
  return (
    <IconsPage structured={false}>
      <Workflow />
      <LibraryWall />
      <GridDraw />
      <FourStyles />
      <Tools />
    </IconsPage>
  )
}
