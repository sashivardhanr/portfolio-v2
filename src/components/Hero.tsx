import { useEffect, useRef, useState } from 'react'
import silhouette from '../assets/silhouette.jpg'
import { Chars, ML } from './ui'
import { useLocalLight } from '../lib/hooks'
import { PROFILE } from '../lib/site'

export default function Hero() {
  const [ready, setReady] = useState(false)
  const hero = useRef<HTMLElement>(null)
  const fig = useRef<HTMLDivElement>(null)
  useLocalLight(fig, hero)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 150)
    return () => clearTimeout(t)
  }, [])

  return (
    <section ref={hero} id="top" tabIndex={-1} aria-label="Identity" data-in={ready} className="relative h-[100svh] min-h-[640px] w-full overflow-hidden">
      {/* ── atmosphere: placeholder silhouette, two exposures. The second is only exposed under the probe ── */}
      <div
        ref={fig}
        className="hero-figure absolute bottom-0 top-0 left-1/2 aspect-[2/3] h-full -translate-x-1/2 md:left-[58%]"
        style={{ transform: 'translate3d(calc(-50% + var(--nx, 0) * -16px), calc(var(--ny, 0) * -10px + var(--rt, 0px) * -0.2), 0)' }}
      >
        <div className="fig-mask absolute inset-0">
          <img src={silhouette} alt="" className="img-in h-full w-full object-cover" style={{ filter: 'brightness(0.62) contrast(1.15)' }} />
        </div>
        <div className="lit-mask absolute inset-0 mix-blend-screen">
          <div className="fig-mask absolute inset-0">
            <img src={silhouette} alt="Placeholder: a deeply shadowed human silhouette, to be replaced with a personal photograph" className="img-in h-full w-full object-cover" style={{ filter: 'brightness(2.9) contrast(1.45)' }} />
          </div>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_75%_at_60%_46%,transparent_30%,rgba(6,6,6,0.85)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[30svh] bg-gradient-to-t from-ink via-ink/60 to-transparent" />

      {/* measuring marks */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
        <div className="absolute left-[1.4vw] top-[22%] bottom-[22%] w-2 opacity-30 [background:repeating-linear-gradient(to_bottom,#ebe8e1_0_1px,transparent_1px_14px)]" />
        <div className="absolute right-[1.4vw] top-[22%] bottom-[22%] w-2 opacity-30 [background:repeating-linear-gradient(to_bottom,#ebe8e1_0_1px,transparent_1px_14px)]" />
        <span className="absolute left-[4vw] top-24 h-3 w-3 border-l border-t border-bone/40" />
        <span className="absolute right-[4vw] top-24 h-3 w-3 border-r border-t border-bone/40" />
      </div>

      {/* ── identity typography ── */}
      <h1 aria-label="Signals and Systems" className="hero-identity pointer-events-none absolute inset-0 select-none text-bone mix-blend-difference">
        <span
          className="absolute left-[2.6vw] top-[12svh] block font-sans text-[min(21.5vw,34svh)] font-semibold uppercase leading-[0.8] tracking-[-0.055em]"
          style={{ transform: 'translate3d(calc(var(--nx, 0) * 10px), 0, 0)' }}
        >
          <Chars text="Signals" delay={350} step={55} />
        </span>
        <span
          className="absolute bottom-[14svh] right-[2.6vw] block font-serif text-[min(25vw,40svh)] italic leading-[0.8] tracking-[-0.03em]"
          style={{ transform: 'translate3d(calc(var(--nx, 0) * 22px), 0, 0)' }}
        >
          <Chars text="& Systems" delay={800} step={55} />
        </span>
      </h1>

      {/* gap copy */}
      <div className="absolute left-[4vw] top-[49svh] hidden max-w-[24ch] font-mono text-[11px] uppercase leading-[1.7] tracking-[0.14em] text-bone/70 md:block">
        <span className="mb-4 block h-px w-10 bg-bone/50" />
        <ML delay={1500} className="block">Electronics, intelligence</ML>
        <ML delay={1580} className="block">and the systems between.</ML>
      </div>

      {/* bottom bar */}
      <div className="absolute inset-x-[4vw] bottom-6 grid grid-cols-[1fr_auto] items-end gap-4 font-mono text-[10.5px] uppercase tracking-[0.16em] md:bottom-8 md:grid-cols-12">
        <div className="md:col-span-4">
          <div className="rv text-bone" data-in={ready} style={{ '--d': 1700 } as React.CSSProperties}>
            {PROFILE.name}
          </div>
          <div className="rv mt-1.5 max-w-[34ch] normal-case leading-snug tracking-normal text-fog" data-in={ready} style={{ '--d': 1800 } as React.CSSProperties}>
            {PROFILE.descriptor}
          </div>
        </div>
        <div className="rv hidden text-center text-fog md:col-span-4 md:block" data-in={ready} style={{ '--d': 2000 } as React.CSSProperties}>
          <span className="only-fine">Move the probe — the dark is not empty</span>
          <span className="only-coarse">Drag a finger — the dark is not empty</span>
        </div>
        <div className="rv flex items-end justify-end gap-4 md:col-span-4" data-in={ready} style={{ '--d': 2100 } as React.CSSProperties}>
          <span className="text-fog">Scroll</span>
          <span className="cue" aria-hidden="true" />
        </div>
      </div>

      <p className="absolute right-[1.2vw] top-1/2 hidden -translate-y-1/2 font-mono text-[9.5px] uppercase tracking-[0.2em] text-fog/70 [writing-mode:vertical-rl] md:block">
        Fig. 01 — silhouette · placeholder · replace src/assets/silhouette.jpg
      </p>
    </section>
  )
}
