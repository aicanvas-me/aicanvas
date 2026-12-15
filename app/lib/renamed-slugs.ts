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

/** Rows newest first. A component saved under both links becomes one row, folder kept. */
export function mergeRenamedRows<T extends { slug: string; collection: string | null }>(rows: T[]): T[] {
  const bySlug = new Map<string, T>()
  for (const row of rows) {
    const key = currentSlug(row.slug)
    const kept = bySlug.get(key)
    if (!kept) bySlug.set(key, row)
    else if (!kept.collection && row.collection) bySlug.set(key, { ...kept, collection: row.collection })
  }
  return [...bySlug.values()]
}
