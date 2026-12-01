import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { ChapterHead, Chars, InView, ML, Arrow } from './ui'
import { clamp, useReducedMotion } from '../lib/hooks'

type Source = { x: number; y: number }
type Gesture = { id: number; index: number | null; rect: DOMRect; x: number; y: number }
const START: Source[] = [
  { x: 0.34, y: 0.5 },
  { x: 0.66, y: 0.5 },
]
const DEFAULT_WAVELENGTH = 54
// Same underline treatment as the original Reset control.
const textControl = 'roll-host border-b border-fog/50 pb-0.5 text-bone transition-colors hover:border-bone'
const panelControl = 'inline-flex min-h-6 items-center border-b border-fog/50 text-bone transition-colors hover:border-bone aria-disabled:cursor-default aria-disabled:border-transparent aria-disabled:text-fog'

/** EXP—001: an illustrative sum of point-source waves. */
function Interference() {
  const cv = useRef<HTMLCanvasElement>(null)
  const reduce = useReducedMotion()
  const [wl, setWl] = useState(DEFAULT_WAVELENGTH)
  const [paused, setPaused] = useState(false)
  const [points, setPoints] = useState(START)
  const [selected, setSelected] = useState(0)
  const [open, setOpen] = useState(false)
  const src = useRef(START)
  const selection = useRef(0)
  const gesture = useRef<Gesture | null>(null)
  const config = useRef({ wl, paused, reduce, open })
  const redraw = useRef<(reset?: boolean) => void>(() => {})

  useEffect(() => {
    const c = cv.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    let w = 0
    let h = 0
    let dpr = 0
    let raf = 0
    let visible = false
    let dirty = true
    let phase = 0
    let lastTime: number | undefined

    const draw = (wavePhase: number) => {
      ctx.clearRect(0, 0, w, h)
      const s = w < 520 ? 11 : 14
      const k = (Math.PI * 2) / config.current.wl
      const pts = src.current.map((p) => ({ x: p.x * w, y: p.y * h }))
      ctx.fillStyle = '#ebe8e1'
      for (let y = s / 2; y < h; y += s) {
        for (let x = s / 2; x < w; x += s) {
          let v = 0
          for (const p of pts) {
            const d = Math.hypot(x - p.x, y - p.y)
            v += Math.sin(k * d - wavePhase) / (1 + d * 0.0025)
          }
          const q = (v / pts.length + 1) / 2
          const r = q * q * s * 0.5
          if (r > 0.3) {
            ctx.beginPath()
            ctx.arc(x, y, r, 0, 6.2832)
            ctx.fill()
          }
        }
      }
      // sources
      ctx.lineWidth = 1
      ctx.font = '10px "IBM Plex Mono", monospace'
      pts.forEach((p, i) => {
        ctx.strokeStyle = '#ff5b3a'
        ctx.fillStyle = '#060606'
        ctx.beginPath()
        ctx.arc(p.x, p.y, 11, 0, 6.2832)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = '#ff5b3a'
        ctx.beginPath()
        ctx.arc(p.x, p.y, 2.2, 0, 6.2832)
        ctx.fill()
        ctx.fillText(`S${i + 1}`, p.x + 16, p.y - 12)
        // Selection is only meaningful (and only drawn) while the controls are open.
        if (config.current.open && i === selection.current) {
          ctx.setLineDash([2, 4])
          ctx.beginPath()
          ctx.arc(p.x, p.y, 16, 0, Math.PI * 2)
          ctx.stroke()
          ctx.setLineDash([])
        }
      })
      ctx.fillStyle = '#ebe8e1'
    }

    const schedule = () => {
      if (!raf && visible && !document.hidden && w && h) raf = requestAnimationFrame(frame)
    }
    function frame(now: number) {
      raf = 0
      if (!visible || document.hidden) return
      const playing = !config.current.paused && !config.current.reduce
      if (playing && lastTime !== undefined) phase += (now - lastTime) / 360
      lastTime = playing ? now : undefined
      if (dirty || playing) draw(config.current.reduce ? 0 : phase)
      dirty = false
      if (playing) schedule()
    }
    const syncVisibility = () => {
      if (document.hidden || !visible) {
        cancelAnimationFrame(raf)
        raf = 0
        lastTime = undefined
      } else schedule()
    }
    const resize = (width = w, height = h) => {
      const ratio = Math.min(devicePixelRatio || 1, 2)
      if (w === width && h === height && dpr === ratio) return
      w = width
      h = height
      dpr = ratio
      c.width = Math.round(w * dpr)
      c.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      dirty = true
      schedule()
    }
    redraw.current = (reset = false) => {
      if (reset) {
        phase = 0
        lastTime = undefined
      }
      dirty = true
      schedule()
    }
    const ro = new ResizeObserver(([entry]) => resize(entry.contentRect.width, entry.contentRect.height))
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      syncVisibility()
    })
    const onResize = () => resize()
    ro.observe(c)
    io.observe(c)
    addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', syncVisibility)
    return () => {
      cancelAnimationFrame(raf)
      redraw.current = () => {}
      ro.disconnect()
      io.disconnect()
      removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  }, [])

  useEffect(() => {
    config.current = { wl, paused, reduce, open }
    redraw.current()
  }, [wl, paused, reduce, open])

  const select = (i: number) => {
    selection.current = i
    setSelected(i)
    redraw.current()
  }
  const commit = (next: Source[], i: number) => {
    src.current = next
    setPoints(next)
    select(i)
  }
  const add = (p: Source) => {
    const i = src.current.length
    if (i >= 5) return null
    commit([...src.current, p], i)
    return i
  }
  const remove = (i: number) => {
    if (src.current.length <= 1) return
    const next = src.current.filter((_, index) => index !== i)
    const previous = selection.current
    commit(next, Math.min(previous > i ? previous - 1 : previous, next.length - 1))
  }
  const pointAt = (x: number, y: number, r: DOMRect): Source => ({
    x: clamp((x - r.left) / r.width, 0, 1), y: clamp((y - r.top) / r.height, 0, 1),
  })
  const nearest = (p: Source, r: DOMRect) => {
    let best: number | null = null
    let distance = 34
    src.current.forEach((s, i) => {
      const d = Math.hypot((s.x - p.x) * r.width, (s.y - p.y) * r.height)
      if (d < distance) {
        best = i
        distance = d
      }
    })
    return best
  }
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || e.button !== 0 || gesture.current) return
    const rect = e.currentTarget.getBoundingClientRect()
    const p = pointAt(e.clientX, e.clientY, rect)
    const target = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-source]') : null
    let i = e.pointerType === 'touch' ? (target ? Number(target.dataset.source) : null) : nearest(p, rect)
    if (i !== null) select(i)
    else if (e.pointerType !== 'touch') i = add(p)
    gesture.current = { id: e.pointerId, index: i, rect, x: e.clientX, y: e.clientY }
    if (i !== null) e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current
    if (!g || g.id !== e.pointerId || g.index === null) return
    if (!(e.buttons & 1)) {
      finish(e, true)
      return
    }
    src.current = src.current.map((s, i) => i === g.index ? pointAt(e.clientX, e.clientY, g.rect) : s)
    redraw.current()
  }
  const finish = (e: PointerEvent<HTMLDivElement>, cancel = false) => {
    const g = gesture.current
    if (!g || g.id !== e.pointerId) return
    gesture.current = null
    if (g.index !== null) setPoints(src.current)
    else if (!cancel && e.pointerType === 'touch' && Math.hypot(e.clientX - g.x, e.clientY - g.y) <= 10) {
      add(pointAt(e.clientX, e.clientY, g.rect))
    }
  }
  const doubleClick = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const i = nearest(pointAt(e.clientX, e.clientY, rect), rect)
    if (i !== null) remove(i)
  }
  const nudge = (axis: keyof Source, value: number) => {
    commit(src.current.map((s, i) => i === selected ? { ...s, [axis]: value / 100 } : s), selected)
  }
  const reset = () => {
    gesture.current = null
    commit(START, 0)
    setWl(DEFAULT_WAVELENGTH)
    setPaused(false)
    redraw.current(true)
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3 font-mono text-[10.5px] uppercase tracking-[0.18em] text-fog">
        <span><span className="text-ember" aria-hidden="true">●</span> EXP—001 · Interference field</span>
        <span className="text-right">{reduce ? 'Static · reduced motion' : paused ? 'Paused · interactive' : 'Live · interactive'}</span>
      </div>
      <div className="relative aspect-[4/3] border border-white/15 bg-[#080808] md:aspect-[16/10]">
        <span className="pointer-events-none absolute -left-px -top-px h-3 w-3 border-l border-t border-bone" />
        <span className="pointer-events-none absolute -right-px -top-px h-3 w-3 border-r border-t border-bone" />
        <span className="pointer-events-none absolute -bottom-px -left-px h-3 w-3 border-b border-l border-bone" />
        <span className="pointer-events-none absolute -bottom-px -right-px h-3 w-3 border-b border-r border-bone" />
        <div
          data-cursor="Drag"
          className="absolute inset-0 overflow-hidden [touch-action:pan-y_pinch-zoom]"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={finish}
          onPointerCancel={(e) => finish(e, true)}
          onLostPointerCapture={(e) => {
            if (e.target === e.currentTarget && !(e.buttons & 1)) finish(e, true)
          }}
          onPointerLeave={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) finish(e, true)
          }}
          onDoubleClick={doubleClick}
        >
          <canvas
            ref={cv}
            role="img"
            aria-label="Illustrative wave interference visualization, not a calibrated simulation"
            aria-describedby="interference-instructions"
            className="absolute inset-0 h-full w-full"
          />
          {/* Only the source handles capture a touch drag; empty space still scrolls. */}
          {points.map((p, i) => (
            <div key={i} data-source={i} aria-hidden="true" className="absolute size-11 -translate-x-1/2 -translate-y-1/2 touch-none" style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }} />
          ))}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-1 items-center gap-x-8 gap-y-3 font-mono text-[10.5px] uppercase tracking-[0.16em] text-fog sm:grid-cols-[1fr_auto]">
        <label className="flex items-center gap-4">
          <span className="w-24 shrink-0">λ {String(wl).padStart(3, '0')} px</span>
          <input type="range" min={26} max={120} value={wl} onChange={(e) => setWl(+e.target.value)} aria-label="Wavelength" aria-valuetext={`${wl} pixels`} />
        </label>
        <div className="flex items-center justify-between gap-6 sm:justify-end">
          <span aria-hidden="true">{String(points.length).padStart(2, '0')} / 05 sources</span>
          <button type="button" aria-expanded={open} aria-controls="interference-controls" onClick={() => setOpen((o) => !o)} className={textControl}>
            Controls <span aria-hidden="true">{open ? '−' : '+'}</span>
          </button>
          <button type="button" onClick={reset} className={textControl}>Reset</button>
        </div>
      </div>
      <span role="status" className="sr-only">Source {selected + 1} selected. {points.length} of 5 sources.</span>
      <div id="interference-controls" inert={!open} className="grid transition-[grid-template-rows] duration-700 ease-[var(--ease-expo)]" style={{ gridTemplateRows: open ? '1fr' : '0fr' }}>
        <div className="overflow-hidden">
          <div role="group" aria-label="Interference controls" className="mt-4 space-y-3 border-t border-white/15 pt-4 font-mono text-[10.5px] uppercase tracking-[0.16em] text-fog">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <label className="flex items-center gap-3">
                Source
                <select value={selected} onChange={(e) => select(+e.target.value)} className="min-h-6 border-b border-fog/50 bg-ink pr-1 text-bone">
                  {points.map((_, i) => <option key={i} value={i}>S{i + 1}</option>)}
                </select>
              </label>
              <button type="button" onClick={() => add({ x: 0.5, y: 0.24 + (src.current.length - 1) * 0.16 })} aria-disabled={points.length >= 5} className={panelControl}>Add source</button>
              <button type="button" onClick={() => remove(selected)} aria-disabled={points.length <= 1} className={panelControl}>Remove source</button>
              <button type="button" aria-disabled={reduce} onClick={() => { if (!reduce) setPaused((p) => !p) }} className={panelControl}>
                {paused ? 'Resume animation' : 'Pause animation'}
              </button>
            </div>
            <div className="grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
              {(['x', 'y'] as const).map((axis) => {
                const value = Math.round(points[selected][axis] * 100)
                return (
                  <label key={axis} className="flex items-center gap-4">
                    <span className="w-16 shrink-0">{axis} {value}%</span>
                    <input type="range" min={0} max={100} value={value} onChange={(e) => nudge(axis, +e.target.value)} aria-label={`${axis === 'x' ? 'Horizontal' : 'Vertical'} source position`} aria-valuetext={`${value} percent from the ${axis === 'x' ? 'left' : 'top'}`} />
                  </label>
                )
              })}
            </div>
            <p className="max-w-[60ch] text-[10px] normal-case leading-relaxed tracking-normal">
              Choose a source, then move it with the arrow keys on X and Y. An illustration of summed waves, not a calibrated simulation.
            </p>
          </div>
        </div>
      </div>
      <p id="interference-instructions" className="mt-3 max-w-[60ch] font-mono text-[10px] normal-case leading-relaxed tracking-normal text-fog">
        Drag a source. Tap empty space to add one. Double-click a source to remove it. Peaks of the summed waves become larger dots; where they cancel, the field goes dark.
      </p>
    </div>
  )
}

const LEDGER = [
  ['LAB—002', 'Simulation', 'Eye-diagram sandbox', 'Unfinished'],
  ['LAB—003', 'Prototype', 'Gesture-driven servo rig', 'On the bench'],
  ['LAB—004', 'Investigation', 'Why does this scheduler starve?', 'Open question'],
  ['LAB—005', 'Idea', 'Parametric bracket generator', 'Sketch only'],
  ['LAB—006', 'Simulation', 'Noise, visualised as sound', 'Unfinished'],
]

export default function Lab() {
  return (
    <section id="lab" tabIndex={-1} aria-label="The Lab" className="relative overflow-hidden bg-[#090909] px-[4vw] py-[16vh] xl:pl-[7vw]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:80px_80px]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[20vh] bg-gradient-to-b from-ink to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[20vh] bg-gradient-to-t from-ink to-transparent" />

      <div className="relative">
        <ChapterHead n="05" label="The Lab" right="Unfinished by design" />

        <div className="mt-[8vh] flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <InView as="h2" className="font-serif text-[clamp(5rem,19vw,22rem)] italic leading-[0.8] tracking-[-0.04em]" aria-label="The Lab">
            <Chars text="Lab" step={90} />
            <span className="ml-[0.08em] inline-block font-mono text-[0.1em] not-italic uppercase tracking-[0.2em] text-ember align-top">
              <ML delay={400}>v0.1</ML>
            </span>
          </InView>
          <InView reveal delay={300} className="max-w-[34ch] pb-[1vw] text-[clamp(1rem,1.3vw,1.25rem)] leading-snug text-bone/75">
            Prototypes, simulations, technical investigations and ideas that are not yet ready to be called projects. Things in here are allowed to be wrong.
          </InView>
        </div>

        <div className="mt-[10vh] grid grid-cols-12 gap-x-6 gap-y-14">
          <InView reveal className="col-span-12 lg:col-span-8">
            <Interference />
          </InView>

          <div className="col-span-12 lg:col-span-4">
            <InView className="mb-4 font-mono text-[10.5px] uppercase tracking-[0.18em] text-fog">
              <ML>Ledger · placeholder entries</ML>
            </InView>
            <ul>
              {LEDGER.map(([id, type, title, status], i) => (
                <InView as="li" reveal key={id} delay={i * 90} className="group border-t border-white/12">
                  <button type="button" className="grid w-full grid-cols-[1fr_auto] gap-3 py-4 text-left" data-cursor="Soon">
                    <span>
                      <span className="flex gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-fog">
                        <span>{id}</span>
                        <span>{type}</span>
                      </span>
                      <span className="mt-1.5 block text-[clamp(1.2rem,1.7vw,1.6rem)] leading-tight tracking-[-0.025em] transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-2">{title}</span>
                      <span className="mt-2 inline-block border border-white/20 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-fog">{status}</span>
                    </span>
                    <Arrow className="mt-1 h-4 w-4 text-fog opacity-0 transition-all duration-500 group-hover:text-bone group-hover:opacity-100" />
                  </button>
                </InView>
              ))}
              <li className="border-t border-white/12 pt-4 font-mono text-[10.5px] uppercase tracking-[0.16em] text-fog">/lab/[experiment] — detail pages, planned</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
