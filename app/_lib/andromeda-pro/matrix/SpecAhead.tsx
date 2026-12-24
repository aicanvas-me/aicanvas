'use client'

// A page loaded ahead (SiteLink) comes without its demo: that file is asked for
// only once the page is drawn, so the first click on each component waited for
// one more request. This asks for it while the link is pointed at, or at the
// latest on the click, by rendering the demo's declaration into nothing.
import { Suspense, useEffect, useState } from 'react'
import { DWELL } from '../../../components/SiteLink'
import { LAZY_SPECS } from './lazy'

const PAGE = '/design-systems/andromeda-pro/'

export function SpecAhead() {
  const [slug, setSlug] = useState('')

  // On the document, because the links live in the site's rail as well as here.
  useEffect(() => {
    let wait: ReturnType<typeof setTimeout>
    const see = (e: Event) => {
      clearTimeout(wait)
      const path = (e.target instanceof Element && e.target.closest('a')?.pathname) || ''
      if (!path.startsWith(PAGE)) return
      const load = () => setSlug(path.slice(PAGE.length))
      if (e.type === 'click') load()
      else wait = setTimeout(load, DWELL)
    }
    const events = ['pointerover', 'focusin', 'click']
    for (const type of events) document.addEventListener(type, see, true)
    return () => {
      clearTimeout(wait)
      for (const type of events) document.removeEventListener(type, see, true)
    }
  }, [])

  const Spec = LAZY_SPECS[slug]
  return Spec ? <Suspense fallback={null}><Spec>{() => null}</Spec></Suspense> : null
}
