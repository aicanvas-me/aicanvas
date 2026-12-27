export type SpecimenIcon = { name: string; markup: string }

// What the homepage hands the icon section.
export type SectionProps = {
  /** Every icon in the set; 0 in a build without the icon source. */
  iconCount: number
  /** The 3D stage's icons, the large one first (name + Line markup, which 3D is drawn from); empty without the icon source. */
  showIcons: SpecimenIcon[]
}
