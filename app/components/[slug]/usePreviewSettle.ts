'use client'

import { useEffect } from 'react'
import type { RefObject } from 'react'

const REST_MS = 700
const GLIDE = 'padding-top 600ms cubic-bezier(0.22, 1, 0.36, 1)'

// A top-anchored preview grows down while it plays; once it shrinks and rests it glides to
// the middle of the box. It holds still under the pointer, so a control never moves away.
export function usePreviewSettle(boxRef: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    const box = boxRef.current
    if (!box || !active) return

    let root: HTMLElement | null = null
    let basePad = 0
    let offset = 0
    let lastH = 0
    let hovered = false
    let pending = false
    let timer = 0
    const ro = new ResizeObserver(() => onChange())

    const contentHeight = (el: HTMLElement) => {
      const kids = Array.from(el.children) as HTMLElement[]
      let top = Infinity
      let bottom = -Infinity
      for (const k of kids) {
        if (getComputedStyle(k).position === 'absolute') continue
        const r = k.getBoundingClientRect()
        if (r.height === 0) continue
        top = Math.min(top, r.top)
        bottom = Math.max(bottom, r.bottom)
      }
      return bottom > top ? bottom - top : 0
    }

    const apply = (next: number) => {
      if (!root || Math.abs(next - offset) < 1) return
      offset = next
      root.style.paddingTop = `${basePad + offset}px`
    }

    const room = () => {
      if (!root) return 0
      const padB = parseFloat(getComputedStyle(root).paddingBottom)
      return box.clientHeight - basePad - padB - contentHeight(root)
    }

    const settle = () => {
      if (!root || hovered) return
      pending = false
      apply(Math.max(0, room() / 2))
    }

    function onChange() {
      if (!root) return
      const h = contentHeight(root)
      const free = room()
      if (offset > free) apply(Math.max(0, free))
      if (h > lastH + 1) {
        pending = false
        window.clearTimeout(timer)
      } else if (h < lastH - 1) {
        pending = true
        window.clearTimeout(timer)
        timer = window.setTimeout(settle, REST_MS)
      }
      lastH = h
    }

    const attach = () => {
      const next = box.querySelector<HTMLElement>('[data-preview-fullscreen] > *')
      if (next && next === root) {
        for (const k of Array.from(next.children)) ro.observe(k)
        onChange()
        return
      }
      if (root) {
        ro.disconnect()
        root.style.paddingTop = ''
        root.style.transition = ''
      }
      root = next
      offset = 0
      lastH = 0
      pending = false
      if (!root || getComputedStyle(root).justifyContent === 'center') {
        root = null
        return
      }
      basePad = parseFloat(getComputedStyle(root).paddingTop)
      root.style.transition = GLIDE
      ro.observe(root)
      for (const k of Array.from(root.children)) ro.observe(k)
      lastH = contentHeight(root)
    }

    const enter = () => {
      hovered = true
      window.clearTimeout(timer)
    }
    const leave = () => {
      hovered = false
      if (pending) timer = window.setTimeout(settle, REST_MS)
    }

    const mo = new MutationObserver(attach)
    mo.observe(box, { childList: true, subtree: true })
    box.addEventListener('pointerenter', enter)
    box.addEventListener('pointerleave', leave)
    attach()

    return () => {
      window.clearTimeout(timer)
      mo.disconnect()
      ro.disconnect()
      box.removeEventListener('pointerenter', enter)
      box.removeEventListener('pointerleave', leave)
      if (root) {
        root.style.paddingTop = ''
        root.style.transition = ''
      }
    }
  }, [boxRef, active])
}
