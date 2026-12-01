import { createElement, type CSSProperties, type ReactNode } from 'react'
import { useInView } from '../lib/hooks'

export const dl = (ms: number) => ({ '--d': ms }) as CSSProperties

type Tag = 'div' | 'section' | 'h1' | 'h2' | 'h3' | 'p' | 'ul' | 'li' | 'span' | 'header' | 'footer' | 'figure' | 'dl'

/** Wrapper that flips data-in once scrolled into view. Children use .mi / .rv / .rule / .imgrev. */
export function InView({
  as = 'div',
  className = '',
  children,
  delay = 0,
  reveal = false,
  margin,
  style,
  ...rest
}: {
  as?: Tag
  className?: string
  children?: ReactNode
  delay?: number
  reveal?: boolean
  margin?: string
  style?: CSSProperties
  [k: string]: unknown
}) {
  const [ref, inView] = useInView<HTMLElement>({ margin })
  return createElement(
    as,
    { ref, 'data-in': inView, className: `${reveal ? 'rv ' : ''}${className}`, style: { ...dl(delay), ...style }, ...rest },
    children,
  )
}

/** One masked line of type. */
export function ML({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <span className={`mask ${className}`}>
      <span className="mi" style={dl(delay)}>
        {children}
      </span>
    </span>
  )
}

/** Per-character masked entrance. */
export function Chars({ text, delay = 0, step = 40 }: { text: string; delay?: number; step?: number }) {
  return (
    <span aria-hidden="true" className="inline-block whitespace-pre">
      {[...text].map((c, i) => (
        <span key={i} className="mask">
          <span className="mi" style={dl(delay + i * step)}>
            {c === ' ' ? '\u00A0' : c}
          </span>
        </span>
      ))}
    </span>
  )
}

export function ChapterHead({ n, label, right }: { n: string; label: string; right?: ReactNode }) {
  return (
    <InView
      className="relative flex items-center gap-4 pb-5 font-mono text-[11px] uppercase tracking-[0.2em] text-fog"
      margin="0px 0px -4% 0px"
    >
      <ML>
        <span className="text-bone">{n}</span>
        <span className="mx-3 inline-block h-px w-6 translate-y-[-3px] bg-fog/60" />
        {label}
      </ML>
      <span className="ml-auto text-right">{right}</span>
      <span className="rule absolute bottom-0 left-0 h-px w-full bg-white/15" />
    </InView>
  )
}

export function Roll({ children }: { children: string }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  )
}

export function Arrow({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.2" className={className} aria-hidden="true">
      <path d="M3 13L13 3M5 3h8v8" />
    </svg>
  )
}
