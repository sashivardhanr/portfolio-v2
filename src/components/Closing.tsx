import { useEffect, useRef } from 'react'
import wafer from '../assets/wafer.jpg'
import { Arrow, ChapterHead, Chars, InView, ML, Roll } from './ui'
import { PAGES, PROFILE, goTo, handleChapterClick } from '../lib/site'
import { useClock, useLocalLight, useReducedMotion } from '../lib/hooks'

function Magnetic({ children, href }: { children: React.ReactNode; href: string }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce && ref.current) ref.current.style.transform = ''
  }, [reduce])
  return (
    <a
      ref={ref}
      href={href}
      data-cursor="Write"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse') return
        const el = e.currentTarget
        const r = el.getBoundingClientRect()
        const dx = e.clientX - (r.left + r.width / 2)
        const dy = e.clientY - (r.top + r.height / 2)
        el.style.transform = `translate(${dx * 0.28}px, ${dy * 0.28}px)`
      }}
      onPointerLeave={() => ref.current && (ref.current.style.transform = '')}
      className="magnetic-write group relative grid h-36 w-36 shrink-0 place-items-center rounded-full border border-bone/40 transition-[transform,background-color,color,border-color] duration-500 ease-[var(--ease-expo)] hover:border-bone hover:bg-bone hover:text-ink md:h-44 md:w-44"
    >
      {children}
    </a>
  )
}

export default function Closing() {
  const sec = useRef<HTMLElement>(null)
  useLocalLight(sec)
  const clock = useClock()

  return (
    <section ref={sec} id="contact" tabIndex={-1} aria-label="Closing and contact" className="relative overflow-hidden pt-[16vh]">
      {/* wafer, lit only where the probe passes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img src={wafer} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-[0.22]" style={{ filter: 'grayscale(1) brightness(.8) contrast(1.2)' }} />
        <div className="lit-mask absolute inset-0 mix-blend-screen">
          <img src={wafer} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" style={{ filter: 'grayscale(1) brightness(1.5) contrast(1.3)' }} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/40 to-ink" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-transparent to-transparent" />
      </div>

      <div className="relative px-[4vw] xl:pl-[7vw]">
        <ChapterHead n="07" label="Closing" right="End of transmission" />

        <InView as="h2" className="mt-[10vh] select-none" aria-label="Send a signal.">
          <span className="block font-sans text-[min(27vw,40svh)] font-semibold uppercase leading-[0.8] tracking-[-0.06em]">
            <Chars text="Send" step={70} />
          </span>
          <span className="block pl-[14vw] font-serif text-[min(24vw,36svh)] italic leading-[0.82] tracking-[-0.03em] text-bone/90">
            <Chars text="a signal." delay={300} step={55} />
          </span>
        </InView>

        <div className="mt-[10vh] grid grid-cols-12 items-end gap-x-6 gap-y-12">
          <InView reveal className="col-span-12 md:col-span-4">
            <p className="max-w-[34ch] text-[clamp(1.05rem,1.4vw,1.35rem)] leading-snug text-bone/80">
              Open to conversations about research, odd prototypes, collaborations and things that don't have a name yet.
            </p>
            <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.16em] text-fog">{PROFILE.location}</p>
          </InView>

          <InView reveal delay={120} className="col-span-12 md:col-span-6 md:col-start-5">
            <a href={`mailto:${PROFILE.email}`} data-cursor="Write" className="group inline-block break-all text-[clamp(1.6rem,4.2vw,4.6rem)] font-medium leading-none tracking-[-0.045em]">
              <span className="bg-gradient-to-r from-bone to-bone bg-[length:100%_1px] bg-[position:0_100%] bg-no-repeat pb-2 transition-[background-size] duration-700 ease-[var(--ease-expo)] group-hover:bg-[length:0%_1px]">{PROFILE.email}</span>
            </a>
          </InView>

          <InView reveal delay={200} className="col-span-12 flex justify-start md:col-span-2 md:justify-end">
            <Magnetic href={`mailto:${PROFILE.email}`}>
              <span className="flex flex-col items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em]">
                Write
                <Arrow className="h-5 w-5 transition-transform duration-500 group-hover:rotate-45" />
              </span>
            </Magnetic>
          </InView>
        </div>
      </div>

      {/* ── footer ── */}
      <footer className="relative mt-[18vh] px-[4vw] pb-8 xl:pl-[7vw]">
        <div className="grid grid-cols-12 gap-x-6 gap-y-12 border-t border-white/15 pt-10 font-mono text-[11px] uppercase leading-[2] tracking-[0.16em] text-fog">
          <div className="col-span-12 md:col-span-4">
            <div className="text-bone">{PROFILE.name}</div>
            <div className="mt-1 max-w-[30ch] normal-case leading-snug tracking-normal">{PROFILE.descriptor}. Building at the seam of hardware, software and intelligence.</div>
          </div>

          <nav aria-label="Site map" className="col-span-7 md:col-span-4">
            <div className="mb-2 text-fog/60">Site map</div>
            <ul>
              {PAGES.map((p) => (
                <li key={p.label}>
                  <a
                    href={p.href}
                    onClick={(e) => handleChapterClick(e)}
                    className="roll-host inline-flex items-center gap-3 text-bone/90"
                  >
                    <span className="text-fog/60">{p.n}</span>
                    <Roll>{p.label}</Roll>
                  </a>
                  {p.child && <div className="pl-8 text-[10px] text-fog/50">└ {p.child.label}</div>}
                </li>
              ))}
              <li className="text-fog/50"><span className="text-fog/40">—</span>&nbsp;&nbsp;&nbsp;404 · lost signal</li>
            </ul>
          </nav>

          <div className="col-span-5 md:col-span-2">
            <div className="mb-2 text-fog/60">Elsewhere</div>
            <ul>
              {[...PROFILE.social, { label: 'Email', href: `mailto:${PROFILE.email}` }].map(({ label, href }) => {
                const external = href.startsWith('https:')
                return (
                <li key={label}>
                  <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="roll-host inline-flex min-h-6 items-center gap-1.5 text-bone/90">
                    <Roll>{label}</Roll>
                    {external && <span className="sr-only"> (opens in a new tab)</span>}
                    <Arrow className="h-3 w-3" />
                  </a>
                </li>
                )
              })}
            </ul>
          </div>

          <div className="col-span-12 md:col-span-2 md:text-right">
            <div className="mb-2 text-fog/60">Colophon</div>
            <div className="normal-case leading-snug tracking-normal">
              Inter Tight, Instrument Serif, IBM Plex Mono. Homepage prototype · chapters 01–07.
            </div>
            <button type="button" onClick={() => goTo('#top')} className="roll-host mt-4 inline-flex items-center gap-2 text-bone">
              <Roll>Back to top</Roll>
              <Arrow className="h-3 w-3 -rotate-45" />
            </button>
          </div>
        </div>

        <div className="mt-14 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.18em] text-fog">
          <span>© {new Date().getFullYear()} — {PROFILE.name}</span>
          <span className="hidden sm:inline">Your time {clock}</span>
          <span>Entries are placeholders</span>
        </div>

        <div aria-hidden="true" className="pointer-events-none mt-6 h-[13vw] select-none overflow-hidden">
          <div className="outline-text font-sans text-[19vw] font-semibold uppercase leading-[0.8] tracking-[-0.06em]">{PROFILE.name}</div>
        </div>
      </footer>
    </section>
  )
}
