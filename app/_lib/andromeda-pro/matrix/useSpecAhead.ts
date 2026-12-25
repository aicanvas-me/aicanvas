'use client'

// A page loaded ahead (SiteLink) comes without its demo: that file is asked for
// only once the page is drawn, so the first click on each component waited for
// one more request. This asks for it while the link is pointed at, or at the
// latest on the click.
import { useEffect } from 'react'
import { DWELL } from '../../../components/SiteLink'
import { LOAD_SPEC } from './lazy'

const PAGE = '/design-systems/andromeda-pro/'

export function useSpecAhead() {
  // On the document, because the links live in the site's rail as well as here.
  useEffect(() => {
    let wait: ReturnType<typeof setTimeout>
    const see = (e: Event) => {
      clearTimeout(wait)
      const path = (e.target instanceof Element && e.target.closest('a')?.pathname) || ''
      if (!path.startsWith(PAGE)) return
      // A failure is dropped here: the page asks for the file itself when it opens.
      const load = () => void LOAD_SPEC[path.slice(PAGE.length)]?.().catch(() => {})
      if (e.type === 'click') load()
      // A finger landing on a link is often the start of a scroll.
      else if ((e as PointerEvent).pointerType !== 'touch') wait = setTimeout(load, DWELL)
    }
    const events = ['pointerover', 'focusin', 'click']
    for (const type of events) document.addEventListener(type, see, true)
    return () => {
      clearTimeout(wait)
      for (const type of events) document.removeEventListener(type, see, true)
    }
  }, [])
}
