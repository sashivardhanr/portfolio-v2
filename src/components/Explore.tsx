import { useLayoutEffect, useRef, useState } from 'react'
import { ChapterHead, InView, ML } from './ui'
import { useInView } from '../lib/hooks'

const NODES = [
  { name: 'Electronics', sub: 'Embedded · Circuits · VLSI', body: 'Where the physical world is made legible: voltage, timing, silicon. Everything else eventually rests on something that was etched, soldered or clocked.' },
  { name: 'Intelligence', sub: 'AI · Agentic systems · Research', body: 'Models and agents as engineering material. The question is less what they can do than how they fail, and who notices.' },
  { name: 'Systems', sub: 'Operating systems · Software', body: 'Schedulers, memory, interfaces, contracts. The quiet architecture that decides whether the rest of the stack can be trusted.' },
  { name: 'Robotics', sub: 'Control · Mechanisms · Perception', body: 'The place where code has to carry weight. A robot is the fastest way to find out which assumptions were wrong.' },
  { name: 'Design', sub: 'CAD · Form · Interface', body: 'Shape and clarity as engineering decisions. Things that are drawn well are usually built well.' },
]

const EDGES: Record<string, string> = {
  '0-1': 'Models squeezed onto silicon: inference at the edge, where every milliwatt is argued over.',
  '0-2': 'Firmware, drivers and the border where hardware becomes an operating system’s problem.',
  '0-3': 'Sensors, actuators and power rails: the body a robot is made of.',
  '0-4': 'Schematics, boards and enclosures. Circuits are also objects people touch.',
  '1-2': 'Agents are software with opinions: scheduling, tools, memory, failure modes.',
  '1-3': 'Perception and decision, the loop that turns a machine into an actor.',
  '1-4': 'Interfaces for systems that act alone. How much should be visible?',
  '2-3': 'Real-time scheduling, middleware and the unglamorous plumbing of motion.',
  '2-4': 'Architecture is design at the scale of the codebase.',
  '3-4': 'CAD, kinematics, form. A mechanism has to be drawn before it can move.',
}
const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`)

const CX = 200
const CY = 200
const R = 118
const P = NODES.map((_, i) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
  return { x: CX + R * Math.cos(a), y: CY + R * Math.sin(a), c: Math.cos(a), s: Math.sin(a) }
})
const TICKS = Array.from({ length: 120 }, (_, i) => {
  const a = (i / 120) * Math.PI * 2
  const r1 = 168
  const r2 = i % 10 === 0 ? 178 : 172
  return `M${CX + r1 * Math.cos(a)} ${CY + r1 * Math.sin(a)}L${CX + r2 * Math.cos(a)} ${CY + r2 * Math.sin(a)}`
}).join('')

export default function Explore() {
  const [a, setA] = useState(0)
  const [he, setHe] = useState<string | null>(null)
  const [graph, graphVisible] = useInView<SVGSVGElement>({ once: false, margin: '0px' })
  const relationships = useRef<HTMLUListElement>(null)
  const restoreEdge = useRef<string | null>(null)
  const node = NODES[a]
  const others = NODES.map((_, i) => i).filter((i) => i !== a)

  useLayoutEffect(() => {
    const edge = restoreEdge.current
    restoreEdge.current = null
    if (edge) relationships.current?.querySelector<HTMLButtonElement>(`[data-edge="${edge}"]`)?.focus()
  }, [a])

  return (
    <section id="explore" tabIndex={-1} aria-label="Areas of exploration" className="relative px-[4vw] py-[16vh] xl:pl-[7vw]">
      <ChapterHead n="04" label="Areas of exploration" right="Five disciplines · one system" />

      <div className="mt-[9vh] grid grid-cols-12 gap-x-4 gap-y-14">
        <div className="col-span-12 lg:col-span-7">
          <InView as="p" className="mb-8 max-w-[38ch] text-[clamp(1.05rem,1.4vw,1.35rem)] leading-snug text-bone/80">
            <ML className="block">Not a list of skills. A set of rooms with doors between them.</ML>
            <ML className="mt-1 block text-fog" delay={90}>
              <span className="only-fine">Hover a discipline to see what it is wired to.</span>
              <span className="only-coarse">Tap a discipline to see what it is wired to.</span>
              <span className="sr-only"> With a keyboard, press Enter or Space on a discipline.</span>
            </ML>
          </InView>
          <ul>
            {NODES.map((n, i) => (
              <InView as="li" key={n.name} reveal delay={i * 80}>
                <button
                  type="button"
                  onPointerEnter={(e) => e.pointerType !== 'touch' && setA(i)}
                  onClick={() => setA(i)}
                  aria-label={n.name}
                  aria-pressed={a === i}
                  aria-controls="discipline-relationships"
                  className="group flex w-full items-baseline gap-4 text-left"
                  data-cursor="Connect"
                >
                  <span className="w-8 shrink-0 font-mono text-[11px] tracking-[0.16em] text-fog">0{i + 1}</span>
                  <span
                    className={`block text-[clamp(2.7rem,8.3vw,9.6rem)] font-semibold uppercase leading-[0.9] tracking-[-0.05em] transition-all duration-700 ease-[var(--ease-expo)] ${
                      a === i ? 'translate-x-[2vw] text-bone' : 'outline-text group-hover:translate-x-[0.6vw]'
                    }`}
                  >
                    {n.name}
                  </span>
                  <span className={`hidden font-mono text-[10.5px] uppercase tracking-[0.16em] text-fog transition-opacity duration-500 xl:block ${a === i ? 'opacity-100' : 'opacity-0'}`}>
                    {n.sub}
                  </span>
                </button>
              </InView>
            ))}
          </ul>
        </div>

        {/* graph + reading */}
        <div className="col-span-12 lg:col-span-5">
          <InView reveal className="relative">
            <svg ref={graph} data-graph-visible={graphVisible} viewBox="-40 -6 480 412" className="h-auto w-full" role="img" aria-label="A pentagon graph connecting five disciplines. Use the discipline and relationship buttons to explore it.">
              <circle cx={CX} cy={CY} r={R} fill="none" stroke="rgba(235,232,225,.12)" />
              <circle cx={CX} cy={CY} r={R * 0.5} fill="none" stroke="rgba(235,232,225,.08)" strokeDasharray="2 6" />
              <circle cx={CX} cy={CY} r="168" fill="none" stroke="rgba(235,232,225,.16)" />
              <path d={TICKS} stroke="rgba(235,232,225,.28)" strokeWidth=".7" />
              <path d={`M${CX - 5} ${CY}H${CX + 5}M${CX} ${CY - 5}V${CY + 5}`} stroke="rgba(235,232,225,.4)" />

              {/* edges */}
              {NODES.map((_, i) =>
                NODES.map((__, j) => {
                  if (j <= i) return null
                  const k = key(i, j)
                  const touching = i === a || j === a
                  const hov = he === k
                  return (
                    <line
                      key={k}
                      x1={P[i].x}
                      y1={P[i].y}
                      x2={P[j].x}
                      y2={P[j].y}
                      className={`edge ${touching ? 'flow' : ''}`}
                      stroke={hov ? '#ff5b3a' : '#ebe8e1'}
                      strokeOpacity={hov ? 1 : touching ? 0.75 : 0.1}
                      strokeWidth={hov ? 1.6 : touching ? 1 : 0.7}
                    />
                  )
                }),
              )}

              {/* orbit markers */}
              <g fill="rgba(235,232,225,.55)" fontFamily="IBM Plex Mono, monospace" fontSize="8" letterSpacing="1.4">
                <path d={`M${CX + 168 * Math.cos(-0.94)} ${CY + 168 * Math.sin(-0.94) - 4}l4 4l-4 4l-4 -4z`} />
                <text x={CX + 182 * Math.cos(-0.94)} y={CY + 182 * Math.sin(-0.94) - 2}>RESEARCH</text>
                <path d={`M${CX} ${CY + 168 - 4}l4 4l-4 4l-4 -4z`} />
                <text x={CX} y={CY + 192} textAnchor="middle">VENTURE</text>
              </g>

              {/* nodes */}
              {NODES.map((n, i) => {
                const on = i === a
                const anchor = P[i].c > 0.3 ? 'start' : P[i].c < -0.3 ? 'end' : 'middle'
                return (
                  <g
                    key={n.name}
                    onPointerEnter={(e) => e.pointerType !== 'touch' && setA(i)}
                    onClick={() => setA(i)}
                    className="cursor-pointer"
                  >
                    <circle cx={P[i].x} cy={P[i].y} r="22" fill="transparent" />
                    {on && <circle cx={P[i].x} cy={P[i].y} r="5" fill="none" stroke="#ebe8e1" className="pulse" />}
                    <circle cx={P[i].x} cy={P[i].y} r={on ? 5.5 : 3.5} fill={on ? '#ebe8e1' : '#060606'} stroke="#ebe8e1" strokeOpacity={on ? 1 : 0.6} style={{ transition: 'all .5s' }} />
                    <text
                      x={P[i].x + P[i].c * 16}
                      y={P[i].y + P[i].s * 16 + (P[i].s < -0.5 ? -2 : 3)}
                      textAnchor={anchor}
                      fontFamily="IBM Plex Mono, monospace"
                      fontSize="9.5"
                      letterSpacing="1.6"
                      fill={on ? '#ebe8e1' : 'rgba(235,232,225,.5)'}
                      style={{ transition: 'fill .5s' }}
                    >
                      {`0${i + 1} ${n.name.toUpperCase()}`}
                    </text>
                  </g>
                )
              })}
            </svg>
          </InView>

          <div id="discipline-relationships" className="mt-6 min-h-[22rem]" aria-live="polite">
            <div key={a} className="animate-[fadeUp_0.9s_var(--ease-expo)_both]">
              <div className="flex items-baseline justify-between border-t border-white/15 pt-4 font-mono text-[11px] uppercase tracking-[0.18em]">
                <span className="text-bone">0{a + 1} — {node.name}</span>
                <span className="text-fog">{node.sub}</span>
              </div>
              <p className="mt-4 max-w-[46ch] text-[15.5px] leading-[1.55] text-bone/80">{node.body}</p>
              <ul ref={relationships} className="mt-6">
                {others.map((o) => {
                  const k = key(a, o)
                  return (
                    <li key={k} className="border-t border-white/10">
                      <button
                        type="button"
                        data-edge={k}
                        onPointerEnter={() => setHe(k)}
                        onPointerLeave={() => setHe(null)}
                        onFocus={() => setHe(k)}
                        onBlur={() => setHe(null)}
                        onClick={(event) => {
                          if (event.detail === 0) restoreEdge.current = k
                          setHe(null)
                          setA(o)
                        }}
                        className="group grid w-full grid-cols-[6.5rem_1fr] gap-3 py-3 text-left"
                      >
                        <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fog transition-colors group-hover:text-ember">× {NODES[o].name}</span>
                        <span className="text-[13.5px] leading-snug text-fog transition-colors group-hover:text-bone">{EDGES[k]}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <InView reveal className="mt-[10vh] max-w-[58ch] font-serif text-[clamp(1.4rem,2.3vw,2.4rem)] italic leading-[1.2] text-bone/70">
        Running through all five: research, as a habit, and the ambition to turn a few of these experiments into something that exists.
      </InView>
    </section>
  )
}
