export type Variant = 'short' | 'full' | 'refined'
type Greeting = readonly [word: string, language: string, duration: number]

export const greetings: Record<Variant, readonly Greeting[]> = {
  short: [['Hello', 'en', 260], ['నమస్కారం', 'te', 420], ['नमस्ते', 'hi', 340], ['Hello', 'en', 260]],
  full: [['Hello', 'en', 250], ['నమస్కారం', 'te', 420], ['नमस्ते', 'hi', 350], ['Bonjour', 'fr', 230],
    ['こんにちは', 'ja', 350], ['Hola', 'es', 230], ['Hallo', 'de', 230], ['Hello', 'en', 300]],
  refined: [
    ['Hello', 'en', 135], ['నమస్కారం', 'te', 145], ['नमस्ते', 'hi', 140],
    ['வணக்கம்', 'ta', 135], ['ನಮಸ್ಕಾರ', 'kn', 135], ['നമസ്കാരം', 'ml', 135],
    ['Bonjour', 'fr', 105], ['Hola', 'es', 105], ['Ciao', 'it', 105], ['Hallo', 'de', 105],
    ['こんにちは', 'ja', 135], ['你好', 'zh-Hans', 110], ['안녕하세요', 'ko', 135],
    ['مرحبا', 'ar', 135], ['Olá', 'pt', 145], ['Hello', 'en', 135],
  ],
}

const releaseDuration = { short: 520, full: 600, refined: 650 }
export function curtainDuration(variant: Variant) { return releaseDuration[variant] }

// Reserve before React mounts so a refresh or StrictMode effect replay cannot restart a visit.
export function firstEntrance(): Variant | null {
  if (location.pathname !== '/' || location.href.includes('#') || document.hidden ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (navigation?.type === 'back_forward') return null
  if (import.meta.env.DEV) {
    const variant = new URLSearchParams(location.search).get('c03-replay')
    if (variant === 'short' || variant === 'full' || variant === 'refined') return variant
  }
  if (location.search) return null
  try {
    const key = 'signals.entrance.seen'
    if (sessionStorage.getItem(key)) return null
    sessionStorage.setItem(key, '1')
    return 'refined'
  } catch {
    return null
  }
}

// A single joined silhouette: the flexible lip shares its upper pixels with the sheet.
export function liftCurtain(sheet: HTMLElement, lip: SVGSVGElement, variant: Variant) {
  const refined = variant === 'refined'
  const duration = curtainDuration(variant)
  const timing: KeyframeAnimationOptions = { duration, fill: 'forwards', easing: refined ? 'cubic-bezier(.46,.02,.22,1)' : 'cubic-bezier(.22,1,.36,1)' }
  return [
    sheet.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-101%)' }], timing),
    lip.animate([{ transform: 'scaleY(0)', easing: refined ? 'ease-out' : 'linear' },
      { transform: refined ? 'scaleY(.75)' : 'scaleY(1)', offset: 0.48, easing: refined ? 'ease-in-out' : 'linear' },
      { transform: 'scaleY(0)' }], timing),
  ]
}
