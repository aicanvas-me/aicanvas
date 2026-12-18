'use client'

import { useEffect, useState } from 'react'

export type IndexItem = { slug: string; n: string; name: string; poster: string }

// The running index beside the list: one row per skill, the one in view marked.
export function SkillIndex({ items }: { items: IndexItem[] }) {
  const [active, setActive] = useState(items[0]?.slug)
  const ids = items.map((i) => i.slug).join(' ')

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: '-40% 0px -55% 0px' },
    )
    for (const id of ids.split(' ')) {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
  }, [ids])

  return (
    <ol className="space-y-1">
      {items.map((item) => {
        const on = item.slug === active
        return (
          <li key={item.slug}>
            <a
              href={`#${item.slug}`}
              aria-current={on ? 'true' : undefined}
              className={`flex items-center gap-3 rounded-card p-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                on ? 'bg-sand-100 dark:bg-sand-900' : 'hover:bg-sand-100/60 dark:hover:bg-sand-900/60'
              }`}
            >
              <span
                aria-hidden
                className="aspect-video w-14 shrink-0 rounded-[6px] bg-sand-950 bg-cover bg-center ring-1 ring-sand-200 dark:ring-sand-800"
                style={{ backgroundImage: `url(${item.poster})` }}
              />
              <span className="min-w-0">
                <span className="block font-mono text-[11px] text-sand-600 dark:text-sand-400">{item.n}</span>
                <span
                  className={`block truncate text-sm font-semibold ${
                    on ? 'text-sand-900 dark:text-sand-50' : 'text-sand-600 dark:text-sand-400'
                  }`}
                >
                  {item.name}
                </span>
              </span>
            </a>
          </li>
        )
      })}
    </ol>
  )
}
