import { useEffect, useRef, useState, type RefObject } from 'react'

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

export function useMedia(query: string) {
  const [m, setM] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false))
  useEffect(() => {
    const mq = window.matchMedia(query)
    const f = () => setM(mq.matches)
    f()
    mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [query])
  return m
}
export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)')

export function useInView<T extends Element>(opts: { once?: boolean; margin?: string; threshold?: number } = {}) {
  const { once = true, margin = '0px 0px -10% 0px', threshold = 0 } = opts
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true)
          if (once) io.disconnect()
        } else if (!once) setInView(false)
      },
      { rootMargin: margin, threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [once, margin, threshold])
  return [ref, inView] as const
}

/** Shared lerped pointer ("the probe") — written by <Probe/>, read by local lights. */
export const probe = { x: 0, y: 0 }
const probeListeners = new Set<() => void>()

export function updateProbe(x: number, y: number) {
  if (x === probe.x && y === probe.y) return
  probe.x = x
  probe.y = y
  probeListeners.forEach((notify) => notify())
}

export function writeVariable(el: HTMLElement, name: string, value: string) {
  if (el.style.getPropertyValue(name) === value) return false
  el.style.setProperty(name, value)
  return true
}

/** Keeps mask coordinates local; an optional ancestor shares normalized axes with sibling layers. */
export function useLocalLight(ref: RefObject<HTMLElement | null>, axesRef?: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const axes = axesRef?.current ?? el
    let raf = 0
    let visible = false
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    function tick() {
      raf = 0
      const element = ref.current
      if (!element || !visible || document.hidden) return
      const r = element.getBoundingClientRect()
      const changed = [
        writeVariable(axes, '--nx', ((probe.x / innerWidth) * 2 - 1).toFixed(3)),
        writeVariable(axes, '--ny', ((probe.y / innerHeight) * 2 - 1).toFixed(3)),
        writeVariable(element, '--lx', (probe.x - r.left).toFixed(1) + 'px'),
        writeVariable(element, '--ly', (probe.y - r.top).toFixed(1) + 'px'),
        axesRef ? writeVariable(element, '--rt', r.top.toFixed(1) + 'px') : false,
      ]
      // These values move the element they are measured from, so keep re-reading
      // once per frame, as the original loop did, until they settle.
      if (changed.includes(true)) schedule()
    }
    const schedule = () => {
      if (visible && !document.hidden && !raf) raf = requestAnimationFrame(tick)
    }
    const suspend = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }
    // Probe updates run inside the Probe's frame; apply them in that same frame.
    const follow = () => {
      if (!visible || document.hidden) return
      suspend()
      tick()
    }
    const visibility = () => document.hidden ? suspend() : schedule()
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) schedule()
      else suspend()
    })
    const size = new ResizeObserver(schedule)
    io.observe(el)
    size.observe(el)
    size.observe(document.body)
    probeListeners.add(follow)
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
    motion.addEventListener('change', schedule)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      suspend()
      io.disconnect()
      size.disconnect()
      probeListeners.delete(follow)
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
      motion.removeEventListener('change', schedule)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [ref, axesRef])
}

export function useActiveChapter(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [ids])
  return active
}

export function useClock() {
  const [t, setT] = useState('')
  useEffect(() => {
    const f = () => setT(new Date().toLocaleTimeString('en-GB', { hour12: false }))
    let id: ReturnType<typeof setInterval> | undefined
    const sync = () => {
      clearInterval(id)
      if (!document.hidden) {
        f()
        id = setInterval(f, 1000)
      }
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])
  return t
}
