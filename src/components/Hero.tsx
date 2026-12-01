import { useEffect, useRef, useState } from 'react'
import portrait from '../assets/sashi-portrait.jpg'
import { useLocalLight } from '../lib/hooks'
import { PROFILE } from '../lib/site'

export default function Hero({ released }: { released: boolean }) {
  const [ready, setReady] = useState(false)
  const hero = useRef<HTMLElement>(null)
  const fig = useRef<HTMLDivElement>(null)
  useLocalLight(fig, hero)
  useEffect(() => {
    if (!released) return
    const t = setTimeout(() => setReady(true), 150)
    return () => clearTimeout(t)
  }, [released])

  return (
    <section ref={hero} id="top" tabIndex={-1} aria-label="Identity" data-in={ready} className="relative h-[100svh] min-h-[640px] w-full overflow-hidden">
      {/* ── atmosphere: one portrait, with a second exposure under the Probe ── */}
      <div
        ref={fig}
        className="hero-figure absolute bottom-0 top-0 left-1/2 aspect-[2/3] h-full"
        style={{ transform: 'translate3d(calc(-50% + var(--nx, 0) * -16px), calc(var(--ny, 0) * -10px + var(--rt, 0px) * -0.2), 0)' }}
      >
        <div className="fig-mask absolute inset-0">
          <img src={portrait} alt={`Portrait of ${PROFILE.name}`} className="img-in h-full w-full object-cover" style={{ filter: 'brightness(0.62) contrast(1.15)' }} />
        </div>
        <div className="lit-mask absolute inset-0 mix-blend-screen">
          <div className="fig-mask absolute inset-0">
            <img src={portrait} alt="" className="img-in h-full w-full object-cover" style={{ filter: 'brightness(1.25) contrast(1.08)' }} />
          </div>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_75%_at_60%_46%,transparent_30%,rgba(6,6,6,0.85)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[30svh] bg-gradient-to-t from-ink via-ink/60 to-transparent" />

      <h1 aria-label={PROFILE.name} className="hero-name pointer-events-none absolute inset-x-0 bottom-[14svh] select-none text-bone mix-blend-difference">
        <span className="rv block" data-in={ready} style={{ '--d': 350 } as React.CSSProperties}>
          <span className="hero-name-track" aria-hidden="true">
            {[0, 1].map(copy => (
              <span className="hero-name-run" key={copy}>
                {[0, 1, 2].map(i => (
                  <span className="hero-name-item" key={i}>
                    <span className="font-sans font-semibold">Sashi</span>{' '}
                    <i className="font-serif font-normal">Vardhan</i>
                  </span>
                ))}
              </span>
            ))}
          </span>
        </span>
      </h1>

      {/* bottom bar */}
      <div className="absolute inset-x-[4vw] bottom-6 grid grid-cols-[1fr_auto] items-end gap-4 font-mono text-[10.5px] uppercase tracking-[0.16em] md:bottom-8 md:grid-cols-12">
        <div className="md:col-span-4">
          <div className="rv max-w-[34ch] normal-case leading-snug tracking-normal text-fog" data-in={ready} style={{ '--d': 1800 } as React.CSSProperties}>
            {PROFILE.descriptor}
          </div>
        </div>
        <div className="rv flex items-end justify-end gap-4 md:col-span-4 md:col-start-9" data-in={ready} style={{ '--d': 2100 } as React.CSSProperties}>
          <span className="text-fog">Scroll</span>
          <span className="cue" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}
