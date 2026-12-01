import { useLayoutEffect, useRef } from 'react'
import { curtainDuration, greetings, liftCurtain, type Variant } from '../lib/entrance'
import './entrance.css'

export default function Entrance({ variant, release, finish }: {
  variant: Variant; release: () => void; finish: () => void
}) {
  const sheet = useRef<HTMLDivElement>(null)
  const lip = useRef<SVGSVGElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const skip = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    const word = label.current!
    const sequence = greetings[variant]
    const start = performance.now()
    const root = document.documentElement
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const refined = variant === 'refined'
    const total = sequence.reduce((sum, entry) => sum + entry[2], curtainDuration(variant))
    let animations: Animation[] = []
    let alive = true
    let frame = 0
    let index = -1
    const done = () => { if (alive) finish() }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); done() }
    }
    const onVisibility = () => { if (document.hidden) done() }
    const onPreference = () => { if (reduced.matches) done() }
    root.classList.add('entrance-active')
    skip.current?.focus({ preventScroll: true })
    // Freeze the Latin face for this run, including when the page font arrives late.
    if (!refined && document.fonts?.check('48px "Instrument Serif"') &&
        Array.from(document.fonts).some(f => f.family.includes('Instrument Serif') && f.status === 'loaded' && f.style === 'normal')) {
      word.style.setProperty('--entrance-latin', '"Instrument Serif"')
    }

    function tick(now: number) {
      let elapsed = now - start
      for (let i = 0; i < sequence.length; i++) {
        const [text, lang, duration] = sequence[i]
        if (elapsed < duration) {
          if (i !== index) {
            word.textContent = text
            word.lang = lang
            word.dir = lang === 'ar' ? 'rtl' : 'ltr'
            index = i
          }
          const final = i === sequence.length - 1
          const fade = refined ? 18 : 45
          const attack = i ? elapsed / fade : 1
          const decay = refined && final ? 1 : (duration - elapsed) / fade
          word.style.opacity = String(Math.max(0, Math.min(1, attack, decay)))
          frame = requestAnimationFrame(tick)
          return
        }
        elapsed -= duration
      }
      word.style.opacity = refined ? '1' : '0'
      release()
      try {
        animations = liftCurtain(sheet.current!, lip.current!, variant)
        if (refined) animations.push(word.animate([{ opacity: 1 }, { opacity: 0 }],
          { duration: 100, easing: 'ease-out', fill: 'forwards' }))
        Promise.all(animations.map(a => a.finished)).then(done, done)
      } catch { done() }
    }
    const timeout = window.setTimeout(done, total + 250)
    document.addEventListener('keydown', onKey)
    document.addEventListener('visibilitychange', onVisibility)
    document.addEventListener('freeze', done)
    reduced.addEventListener('change', onPreference)
    window.addEventListener('pagehide', done)
    window.addEventListener('pageshow', restored)
    function restored(event: PageTransitionEvent) { if (event.persisted) done() }
    if (document.hidden || reduced.matches) done()
    else tick(start)
    return () => {
      alive = false
      cancelAnimationFrame(frame)
      animations.forEach(a => a.cancel())
      clearTimeout(timeout)
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('visibilitychange', onVisibility)
      document.removeEventListener('freeze', done)
      reduced.removeEventListener('change', onPreference)
      window.removeEventListener('pagehide', done)
      window.removeEventListener('pageshow', restored)
      root.classList.remove('entrance-active')
    }
  }, [variant, release, finish])

  return <div className="entrance" data-variant={variant} role="dialog" aria-modal="true" aria-label="Welcome">
    <div className="entrance-sheet" ref={sheet}>
      <svg ref={lip} className="entrance-lip" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H100V2Q50 198 0 2Z" fill="currentColor" />
      </svg>
      <span aria-hidden="true" className="entrance-word" ref={label} lang="en">Hello</span>
      <button type="button" className="entrance-skip" ref={skip} onClick={finish}>Skip intro</button>
    </div>
  </div>
}
