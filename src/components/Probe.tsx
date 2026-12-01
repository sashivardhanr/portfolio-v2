import { useEffect, useRef } from 'react'
import { updateProbe, writeVariable } from '../lib/hooks'

/**
 * SIGNATURE INTERACTION — "The Probe".
 * The site is dark by default. Beneath it sits a hidden PCB layout and measurement grid,
 * which only the pointer (a drifting light on touch devices) can reveal. The same light
 * is shared with the hero silhouette and the closing wafer so the whole page reads as
 * one object being inspected under a single probe.
 */
export default function Probe() {
  const layer = useRef<HTMLDivElement>(null)
  const pos = useRef<HTMLDivElement>(null)
  const dot = useRef<HTMLDivElement>(null)
  const ringPos = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const hud = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = document.documentElement
    const fine = matchMedia('(hover: hover) and (pointer: fine)')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')

    let tx = innerWidth * 0.66
    let ty = innerHeight * 0.38
    let lx = tx
    let ly = ty
    let cx = tx
    let cy = ty
    let moved = false
    let cursorActive = false
    let raf = 0
    let lastHud = ''
    let lastDot = ''
    let lastRing = ''
    let width = innerWidth
    let height = innerHeight
    let pageY = scrollY

    const schedule = () => {
      if (!raf && !document.hidden) raf = requestAnimationFrame(loop)
    }

    const aim = (x: number, y: number) => {
      tx = x
      ty = y
      moved = true
      schedule()
    }
    const deactivate = () => {
      cursorActive = false
      root.classList.remove('has-probe')
    }
    const positionCursor = () => {
      const d = `translate3d(${tx}px,${ty}px,0)`
      const tr = `translate3d(${cx.toFixed(2)}px,${cy.toFixed(2)}px,0)`
      if (dot.current && d !== lastDot) {
        dot.current.style.transform = d
        lastDot = d
      }
      if (ringPos.current && label.current && tr !== lastRing) {
        ringPos.current.style.transform = tr
        label.current.style.transform = `${tr} translate(-50%,-50%)`
        lastRing = tr
      }
    }
    const setMode = (target: EventTarget | null) => {
      const el = target instanceof Element ? target.closest('[data-cursor], a, button, input, canvas, summary') : null
      const custom = el?.getAttribute('data-cursor')
      if (ring.current) ring.current.dataset.mode = custom ? 'label' : el ? 'link' : 'idle'
      if (label.current) {
        label.current.textContent = custom ?? ''
        label.current.classList.toggle('on', !!custom)
      }
    }
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        if (cursorActive) deactivate()
        if (e.pointerType !== 'touch') aim(e.clientX, e.clientY)
        return
      }
      aim(e.clientX, e.clientY)
      if (!cursorActive && pos.current && dot.current && ringPos.current && ring.current && label.current) {
        // Hand off from the native cursor only after the Probe is positioned.
        cx = tx
        cy = ty
        positionCursor()
        setMode(e.target)
        cursorActive = true
        root.classList.add('has-probe')
      }
    }
    const onTouch = (e: TouchEvent) => {
      if (cursorActive) deactivate()
      const t = e.touches[0]
      if (t) aim(t.clientX, t.clientY)
    }
    const onOver = (e: PointerEvent) => {
      if (cursorActive && e.pointerType === 'mouse') setMode(e.target)
    }

    const approach = (value: number, goal: number, k: number) => Math.abs(value - goal) <= 0.1 ? goal : value + (goal - value) * k
    function loop(t: number) {
      raf = 0
      if (document.hidden) return
      const drift = !moved && !reduce.matches
      if (!moved) {
        tx = width * (drift ? 0.62 + 0.14 * Math.sin(t / 3100) : 0.66)
        ty = height * (drift ? 0.4 + 0.16 * Math.sin(t / 4300 + 1.3) : 0.38)
      }
      const k = reduce.matches ? 1 : 0.085
      lx = approach(lx, tx, k)
      ly = approach(ly, ty, k)
      const l = layer.current
      if (l) {
        writeVariable(l, '--px', lx.toFixed(1) + 'px')
        writeVariable(l, '--py', ly.toFixed(1) + 'px')
        writeVariable(l, '--sy', String(pageY))
      }
      updateProbe(Math.round(lx * 10) / 10, Math.round(ly * 10) / 10)
      if (cursorActive) {
        cx = approach(cx, tx, reduce.matches ? 1 : 0.2)
        cy = approach(cy, ty, reduce.matches ? 1 : 0.2)
        positionCursor()
      }
      if ((cursorActive || fine.matches) && hud.current) {
        const s = `X ${String(Math.round(tx)).padStart(4, '0')}  Y ${String(Math.round(ty + pageY)).padStart(5, '0')}`
        if (s !== lastHud) {
          hud.current.textContent = s
          lastHud = s
        }
      }
      if (drift || lx !== tx || ly !== ty || (cursorActive && (cx !== tx || cy !== ty))) schedule()
    }

    const onScroll = () => {
      pageY = Math.round(scrollY)
      schedule()
    }
    const onResize = () => {
      width = innerWidth
      height = innerHeight
      onScroll()
    }
    const onVisibility = () => {
      root.classList.toggle('page-hidden', document.hidden)
      if (document.hidden) {
        deactivate()
        cancelAnimationFrame(raf)
        raf = 0
      } else onResize()
    }
    onVisibility()

    addEventListener('pointermove', onPointer, { passive: true })
    addEventListener('pointerdown', onPointer, { passive: true })
    addEventListener('touchstart', onTouch, { passive: true })
    addEventListener('touchmove', onTouch, { passive: true })
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onResize)
    addEventListener('blur', deactivate)
    addEventListener('keydown', deactivate)
    reduce.addEventListener('change', schedule)
    fine.addEventListener('change', schedule)
    document.addEventListener('visibilitychange', onVisibility)
    document.addEventListener('pointerover', onOver)
    root.addEventListener('pointerleave', deactivate)
    return () => {
      cancelAnimationFrame(raf)
      deactivate()
      root.classList.remove('page-hidden')
      removeEventListener('pointermove', onPointer)
      removeEventListener('pointerdown', onPointer)
      removeEventListener('touchstart', onTouch)
      removeEventListener('touchmove', onTouch)
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onResize)
      removeEventListener('blur', deactivate)
      removeEventListener('keydown', deactivate)
      reduce.removeEventListener('change', schedule)
      fine.removeEventListener('change', schedule)
      document.removeEventListener('visibilitychange', onVisibility)
      document.removeEventListener('pointerover', onOver)
      root.removeEventListener('pointerleave', deactivate)
    }
  }, [])

  return (
    <>
      <div ref={layer} className="probe-layer" aria-hidden="true">
        <div className="probe-glow" />
        <div className="probe-grid" />
        <div className="probe-pcb" />
      </div>

      {/* Custom cursor is only shown for real mouse input. */}
      <div ref={pos} className="probe-pos" aria-hidden="true">
        <div ref={dot} className="probe-dot" style={{ left: 0, top: 0 }} />
        <div ref={ringPos} className="absolute left-0 top-0">
          <div ref={ring} className="probe-ring" data-mode="idle" />
        </div>
        <span ref={label} className="probe-label" />
      </div>

      <div
        ref={hud}
        aria-hidden="true"
        className="probe-hud pointer-events-none fixed bottom-5 left-[4vw] z-40 hidden font-mono text-[10px] tracking-[0.18em] text-fog/70 mix-blend-difference [@media(hover:hover)_and_(pointer:fine)]:block"
      />
    </>
  )
}
