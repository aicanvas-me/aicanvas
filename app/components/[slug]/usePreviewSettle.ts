'use client'

import { useEffect } from 'react'
import type { RefObject } from 'react'

const REST_MS = 700
const GLIDE = 'padding-top 600ms cubic-bezier(0.22, 1, 0.36, 1)'

// After a shrink, every rest glides the preview to mid-box, never under the pointer.
export function usePreviewSettle(boxRef: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    const box = boxRef.current
    if (!box || !active) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let root: HTMLElement | null = null
    let prevPad = ''
    let prevTransition = ''
    let basePad = 0
    let offset = 0
    let lastH = 0
    let boxW = 0
    let boxH = 0
    let hovered = false
    let pending = false
    let timer = 0
    let frame = 0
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

    const centred = (el: HTMLElement) => {
      const s = getComputedStyle(el)
      if (s.display.includes('grid')) return s.alignContent.includes('center') || s.alignItems.includes('center')
      if (!s.display.includes('flex')) return false
      return (s.flexDirection.startsWith('column') ? s.justifyContent : s.alignItems).includes('center')
    }

    const apply = (next: number) => {
      if (!root || Math.abs(next - offset) < 1) return
      offset = next < 1 ? 0 : next
      root.style.paddingTop = offset ? `${basePad + offset}px` : prevPad
    }

    const room = () => {
      if (!root) return 0
      const padB = parseFloat(getComputedStyle(root).paddingBottom)
      return box.clientHeight - basePad - padB - contentHeight(root)
    }

    function settle() {
      if (!root || hovered) return
      pending = false
      apply(Math.max(0, room() / 2))
    }

    const schedule = () => {
      pending = true
      window.clearTimeout(timer)
      if (!hovered) timer = window.setTimeout(settle, REST_MS)
    }

    const rebase = () => {
      if (!root) return
      window.cancelAnimationFrame(frame)
      root.style.transition = prevTransition
      root.style.paddingTop = prevPad
      basePad = parseFloat(getComputedStyle(root).paddingTop)
      if (!reduce) frame = window.requestAnimationFrame(() => {
        if (root) root.style.transition = GLIDE
      })
      if (offset) {
        offset = 0
        schedule()
      }
    }

    function onChange() {
      if (!root) return
      if (box.clientWidth !== boxW || box.clientHeight !== boxH) {
        boxW = box.clientWidth
        boxH = box.clientHeight
        rebase()
      }
      const h = contentHeight(root)
      if (offset > room()) apply(Math.max(0, room()))
      if (h < lastH - 1 || (offset && h > lastH + 1)) schedule()
      else if (h > lastH + 1) {
        pending = false
        window.clearTimeout(timer)
      }
      lastH = h
    }

    const release = () => {
      if (!root) return
      root.style.paddingTop = prevPad
      root.style.transition = prevTransition
      ro.disconnect()
      ro.observe(box)
    }

    const attach = () => {
      const next = box.querySelector<HTMLElement>('[data-preview-fullscreen] > *')
      if (next && next === root) {
        for (const k of Array.from(next.children)) ro.observe(k)
        onChange()
        return
      }
      release()
      window.clearTimeout(timer)
      root = next
      offset = 0
      lastH = 0
      pending = false
      if (!root || centred(root)) {
        root = null
        return
      }
      prevPad = root.style.paddingTop
      prevTransition = root.style.transition
      basePad = parseFloat(getComputedStyle(root).paddingTop)
      if (!reduce) root.style.transition = GLIDE
      boxW = box.clientWidth
      boxH = box.clientHeight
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
    ro.observe(box)
    box.addEventListener('pointerenter', enter)
    box.addEventListener('pointerleave', leave)
    attach()

    return () => {
      window.clearTimeout(timer)
      window.cancelAnimationFrame(frame)
      mo.disconnect()
      release()
      ro.disconnect()
      box.removeEventListener('pointerenter', enter)
      box.removeEventListener('pointerleave', leave)
    }
  }, [boxRef, active])
}
