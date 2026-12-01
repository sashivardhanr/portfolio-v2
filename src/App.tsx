import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import Probe from './components/Probe'
import Nav, { Rail } from './components/Nav'
import Hero from './components/Hero'
import Intro from './components/Intro'
import Work from './components/Work'
import Explore from './components/Explore'
import Lab from './components/Lab'
import Journal from './components/Journal'
import Closing from './components/Closing'
import { CHAPTERS, handleChapterClick } from './lib/site'
import { useActiveChapter } from './lib/hooks'

import Entrance from './components/Entrance'
import type { Variant } from './lib/entrance'

const IDS = CHAPTERS.map((c) => c.id)

export default function App({ entrance }: { entrance: Variant | null }) {
  const [phase, setPhase] = useState(entrance ? 'covered' : 'open')
  const release = useCallback(() => setPhase('lifting'), [])
  const finish = useCallback(() => setPhase('open'), [])
  const focusAfter = useRef(Boolean(entrance))
  useLayoutEffect(() => {
    if (phase === 'open' && focusAfter.current) {
      focusAfter.current = false
      document.getElementById('top')?.focus({ preventScroll: true })
    }
  }, [phase])
  const active = useActiveChapter(IDS)
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <>
      <div inert={phase !== 'open'} style={phase === 'covered' ? { visibility: 'hidden' } : undefined}>
        <a href="#intro" onClick={(e) => handleChapterClick(e)} inert={menuOpen} className="fixed left-4 top-4 z-[100] -translate-y-20 bg-bone px-3 py-2 font-mono text-xs uppercase tracking-widest text-ink focus:translate-y-0">
          Skip to content
        </a>
        <Probe />
        <Nav active={active} open={menuOpen} setOpen={setMenuOpen} />
        <Rail active={active} inert={menuOpen} />
        <main inert={menuOpen} className="relative z-10">
          <Hero released={phase !== 'covered'} />
          <Intro />
          <Work />
          <Explore />
          <Lab />
          <Journal />
          <Closing />
        </main>
        <div className="grain" aria-hidden="true" />
      </div>
      {entrance && phase !== 'open' && <Entrance variant={entrance} release={release} finish={finish} />}
    </>
  )
}
