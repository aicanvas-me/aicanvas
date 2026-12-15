import renamed from './renamed-slugs.json'

const RENAMED: Record<string, string> = renamed

/** The slug a component answers to today, given any slug it ever had. */
export function currentSlug(slug: string): string {
  return Object.hasOwn(RENAMED, slug) ? RENAMED[slug] : slug
}

/** Every slug a stored row may hold for this component: today's and the old ones. */
export function allSlugsOf(slug: string): string[] {
  const now = currentSlug(slug)
  return [now, ...Object.keys(RENAMED).filter((old) => RENAMED[old] === now)]
}
