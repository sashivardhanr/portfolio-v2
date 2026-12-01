export type Variant = 'short' | 'full'
type Greeting = readonly [word: string, language: string, duration: number]

export const greetings: Record<Variant, readonly Greeting[]> = {
  short: [['Hello', 'en', 260], ['నమస్కారం', 'te', 420], ['नमस्ते', 'hi', 340], ['Hello', 'en', 260]],
  full: [['Hello', 'en', 250], ['నమస్కారం', 'te', 420], ['नमस्ते', 'hi', 350], ['Bonjour', 'fr', 230],
    ['こんにちは', 'ja', 350], ['Hola', 'es', 230], ['Hallo', 'de', 230], ['Hello', 'en', 300]],
}

// Reserve before React mounts so a refresh or StrictMode effect replay cannot restart a visit.
export function firstEntrance(): Variant | null {
  if (location.pathname !== '/' || location.href.includes('#') || document.hidden ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (navigation?.type === 'back_forward') return null
  if (import.meta.env.DEV) {
    const variant = new URLSearchParams(location.search).get('c03-replay')
    if (variant === 'short' || variant === 'full') return variant
  }
  if (location.search) return null
  try {
    const key = 'signals.entrance.seen'
    if (sessionStorage.getItem(key)) return null
    sessionStorage.setItem(key, '1')
    return 'full'
  } catch {
    return null
  }
}

// A single joined silhouette: the flexible lip shares its upper pixels with the sheet.
export function liftCurtain(sheet: HTMLElement, lip: SVGSVGElement, duration: number) {
  const timing: KeyframeAnimationOptions = { duration, fill: 'forwards', easing: 'cubic-bezier(.22,1,.36,1)' }
  return [
    sheet.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-101%)' }], timing),
    lip.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)', offset: 0.48 },
      { transform: 'scaleY(0)' }], timing),
  ]
}
