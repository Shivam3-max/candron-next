import type { Values } from './types'

/** Phase-displacement choices that are possible for the chosen HV and LV windings. */
export function clockOptions(s: Values): [string, string][] {
  if (!s.hv || !s.lv) return []
  const hvD = s.hv === 'D'
  const lvD = s.lv === 'd'
  // Delta–wye and wye–zigzag combinations give odd clock numbers (30° steps); like-for-like give even ones
  const odd = s.lv === 'zn' ? !hvD : hvD !== lvD
  const labels: Record<number, string> = {
    0: '0 – in phase',
    6: '6 – 180°',
    1: '1 – LV lags HV by 30° (ANSI standard)',
    11: '11 – LV leads HV by 30°',
    5: '5 – LV lags HV by 150°',
    7: '7 – LV leads HV by 150°',
  }
  return (odd ? [1, 11, 5, 7] : [0, 6]).map(c => [String(c), labels[c]])
}

/** Default phase displacement when the windings change: the ANSI choice (1) or in phase (0). */
export function defaultClock(s: Values) {
  const ops = clockOptions(s)
  if (ops.some(([v]) => v === s.clock)) return s.clock
  return (ops.find(([v]) => v === '1') ?? ops.find(([v]) => v === '0'))?.[0] ?? ''
}

/** "Dyn1", or '' while incomplete */
export function vectorCode(s: Values) {
  if (!s.hv || !s.lv || !s.clock) return ''
  return `${s.hv}${s.lv}${s.clock}`
}

export function describeClock(clock: string) {
  const h = Number(clock)
  if (h === 0) return 'LV in phase with HV'
  if (h === 6) return 'LV displaced 180° from HV'
  const lag = h * 30
  return lag <= 180 ? `LV lags HV by ${lag}°` : `LV leads HV by ${360 - lag}°`
}

export const WINDING_NAMES: Record<string, string> = {
  D: 'Delta', Y: 'Wye', YN: 'Grounded wye', d: 'Delta', y: 'Wye', yn: 'Grounded wye', zn: 'Zig-zag',
}

/** True when the neutral goes to ground through an impedance that needs its own rating */
export const impedanceGrounded = (v?: string) => /NGR|HRG|reactor/i.test(v ?? '')
