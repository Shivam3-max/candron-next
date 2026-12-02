import type { Opt, Values } from './types'

const SQRT3 = 1.7320508

/** Is this multi-select answer ticked? */
export const has = (s: Values, k: string, v: string) => (s[k] ?? '').split('|').includes(v)

/** kVA ladder as options; values outside [min, max] are disabled with the reason given. */
export function kvaOpts(ladder: number[], min: number, max: number, why: (lo: boolean) => string, unit = 'kVA'): Opt[] {
  return ladder.map(n => ({
    v: String(n),
    l: `${n.toLocaleString('en-CA')} ${unit}`,
    off: n < min ? why(true) : n > max ? why(false) : undefined,
  }))
}

/** Line-to-line volts from a voltage label: "600Y/347 V" → 600, "27.6 kV GrdY/16 kV" → 27600, "120/240 V" → 240. */
export function lineVolts(label?: string): number | undefined {
  if (!label) return undefined
  // "120/240 V" split-phase: the line-to-line voltage is the larger figure
  const split = label.match(/^(\d+)\/(\d+)\s*V/)
  if (split) return Math.max(+split[1], +split[2])
  const m = label.match(/^([\d.]+)/)
  if (!m) return undefined
  const v = parseFloat(m[1])
  return /^[\d.]+\s*kV/i.test(label) ? v * 1000 : v
}

/** Full-load current in amps */
export function fla(kva: number, volts: number, phase: '1' | '3') {
  return phase === '3' ? (kva * 1000) / (volts * SQRT3) : (kva * 1000) / volts
}

export const amps = (n: number) => `${n >= 100 ? Math.round(n).toLocaleString('en-CA') : n.toFixed(1)} A`

/** "Y" for wye / grounded-wye labels, "D" for delta, undefined if it can't tell */
export function conn(label?: string): 'D' | 'Y' | undefined {
  if (!label) return undefined
  if (/Y/.test(label)) return 'Y'
  if (/Δ|delta/i.test(label) || /^\d[\d.]*\s*k?V$/.test(label.trim())) return 'D'
  return undefined
}

export const yesNo = (v?: string) => (v === 'yes' ? 'Yes' : v === 'no' ? 'No' : v)
