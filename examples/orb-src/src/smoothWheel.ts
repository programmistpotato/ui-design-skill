// Eases mouse-wheel scrolling so the page glides instead of jumping.
// Keyboard, touch, scrollbar and anchor scrolling stay native. Off for reduced motion and touch devices.
export function smoothWheel(ease = 0.11) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {}
  let target = scrollY
  let current = scrollY
  let running = false
  let raf = 0
  let last = 0
  const max = () => document.documentElement.scrollHeight - innerHeight

  const step = (t: number) => {
    const dt = last ? Math.min(64, t - last) : 16
    last = t
    current += (target - current) * (1 - Math.pow(1 - ease, dt / 16.67))
    if (Math.abs(target - current) < 0.4) { current = target; running = false }
    window.scrollTo({ top: current, behavior: 'instant' as ScrollBehavior })
    if (running) raf = requestAnimationFrame(step)
    else last = 0
  }

  const scrollableParent = (el: Element | null) => {
    while (el && el !== document.body) {
      const s = getComputedStyle(el)
      if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1) return true
      el = el.parentElement
    }
    return false
  }

  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || scrollableParent(e.target as Element)) return
    e.preventDefault()
    if (!running) target = current = scrollY
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1
    target = Math.max(0, Math.min(max(), target + e.deltaY * unit))
    if (!running) { running = true; raf = requestAnimationFrame(step) }
  }
  const onScroll = () => { if (!running) target = current = scrollY }

  addEventListener('wheel', onWheel, { passive: false })
  addEventListener('scroll', onScroll, { passive: true })
  return () => {
    removeEventListener('wheel', onWheel)
    removeEventListener('scroll', onScroll)
    cancelAnimationFrame(raf)
  }
}
