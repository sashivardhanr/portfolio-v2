import { useState } from 'react'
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

const IDS = CHAPTERS.map((c) => c.id)

export default function App() {
  const active = useActiveChapter(IDS)
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <>
      <a href="#intro" onClick={(e) => handleChapterClick(e)} inert={menuOpen} className="fixed left-4 top-4 z-[100] -translate-y-20 bg-bone px-3 py-2 font-mono text-xs uppercase tracking-widest text-ink focus:translate-y-0">
        Skip to content
      </a>
      <Probe />
      <Nav active={active} open={menuOpen} setOpen={setMenuOpen} />
      <Rail active={active} inert={menuOpen} />
      <main inert={menuOpen} className="relative z-10">
        <Hero />
        <Intro />
        <Work />
        <Explore />
        <Lab />
        <Journal />
        <Closing />
      </main>
      <div className="grain" aria-hidden="true" />
    </>
  )
}
