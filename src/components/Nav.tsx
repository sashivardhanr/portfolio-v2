import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { CHAPTERS, PAGES, PROFILE, focusChapter, goTo, handleChapterClick } from '../lib/site'
import { useClock } from '../lib/hooks'
import { ML, Roll } from './ui'

const LINKS = PAGES.filter((p) => ['Work', 'Lab', 'Journal'].includes(p.label))

export default function Nav({ active, open, setOpen }: { active: string; open: boolean; setOpen: (open: boolean) => void }) {
  const [hidden, setHidden] = useState(false)
  const [solid, setSolid] = useState(false)
  const clock = useClock()
  const last = useRef(0)
  const dialog = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)
  const destination = useRef<(() => void) | null>(null)

  useEffect(() => {
    const onScroll = () => {
      const y = scrollY
      setSolid(y > 40)
      if (y > 160 && y > last.current + 6) setHidden(true)
      else if (y < last.current - 6 || y < 160) setHidden(false)
      last.current = y
    }
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])

  useLayoutEffect(() => {
    if (!open) {
      if (wasOpen.current) {
        wasOpen.current = false
        const navigate = destination.current
        destination.current = null
        if (navigate) navigate()
        else toggle.current?.focus({ preventScroll: true })
      }
      return
    }

    wasOpen.current = true
    const root = document.documentElement
    const overflow = root.style.overflow
    root.style.overflow = 'hidden'
    if (menu.current) menu.current.scrollTop = 0
    // The close control is inside the dialog and visible even during the opening wipe.
    toggle.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
      }
      if (e.key !== 'Tab') return
      const first = toggle.current
      const links = menu.current?.querySelectorAll<HTMLAnchorElement>('a[href]')
      const last = links?.[links.length - 1] ?? first
      if (e.shiftKey ? document.activeElement === first : document.activeElement === last) {
        e.preventDefault()
        const next = e.shiftKey ? last : first
        next?.focus()
      }
    }
    const keepFocus = (e: FocusEvent) => {
      if (e.target instanceof Node && !dialog.current?.contains(e.target)) toggle.current?.focus({ preventScroll: true })
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('focusin', keepFocus)
    return () => {
      root.style.overflow = overflow
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('focusin', keepFocus)
    }
  }, [open, setOpen])

  useLayoutEffect(() => focusChapter(location.hash), [])
  useEffect(() => {
    const historyChanged = () => {
      if (open) {
        if (location.hash) destination.current = () => focusChapter(location.hash)
        setOpen(false)
      } else if (location.hash) focusChapter(location.hash)
    }
    addEventListener('popstate', historyChanged)
    return () => removeEventListener('popstate', historyChanged)
  }, [open, setOpen])

  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    handleChapterClick(e, (href) => {
      if (!open) goTo(href)
      else {
        destination.current = () => goTo(href)
        setOpen(false)
      }
    })
  }
  const chapter = CHAPTERS.find((c) => c.id === active)

  return (
    <div ref={dialog} role={open ? 'dialog' : undefined} aria-modal={open || undefined} aria-label={open ? 'Site index' : undefined}>
      <header
        className={`fixed inset-x-0 top-0 z-[70] text-bone transition-transform duration-700 ease-[var(--ease-expo)] focus-within:translate-y-0 ${hidden && !open ? '-translate-y-full' : ''}`}
      >
        <div className={`pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-ink/80 to-transparent transition-opacity duration-500 ${solid && !open ? 'opacity-100' : 'opacity-0'}`} />
        <nav aria-label="Primary" className="flex items-center justify-between px-[4vw] py-5 font-mono text-[11px] uppercase tracking-[0.18em]">
          {active !== 'top' && <>
            <a href="#top" onClick={go} inert={open} className="roll-host flex items-center gap-3" aria-label={`${PROFILE.wordmark}, ${PROFILE.name} — home`}>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                <rect x="2.5" y="2.5" width="19" height="19" />
                <path d="M2.5 21.5L21.5 2.5" />
                <circle cx="16.5" cy="16.5" r="1.6" fill="currentColor" stroke="none" />
              </svg>
              <Roll>{PROFILE.wordmark}</Roll>
            </a>

            <div className="hidden items-center gap-3 text-fog lg:flex" aria-hidden="true">
              <span className="blink inline-block h-1.5 w-1.5 rounded-full bg-ember" />
              <span>Your time {clock}</span>
              <span className="text-fog/50">/</span>
              <span className="text-bone">{chapter ? `${chapter.n} ${chapter.label}` : ''}</span>
            </div>
          </>}

          <div className={`flex items-center gap-8 ${active === 'top' ? 'ml-auto' : ''}`}>
            <ul inert={open} className="hidden items-center gap-8 md:flex">
              {LINKS.map((l) => (
                <li key={l.label}>
                  <a href={l.href} onClick={go} className="roll-host block">
                    <Roll>{l.label}</Roll>
                  </a>
                </li>
              ))}
            </ul>
            <button
              ref={toggle}
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls="menu"
              aria-haspopup="dialog"
              className="roll-host relative flex items-center gap-3 before:absolute before:-inset-2"
            >
              <Roll>{open ? 'Close' : 'Menu'}</Roll>
              <span className="relative block h-3 w-5" aria-hidden="true">
                <span className={`absolute left-0 h-px w-full bg-current transition-all duration-700 ease-[var(--ease-expo)] ${open ? 'top-1.5 rotate-45' : 'top-0.5'}`} />
                <span className={`absolute left-0 h-px w-full bg-current transition-all duration-700 ease-[var(--ease-expo)] ${open ? 'top-1.5 -rotate-45' : 'top-2.5'}`} />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Full index — accommodates the complete future site architecture */}
      <div ref={menu} id="menu" data-open={open} data-in={open} aria-hidden={!open} inert={!open} className="menu fixed inset-0 z-[60] overflow-y-auto overscroll-contain scroll-pt-24 bg-[#080808] text-bone">
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,.8)_1px,transparent_1px)] [background-size:100%_96px]" />
        <div className="relative mx-auto grid min-h-full grid-cols-12 gap-x-4 px-[4vw] pb-10 pt-28 md:pt-32">
          <div className="col-span-12 mb-10 font-mono text-[11px] uppercase leading-relaxed tracking-[0.18em] text-fog md:col-span-3 md:mb-0">
            <ML>Index</ML>
            <p className="mt-4 max-w-[26ch] normal-case tracking-normal">
              <span className="mask block"><span className="mi" style={{ '--d': 120 } as React.CSSProperties}>One page is built. The rest of the site is mapped here so the structure is already visible.</span></span>
            </p>
            <div className="mt-10 hidden md:block">
              <ML>/404 — lost signal, planned</ML>
            </div>
          </div>

          <ol className="col-span-12 md:col-span-9">
            {PAGES.map((p, i) => (
              <li key={p.label} className="border-t border-white/10 py-3 md:py-4">
                <a
                  href={p.href}
                  onClick={go}
                  className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-3 md:grid-cols-[4rem_1fr_auto]"
                >
                  <span className="font-mono text-[11px] tracking-[0.18em] text-fog">{p.n}</span>
                  <span className="block overflow-hidden">
                    <span className="mi block text-[clamp(2.4rem,7.4vw,6.5rem)] font-medium leading-[1] tracking-[-0.04em] transition-all duration-700 ease-[var(--ease-expo)] group-hover:translate-x-[1.2vw] group-hover:italic group-hover:text-bone/70 group-focus-visible:translate-x-[1.2vw]" style={{ '--d': 200 + i * 70 } as React.CSSProperties}>
                      <span className="group-hover:font-serif">{p.label}</span>
                    </span>
                  </span>
                  <span className="font-mono text-[11px] tracking-[0.12em] text-fog">{p.route}</span>
                </a>
                {p.child && (
                  <div className="grid grid-cols-[2.5rem_1fr_auto] gap-x-3 pt-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-fog/60 md:grid-cols-[4rem_1fr_auto]">
                    <span />
                    <span>└ {p.child.label} <span className="ml-2 border border-white/15 px-1.5 py-0.5 text-[9px]">planned</span></span>
                    <span className="normal-case tracking-normal">{p.child.route}</span>
                  </div>
                )}
              </li>
            ))}
          </ol>

          <div className="col-span-12 mt-12 flex flex-wrap items-end justify-between gap-6 border-t border-white/10 pt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-fog">
            <span>{PROFILE.name} — {PROFILE.location}</span>
            <span>Your time {clock}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export function Rail({ active, inert }: { active: string; inert: boolean }) {
  return (
    <aside aria-label="Chapters" inert={inert} className="fixed left-[1.2vw] top-1/2 z-40 hidden -translate-y-1/2 text-bone mix-blend-difference xl:block">
      <ol className="flex flex-col gap-3">
        {CHAPTERS.map((c) => {
          const on = c.id === active
          return (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                onClick={(e) => handleChapterClick(e)}
                aria-label={`Chapter ${c.n}: ${c.label}`}
                aria-current={on ? 'true' : undefined}
                className="group relative flex items-center gap-3 py-0.5 font-mono text-[10px] tracking-[0.18em] before:absolute before:-inset-y-1.5 before:inset-x-0"
              >
                <span className={`block h-px bg-current transition-all duration-700 ease-[var(--ease-expo)] ${on ? 'w-7 opacity-100' : 'w-3 opacity-40 group-hover:w-5 group-hover:opacity-80'}`} />
                <span className={`transition-all duration-500 ${on ? 'translate-x-0 opacity-100' : '-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-70'}`}>{c.n}</span>
              </a>
            </li>
          )
        })}
      </ol>
    </aside>
  )
}
