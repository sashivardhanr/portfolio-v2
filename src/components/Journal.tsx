import { useState } from 'react'
import { Arrow, ChapterHead, InView, ML } from './ui'

// SAMPLE ENTRIES — titles, dates and read times are placeholders.
const ENTRIES = [
  { date: '2025.06.12', cat: 'Research', title: 'Notes toward a taxonomy of agent failures', time: '12 min' },
  { date: '2025.05.28', cat: 'Build log', title: 'Bringing up a board that refused to boot', time: '7 min' },
  { date: '2025.05.03', cat: 'Learning', title: 'Reading the scheduler before writing one', time: '9 min' },
  { date: '2025.04.19', cat: 'Essay', title: 'Why the datasheet is the real interface', time: '6 min' },
  { date: '2025.03.30', cat: 'Learning', title: 'Place and route, explained to myself', time: '8 min' },
  { date: '2025.03.07', cat: 'Research', title: 'Small models, small batteries: an open question', time: '11 min' },
]
const CATS = ['All', 'Research', 'Build log', 'Learning', 'Essay']

const NOW = [
  ['Reading', '[A paper or book — title goes here]'],
  ['Building', '[The prototype currently on the desk]'],
  ['Studying', '[A subject from this term]'],
  ['Wondering', '[One open question, left unanswered]'],
]

export default function Journal() {
  const [cat, setCat] = useState('All')
  const list = ENTRIES.filter((e) => cat === 'All' || e.cat === cat)

  return (
    <section id="journal" tabIndex={-1} aria-label="Journal and Now" className="relative px-[4vw] py-[16vh] xl:pl-[7vw]">
      <ChapterHead n="06" label="Journal & Now" right="Sample entries · placeholder" />

      <div className="mt-[9vh] grid grid-cols-12 gap-x-6 gap-y-16">
        <div className="col-span-12 lg:col-span-8">
          <InView as="h2" className="font-sans text-[clamp(3.4rem,10vw,12rem)] font-medium leading-[0.85] tracking-[-0.06em]">
            <ML className="block">Writing,</ML>
            <ML className="block pl-[0.7em] font-serif italic tracking-[-0.03em] text-bone/80" delay={110}>thinking aloud</ML>
          </InView>

          <div role="group" aria-label="Filter journal by category" className="mb-2 mt-14 flex flex-wrap gap-x-6 gap-y-2 border-b border-white/12 pb-4 font-mono text-[11px] uppercase tracking-[0.18em]">
            {CATS.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={cat === c}
                aria-controls="journal-results"
                onClick={() => setCat(c)}
                className={`relative pb-1 transition-colors duration-500 ${cat === c ? 'text-bone' : 'text-fog hover:text-bone'}`}
              >
                {c}
                <span className={`absolute inset-x-0 -bottom-px h-px origin-left bg-ember transition-transform duration-700 ease-[var(--ease-expo)] ${cat === c ? 'scale-x-100' : 'scale-x-0'}`} />
              </button>
            ))}
            <span className="ml-auto text-fog" aria-hidden="true">{String(list.length).padStart(2, '0')} / {String(ENTRIES.length).padStart(2, '0')}</span>
            <span className="sr-only" role="status">{list.length} of {ENTRIES.length} journal entries</span>
          </div>

          <ul id="journal-results">
            {list.map((e, i) => (
              <li key={e.title} className="animate-[fadeUp_0.9s_var(--ease-expo)_both] border-b border-white/10" style={{ animationDelay: `${i * 70}ms` }}>
                <a href="#journal" onClick={(ev) => ev.preventDefault()} data-cursor="Read" className="group grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 py-6 md:grid-cols-[7.5rem_7rem_1fr_auto] md:items-baseline md:py-7">
                  <span className="font-mono text-[11px] tracking-[0.14em] text-fog">{e.date}</span>
                  <span className="order-3 col-span-2 flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-fog md:order-none md:col-span-1">
                    <span className="inline-block h-1.5 w-1.5 border border-fog transition-colors group-hover:border-ember group-hover:bg-ember" />
                    {e.cat}
                  </span>
                  <span className="order-2 col-span-2 block text-[clamp(1.45rem,2.5vw,2.5rem)] leading-[1.1] tracking-[-0.035em] transition-transform duration-700 ease-[var(--ease-expo)] group-hover:translate-x-3 md:order-none md:col-span-1">
                    <span className="bg-gradient-to-r from-bone to-bone bg-[length:0%_1px] bg-[position:0_100%] bg-no-repeat transition-[background-size] duration-700 ease-[var(--ease-expo)] group-hover:bg-[length:100%_1px]">{e.title}</span>
                  </span>
                  <span className="flex items-center justify-end gap-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-fog">
                    {e.time}
                    <Arrow className="h-4 w-4 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 font-mono text-[10.5px] uppercase tracking-[0.16em] text-fog">/journal — full archive · /journal/[article] — planned</p>
        </div>

        {/* NOW */}
        <aside id="now" tabIndex={-1} aria-label="Now" className="col-span-12 scroll-mt-24 lg:col-span-4">
          <InView className="lg:sticky lg:top-28">
            <div className="relative border border-white/15 p-6 md:p-8">
              <span className="absolute -left-px -top-px h-3 w-3 border-l border-t border-bone" />
              <span className="absolute -bottom-px -right-px h-3 w-3 border-b border-r border-bone" />
              <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.18em] text-fog">
                <span className="flex items-center gap-2"><span className="blink inline-block h-1.5 w-1.5 rounded-full bg-ember" />Now</span>
                <span>Updated [date]</span>
              </div>
              <h3 className="mt-8 font-serif text-[clamp(3.4rem,6vw,6.5rem)] italic leading-[0.85] tracking-[-0.03em]">
                <ML>What I'm</ML>
                <ML delay={90}>inside of.</ML>
              </h3>
              <dl className="mt-10">
                {NOW.map(([k, v], i) => (
                  <div key={k} className="rv border-t border-white/12 py-4" style={{ '--d': 250 + i * 110 } as React.CSSProperties}>
                    <dt className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-fog">{k}</dt>
                    <dd className="mt-1.5 text-lg leading-snug tracking-[-0.02em] text-bone/90">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-fog">/now — full page, planned</p>
            </div>
          </InView>
        </aside>
      </div>
    </section>
  )
}
