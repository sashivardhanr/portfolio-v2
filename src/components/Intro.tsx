import { useEffect, useMemo, useRef } from 'react'
import pcb from '../assets/pcb.jpg'
import { ChapterHead, InView, ML } from './ui'
import { clamp } from '../lib/hooks'

const STATEMENT =
  "I understand things by building small, stubborn versions of them: a *circuit*, a *scheduler*, a *robot* that almost works, an *agent* that decides for itself."

/** Words ignite as the paragraph travels through the viewport. Natural scroll, no hijacking. */
function ScrollWords({ text }: { text: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const tokens = useMemo(() => text.split(' ').map((w) => ({ w: w.replace(/\*/g, ''), em: w.includes('*') })), [text])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const words = [...el.querySelectorAll<HTMLElement>('[data-w]')]
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let previous = -1
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = innerHeight
      const p = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.35), 0, 1)
      if (p === previous) return
      previous = p
      const n = words.length
      words.forEach((w, i) => {
        const k = clamp((p * 1.35 - i / n) * 6, 0, 1)
        w.style.opacity = (0.13 + 0.87 * k).toFixed(3)
      })
    }
    const cancel = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }
    const onScroll = () => {
      if (visible && !reduce.matches && !document.hidden && !raf) raf = requestAnimationFrame(update)
    }
    const sync = () => {
      cancel()
      onScroll()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(el)
    reduce.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => {
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
      observer.disconnect()
      reduce.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      cancel()
    }
  }, [])

  return (
    <h2 ref={ref} className="font-sans text-[clamp(2.1rem,6.1vw,7.4rem)] font-medium leading-[1.02] tracking-[-0.045em] text-bone" aria-label={text.replace(/\*/g, '')}>
      {tokens.map((t, i) => (
        <span key={i} aria-hidden="true">
          <span data-w className={`inline-block opacity-[0.13] ${t.em ? 'font-serif text-[1.1em] italic tracking-[-0.02em]' : ''}`}>
            {t.w}
          </span>{' '}
        </span>
      ))}
    </h2>
  )
}

const METHOD = [
  ['Constrain', 'Start from the physical limit: power, bandwidth, time, the size of the board.'],
  ['Draw', 'Sketch it, schematic it, model it. A drawing is a cheap prototype.'],
  ['Break', 'Push it past the datasheet on purpose and watch where it gives.'],
  ['Record', 'Write down what failed. The notes outlive the build.'],
]

const FIELDS = ['Embedded systems', 'Electronics', 'VLSI', 'Robotics', 'Artificial intelligence', 'Agentic AI', 'Software engineering', 'Operating systems', 'CAD', 'Research', 'Entrepreneurship']

export default function Intro() {
  return (
    <section id="intro" tabIndex={-1} aria-label="Introduction" className="relative px-[4vw] pb-[16vh] pt-[22vh] xl:pl-[7vw]">
      <ChapterHead n="02" label="Introduction" right="Draft copy" />

      <div className="mt-[10vh] grid grid-cols-12 gap-x-4">
        <InView as="p" className="col-span-12 mb-8 font-mono text-[11px] uppercase leading-relaxed tracking-[0.18em] text-fog md:col-span-2 md:mb-0">
          <ML>An approach,</ML>
          <ML delay={80}>not a résumé</ML>
        </InView>
        <div className="col-span-12 md:col-span-10 md:pl-[3vw]">
          <ScrollWords text={STATEMENT} />
        </div>
      </div>

      <div className="mt-[16vh] grid grid-cols-12 items-start gap-x-4 gap-y-14">
        {/* figure */}
        <figure className="col-span-8 md:col-span-3 md:col-start-1">
          <InView className="imgrev relative aspect-[3/4] overflow-hidden bg-char" data-cursor="Placeholder">
            <img src={pcb} alt="Placeholder macro photograph of a circuit board" loading="lazy" decoding="async" className="h-full w-full object-cover object-[28%_50%] brightness-[0.8] contrast-[1.1]" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
          </InView>
          <figcaption className="mt-3 font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-fog">
            Fig. 02 — placeholder macro<br />Personal photography, used sparingly
          </figcaption>
        </figure>

        {/* paragraph */}
        <InView reveal className="col-span-12 md:col-span-4 md:col-start-5 md:mt-[14vh]">
          <p className="text-[clamp(1.05rem,1.45vw,1.4rem)] leading-[1.5] text-bone/80">
            Electronics and communication gave me a vocabulary: signal, noise, bandwidth, latency. I keep carrying it into other rooms. A kernel has a bandwidth. An agent has noise. A robot is a signal chain with a body.
          </p>
          <p className="mt-6 max-w-[40ch] text-[clamp(.95rem,1.1vw,1.05rem)] leading-[1.6] text-fog">
            The interesting work happens where one field has to explain itself to another, and the translation is imperfect.
          </p>
        </InView>

        {/* method */}
        <InView className="col-span-12 md:col-span-3 md:col-start-10 md:mt-[4vh]">
          <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-fog">
            <ML>How I build</ML>
          </div>
          <ol>
            {METHOD.map(([t, d], i) => (
              <li key={t} className="rv group border-t border-white/12 py-4" style={{ '--d': 150 + i * 120 } as React.CSSProperties}>
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-[10.5px] text-fog">0{i + 1}</span>
                  <span className="text-2xl font-medium tracking-[-0.03em] transition-all duration-500 group-hover:translate-x-2 group-hover:font-serif group-hover:italic">{t}</span>
                </div>
                <p className="mt-2 pl-9 text-sm leading-relaxed text-fog">{d}</p>
              </li>
            ))}
          </ol>
        </InView>
      </div>

      {/* territory */}
      <div className="mt-[18vh]">
        <InView className="mb-6 font-mono text-[11px] uppercase tracking-[0.18em] text-fog">
          <ML>Territory — currently wandering through</ML>
        </InView>
        <InView as="ul" className="flex flex-wrap items-baseline gap-x-[1.2vw] gap-y-1 text-[clamp(1.7rem,4.3vw,5.2rem)] font-medium leading-[1.08] tracking-[-0.04em]">
          {FIELDS.map((f, i) => (
            <li key={f} className="rv flex items-baseline gap-[1.2vw] text-fog transition-colors duration-500 hover:text-bone [&:hover_span[aria-hidden]]:text-bone/60" style={{ '--d': i * 50 } as React.CSSProperties}>
              <span>{f}</span>
              <span className="font-serif text-[0.7em] italic text-[#3d3c38] transition-colors duration-500" aria-hidden="true">/</span>
            </li>
          ))}
        </InView>
      </div>
    </section>
  )
}
