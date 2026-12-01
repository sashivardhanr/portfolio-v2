import { useEffect, useRef, useState } from 'react'
import pcb from '../assets/pcb.jpg'
import wafer from '../assets/wafer.jpg'
import robot from '../assets/robot.jpg'
import concrete from '../assets/concrete.jpg'
import { Arrow, ChapterHead, InView, ML } from './ui'
import { clamp, useInView } from '../lib/hooks'

// PLACEHOLDER PROJECTS — titles, metadata and imagery are temporary.
const PROJECTS = [
  { title: 'Quiet Firmware', discipline: 'Embedded systems', year: '20XX', role: '[Role]', stack: 'MCU · PCB · C', img: pcb, pos: '30% 50%', line: 'Placeholder — one sentence on the question this project asks.' },
  { title: 'Etched Logic', discipline: 'VLSI & digital design', year: '20XX', role: '[Role]', stack: 'RTL · Layout · Sim', img: wafer, pos: '50% 50%', line: 'Placeholder — what was designed, and what it taught.' },
  { title: 'Hollow Arm', discipline: 'Robotics', year: '20XX', role: '[Role]', stack: 'Control · CAD · Sensors', img: robot, pos: '60% 50%', line: 'Placeholder — a mechanism that is still being understood.' },
  { title: 'Agent Under Glass', discipline: 'Agentic AI', year: '20XX', role: '[Role]', stack: 'Agents · Tools · Eval', img: concrete, pos: '40% 50%', line: 'Placeholder — an agent watched closely while it works.' },
  { title: 'Small Kernel', discipline: 'Operating systems', year: '20XX', role: '[Role]', stack: 'Scheduler · Memory · C', img: pcb, pos: '85% 30%', line: 'Placeholder — the smallest system that still counts as one.' },
]

export default function Work() {
  const [section, visible] = useInView<HTMLElement>({ once: false, margin: '0px' })
  const [hovered, setHovered] = useState<number | null>(null)
  const [inside, setInside] = useState(false)
  const [focused, setFocused] = useState<number | null>(null)
  const [expanded, setExpanded] = useState<number | null>(null)
  const active = hovered ?? focused ?? expanded
  const preview = visible && active !== null && ((inside && hovered !== null) || focused !== null)
  const prev = useRef<HTMLDivElement>(null)
  const rows = useRef<(HTMLButtonElement | null)[]>([])
  const target = useRef({ x: 0, y: 0 })
  const cur = useRef({ x: 0, y: 0 })
  const first = useRef(true)
  const hovering = useRef(false)
  hovering.current = hovered !== null
  const glide = useRef<() => void>(() => {})

  // Original glide: same persistent position, per-frame factor and velocity rotation.
  // Frames are requested only while the preview is still travelling.
  useEffect(() => {
    let raf = 0
    const tick = () => {
      raf = 0
      const c = cur.current
      const t = target.current
      const vx = (t.x - c.x) * 0.13
      c.x += vx
      c.y += (t.y - c.y) * 0.13
      if (prev.current) prev.current.style.transform = `translate3d(${c.x}px,${c.y}px,0) translate(-50%,-50%) rotate(${clamp(vx * 0.3, -9, 9)}deg)`
      if (Math.abs(t.x - c.x) > 0.01 || Math.abs(t.y - c.y) > 0.01) raf = requestAnimationFrame(tick)
    }
    glide.current = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    tick()
    return () => {
      cancelAnimationFrame(raf)
      glide.current = () => {}
    }
  }, [])

  const move = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return
    target.current = { x: e.clientX, y: e.clientY }
    if (first.current) {
      cur.current = { x: e.clientX, y: e.clientY }
      first.current = false
    }
    glide.current()
  }
  const focusRow = (el: HTMLElement) => {
    const r = el.getBoundingClientRect()
    target.current = { x: innerWidth * 0.68, y: r.top + r.height / 2 }
    if (first.current) cur.current = { ...target.current }
    first.current = false
    glide.current()
  }

  // Keep a keyboard preview beside its row if the page scrolls or resizes.
  useEffect(() => {
    if (focused === null) return
    const place = () => {
      const row = rows.current[focused]
      if (row && !hovering.current) focusRow(row)
    }
    addEventListener('scroll', place, { passive: true })
    addEventListener('resize', place)
    return () => {
      removeEventListener('scroll', place)
      removeEventListener('resize', place)
    }
  }, [focused])

  return (
    <section ref={section} id="work" tabIndex={-1} aria-label="Selected work" className="relative isolate overflow-hidden py-[16vh]">
      {/* full-bleed ambient exposure */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {PROJECTS.map((p, i) => (
          <img
            key={i}
            src={p.img}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-all duration-[1400ms] ease-[var(--ease-expo)]"
            style={{ opacity: active === i ? 0.3 : 0, transform: active === i ? 'scale(1)' : 'scale(1.1)', objectPosition: p.pos, filter: 'grayscale(1) contrast(1.15)' }}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-ink via-transparent to-ink" />
      </div>

      <div className="px-[4vw] xl:pl-[7vw]">
        <ChapterHead n="03" label="Selected work" right="Placeholder exhibition · 05 exhibits" />

        <div className="mb-[9vh] mt-10 grid grid-cols-12 gap-x-4 gap-y-6">
          <InView as="p" className="col-span-12 max-w-[34ch] text-[clamp(1.05rem,1.5vw,1.45rem)] leading-snug text-bone/80 md:col-span-4 md:col-start-1">
            <ML className="block">A digital exhibition, not a grid.</ML>
            <ML className="block text-fog" delay={90}>
              <span className="only-fine">Move through the index. Each title opens an exhibit.</span>
              <span className="only-coarse">Tap a title to open its exhibit.</span>
              <span className="sr-only"> With a keyboard, focus a title to preview it and press Enter for its details.</span>
            </ML>
          </InView>
          <p className="col-span-12 font-mono text-[10.5px] uppercase leading-relaxed tracking-[0.16em] text-fog md:col-span-3 md:col-start-10 md:text-right">
            All titles, images and metadata<br />below are temporary placeholders
          </p>
        </div>
      </div>

      <ul
        onPointerEnter={() => setInside(true)}
        onPointerLeave={() => {
          setInside(false)
          setHovered(null)
        }}
        onPointerMove={move}
        className="relative z-20"
      >
        {PROJECTS.map((p, i) => {
          const open = expanded === i
          const current = active === i
          return (
            <InView as="li" key={p.title} delay={i * 70} reveal className={`border-t border-white/12 transition-opacity duration-700 last:border-b ${active !== null && !current ? 'opacity-[0.28]' : ''}`}>
              <button
                ref={(el) => {
                  rows.current[i] = el
                }}
                type="button"
                aria-label={p.title}
                aria-describedby={`project-summary-${i}`}
                aria-expanded={open}
                aria-controls={`project-exhibit-${i}`}
                onPointerEnter={(e) => e.pointerType !== 'touch' && setHovered(i)}
                onFocus={(e) => {
                  // Keyboard focus previews beside the row; pointer focus leaves the pointer in charge.
                  if (!e.currentTarget.matches(':focus-visible')) return
                  setFocused(i)
                  focusRow(e.currentTarget)
                }}
                onBlur={() => setFocused(null)}
                onClick={() => setExpanded((previous) => previous === i ? null : i)}
                data-cursor="View"
                className="group grid w-full grid-cols-[2.4rem_1fr_auto] items-baseline gap-x-3 px-[4vw] py-5 text-left focus-visible:outline-offset-[-3px] md:grid-cols-[6rem_1fr_15rem_3rem] md:py-7 xl:pl-[7vw]"
              >
                <span className="font-mono text-[11px] tracking-[0.16em] text-fog">0{i + 1}</span>
                <span className={`block text-[clamp(2.5rem,8.6vw,10.5rem)] font-medium leading-[0.95] tracking-[-0.05em] transition-transform duration-700 ease-[var(--ease-expo)] ${current ? 'translate-x-[1.6vw]' : ''}`}>
                  {p.title}
                </span>
                <span className="hidden font-mono text-[10.5px] uppercase leading-[1.8] tracking-[0.16em] text-fog md:block">
                  {p.discipline}
                  <br />
                  {p.year} · <span className="text-ember/90">Placeholder</span>
                </span>
                <span className={`justify-self-end text-bone transition-all duration-500 ${current ? 'rotate-0 opacity-100' : '-translate-x-2 translate-y-2 opacity-30'}`}>
                  <Arrow className={`h-5 w-5 transition-transform duration-500 ${open ? 'rotate-90' : ''}`} />
                </span>
              </button>

              <span id={`project-summary-${i}`} className="sr-only">{p.discipline}, {p.year}. {p.stack}. Placeholder exhibit.</span>
              <div id={`project-exhibit-${i}`} inert={!open} onPointerEnter={() => setHovered(null)} className="grid transition-[grid-template-rows] duration-700 ease-[var(--ease-expo)]" style={{ gridTemplateRows: open ? '1fr' : '0fr' }}>
                  <div className="overflow-hidden">
                    <div className="px-[4vw] pb-8 xl:pl-[7vw]">
                      <div className="aspect-[16/10] overflow-hidden bg-char">
                        <img src={p.img} alt={`Placeholder image for ${p.title}`} loading="lazy" decoding="async" className="h-full w-full object-cover brightness-90" style={{ objectPosition: p.pos }} />
                      </div>
                      <p className="mt-4 text-[15px] leading-snug text-bone/80">{p.line}</p>
                      <dl className="mt-4 grid grid-cols-2 gap-y-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-fog">
                        <div><dt className="text-fog/60">Discipline</dt><dd className="text-bone">{p.discipline}</dd></div>
                        <div><dt className="text-fog/60">Year</dt><dd className="text-bone">{p.year}</dd></div>
                        <div><dt className="text-fog/60">Role</dt><dd className="text-bone">{p.role}</dd></div>
                        <div><dt className="text-fog/60">Stack</dt><dd className="text-bone">{p.stack}</dd></div>
                      </dl>
                    </div>
                  </div>
                </div>
            </InView>
          )
        })}
      </ul>

      <div className="mt-10 flex items-center justify-between px-[4vw] font-mono text-[11px] uppercase tracking-[0.18em] text-fog xl:pl-[7vw]">
        <span>/work — full archive, planned</span>
        <span className="text-bone">Project detail pages → /work/[project]</span>
      </div>

      {/* cursor-responsive preview (pointer devices) */}
      <div
          ref={prev}
          aria-hidden="true"
          className="project-floater pointer-events-none fixed left-0 top-0 z-30 w-[min(24vw,400px)] min-w-[240px]"
          style={{ opacity: preview ? 1 : 0, transition: 'opacity .5s' }}
        >
          <div
            className="relative aspect-[4/5] overflow-hidden bg-char shadow-[0_30px_80px_rgba(0,0,0,.7)] transition-[clip-path] duration-[900ms] ease-[var(--ease-expo)]"
            style={{ clipPath: preview ? 'inset(0 0 0 0)' : 'inset(50% 40% 50% 40%)' }}
          >
            {PROJECTS.map((p, i) => (
              <img key={i} src={p.img} alt="" className="absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-[var(--ease-expo)]" style={{ opacity: active === i ? 1 : 0, transform: active === i ? 'scale(1)' : 'scale(1.15)', objectPosition: p.pos, filter: 'contrast(1.1) brightness(.95)' }} />
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-ink/20" />
            <div className="absolute inset-x-3 bottom-3 flex items-end justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-bone">
              <span>{active !== null ? `Exhibit 0${active + 1}` : ''}</span>
              <span className="text-bone/60">{active !== null ? PROJECTS[active].stack : ''}</span>
            </div>
            <span className="absolute left-3 top-3 border border-bone/40 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-bone/80">Placeholder</span>
          </div>
      </div>
    </section>
  )
}
