import type { MouseEvent } from 'react'

// Approved public identity. Project, Lab, Journal and Now entries elsewhere remain temporary.
export const PROFILE = {
  name: 'Sashi Vardhan',
  wordmark: 'Arin',
  email: 'sashivardhan.dev@gmail.com',
  descriptor: 'Electronics & Communication Engineering undergraduate',
  cohort: '2025–2029',
  location: 'Hyderabad, India',
  timeZone: 'Asia/Kolkata',
  social: [
    { label: 'GitHub', href: 'https://github.com/sashivardhanr' },
    { label: 'LinkedIn', href: 'https://in.linkedin.com/in/sashi-vardhan' },
  ],
}

export const CHAPTERS = [
  { n: '01', id: 'top', label: 'Identity' },
  { n: '02', id: 'intro', label: 'Introduction' },
  { n: '03', id: 'work', label: 'Selected work' },
  { n: '04', id: 'explore', label: 'Exploration' },
  { n: '05', id: 'lab', label: 'The Lab' },
  { n: '06', id: 'journal', label: 'Journal & Now' },
  { n: '07', id: 'contact', label: 'Closing' },
]

// Site architecture. Only Home is built; every other route is a planned page.
export const PAGES = [
  { n: '00', label: 'Home', route: '/', href: '#top' },
  { n: '01', label: 'About', route: '/about', href: '#intro' },
  { n: '02', label: 'Work', route: '/work', href: '#work', child: { label: 'Project details', route: '/work/[project]' } },
  { n: '03', label: 'Lab', route: '/lab', href: '#lab', child: { label: 'Experiment details', route: '/lab/[experiment]' } },
  { n: '04', label: 'Journal', route: '/journal', href: '#journal', child: { label: 'Article details', route: '/journal/[article]' } },
  { n: '05', label: 'Now', route: '/now', href: '#now' },
  { n: '06', label: 'Contact', route: '/contact', href: '#contact' },
]

export function focusChapter(href: string, behavior: ScrollBehavior = 'instant') {
  if (!href.startsWith('#')) return
  const el = document.getElementById(href.slice(1))
  if (!el?.matches('main [tabindex="-1"]')) return
  el.focus({ preventScroll: true })
  el.scrollIntoView({ behavior, block: 'start' })
}

export function goTo(href: string) {
  if (location.hash !== href) history.pushState(null, '', href)
  focusChapter(href, matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth')
}

export function handleChapterClick(event: MouseEvent<HTMLAnchorElement>, navigate = goTo) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  navigate(event.currentTarget.hash)
}
