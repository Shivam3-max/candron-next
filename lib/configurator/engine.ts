import type { CustomRange, Derived, Family, Field, Issue, Opt, Step, Values } from './types'
import { DRY_LV, DRY_MV } from './families/dry'
import { PADMOUNT, SUBSTATION } from './families/liquid'
import { EHOUSE, LOADBANK, LV_DIST, MV_SG } from './families/distribution'

/** Only products CANDRON lists on candron.com (lib/ranges/*, lib/dry-type/*). */
export const FAMILIES: Family[] = [DRY_LV, DRY_MV, PADMOUNT, SUBSTATION, LV_DIST, MV_SG, LOADBANK, EHOUSE]
export const familyById = (id?: string | null) => FAMILIES.find(f => f.id === id)

/** Fields asked in the home-page quick configurator, per family (after the family itself) */
export const QUICK: Record<string, string[]> = {
  'dry-lv': ['type', 'kva', 'sec'],
  'dry-mv': ['type', 'kva', 'pri'],
  padmount: ['type', 'kva', 'pri'],
  substation: ['type', 'kva', 'pri'],
  'lv-dist': ['type', 'bus', 'sys'],
  'mv-sg': ['type', 'sys', 'bus'],
  loadbank: ['type', 'kw', 'volts'],
  ehouse: ['mvv', 'cold'],
}

/** Project and delivery questions asked for every family */
export const PROJECT_STEP: Step = {
  id: 'project', t: 'Project', h: 'Project and delivery',
  lead: 'Optional, but it helps us quote the right lead time, approvals and freight.',
  fields: [
    { k: 'qty', l: 'Quantity', kind: 'text', ph: '1', def: '1' },
    { k: 'proj', l: 'Project name', kind: 'text', ph: 'e.g. North Campus Phase 2' },
    {
      k: 'prov', l: 'Site location', kind: 'chips',
      opts: ['ON', 'QC', 'BC', 'AB', 'SK', 'MB', 'NS', 'NB', 'NL', 'PE', 'Territories', 'U.S.'].map(v => ({ v, l: v })),
    },
    { k: 'need', l: 'Required on site', kind: 'date' },
    {
      k: 'stage', l: 'Project stage', kind: 'chips',
      opts: [{ v: 'budget', l: 'Budget pricing' }, { v: 'design', l: 'Design / spec' }, { v: 'tender', l: 'Tender' }, { v: 'order', l: 'Ready to order' }],
    },
    {
      k: 'svc', l: 'Services', kind: 'multi',
      opts: [{ v: 'fat', l: 'Witnessed factory test' }, { v: 'deliver', l: 'Delivery to site' }, { v: 'commission', l: 'Commissioning support' }, { v: 'drawings', l: 'Submittal drawings' }],
    },
    { k: 'notes', l: 'Notes for our engineers', kind: 'textarea', ph: 'Non-standard ratings, utility name, fault level, site constraints…' },
  ],
}

export const stepsOf = (f: Family) => [...f.steps, PROJECT_STEP]

export function optsOf(field: Field, s: Values): Opt[] {
  return typeof field.opts === 'function' ? field.opts(s) : field.opts ?? []
}
const visible = (field: Field, s: Values) => !field.show || field.show(s)
const defOf = (field: Field, s: Values) => (typeof field.def === 'function' ? field.def(s) : field.def)

const NUM = /^\d+(\.\d+)?$/
/** A typed number on a chip field that takes custom values (not one of the chips) */
export function customValue(field: Field, s: Values): { n: number; range: CustomRange } | undefined {
  const v = s[field.k], range = field.custom?.(s)
  if (!v || !range || !NUM.test(v) || optsOf(field, s).some(o => o.v === v)) return undefined
  return { n: Number(v), range }
}
export const fmtNum = (n: number) => n.toLocaleString('en-CA', { maximumFractionDigits: 2 })

/**
 * Apply defaults and drop answers that no longer exist (e.g. a kVA that isn't on the new phase's ladder).
 * Answers that exist but are disabled are kept, so the user sees why they need changing.
 * Runs a few passes because one answer's default can depend on another's.
 */
export function normalize(f: Family, input: Values): Values {
  let s = { ...input }
  for (let pass = 0; pass < 3; pass++) {
    const next = { ...s }
    for (const step of stepsOf(f)) {
      for (const field of step.fields) {
        if (!visible(field, next)) { delete next[field.k]; continue }
        const v = next[field.k]
        if (field.opts && v) {
          const vals = optsOf(field, next).map(o => o.v)
          const kept = field.kind === 'multi' ? v.split('|').filter(x => vals.includes(x)).join('|')
            : vals.includes(v) || (field.custom?.(next) && NUM.test(v)) ? v : ''
          if (kept) next[field.k] = kept; else delete next[field.k]
        }
        if (next[field.k] === undefined) {
          const d = defOf(field, next)
          if (d !== undefined) {
            const ok = !field.opts || field.kind === 'multi' || optsOf(field, next).some(o => o.v === d && !o.off)
            if (ok) next[field.k] = d
          }
        }
      }
    }
    if (JSON.stringify(next) === JSON.stringify(s)) break
    s = next
  }
  return s
}

/** Every issue: disabled answers, missing required answers, then the family's own rules */
export function issues(f: Family, s: Values): Issue[] {
  const out: Issue[] = []
  for (const step of stepsOf(f)) {
    for (const field of step.fields) {
      if (!visible(field, s)) continue
      const v = s[field.k]
      if (field.opts && v) {
        const opts = optsOf(field, s)
        for (const x of field.kind === 'multi' ? v.split('|') : [v]) {
          const o = opts.find(o => o.v === x)
          if (o?.off) out.push({ level: 'error', k: field.k, msg: `${field.l}: ${o.l} — ${o.off}.` })
        }
        const c = customValue(field, s)
        if (c && (c.n < c.range.min || c.n > c.range.max))
          out.push({ level: 'error', k: field.k, msg: `${field.l}: ${fmtNum(c.n)} ${c.range.unit} is outside the range we offer here (${fmtNum(c.range.min)} – ${fmtNum(c.range.max)} ${c.range.unit}).` })
      }
    }
  }
  return [...out, ...(f.check?.(s) ?? [])]
}

export function missing(f: Family, s: Values): { step: number; field: Field }[] {
  const out: { step: number; field: Field }[] = []
  stepsOf(f).forEach((step, i) => step.fields.forEach(field => {
    if (field.req && visible(field, s) && !s[field.k]) out.push({ step: i, field })
  }))
  return out
}

/** Human label of an answer */
export function answerLabel(field: Field, s: Values): string | undefined {
  const v = s[field.k]
  if (!v) return undefined
  if (!field.opts) return v
  const c = customValue(field, s)
  if (c) return `${fmtNum(c.n)} ${c.range.unit} (non-standard)`
  const opts = optsOf(field, s)
  return v.split('|').map(x => opts.find(o => o.v === x)?.l ?? x).join(', ')
}

export interface SummaryRow { k: string; l: string; v: string; step: number }

/** Answered technical rows, grouped by step (the project step is separate) */
export function summary(f: Family, s: Values): { step: Step; idx: number; rows: SummaryRow[] }[] {
  return stepsOf(f).map((step, idx) => ({
    step, idx,
    rows: step.fields.filter(field => visible(field, s)).flatMap(field => {
      const v = answerLabel(field, s)
      return v ? [{ k: field.k, l: field.sum ?? field.l, v, step: idx }] : []
    }),
  }))
}

export function configCode(f: Family, s: Values) {
  return ['CND', f.code, ...f.codeParts(s).filter(Boolean)].join('-').replace(/\s+/g, '').replace(/[^A-Za-z0-9./+-]/g, '')
}

export const derived = (f: Family, s: Values): Derived[] => f.derive?.(s) ?? []

/** Share link query: f=<family>&<field>=<value>… (multi values keep their "|") */
export function toQuery(f: Family, s: Values) {
  const q = new URLSearchParams({ f: f.id })
  for (const [k, v] of Object.entries(s)) if (v && k !== 'notes') q.set(k, v)
  return q.toString()
}

export function fromQuery(search: string): { family?: Family; values: Values } {
  const q = new URLSearchParams(search)
  const family = familyById(q.get('f'))
  const values: Values = {}
  q.forEach((v, k) => { if (k !== 'f' && k !== 'step' && k.length < 20 && v.length < 200) values[k] = v })
  return { family, values }
}

/** Plain-text data sheet for the email and "copy" button */
export function plainText(f: Family, s: Values) {
  const lines: string[] = []
  const pad = (l: string) => (l + ' ').padEnd(30, '.') + ' '
  lines.push(`CANDRON CONFIGURATION ${configCode(f, s)}`)
  lines.push(`${f.name}: ${f.headline(s)}`)
  lines.push('')
  for (const g of summary(f, s)) {
    if (!g.rows.length) continue
    lines.push(g.step.t.toUpperCase())
    for (const r of g.rows) lines.push(pad(r.l) + r.v)
    lines.push('')
  }
  const d = derived(f, s)
  if (d.length) {
    lines.push('WORKED OUT FROM THE ANSWERS')
    for (const r of d) lines.push(pad(r.l) + r.v + (r.note ? ` (${r.note})` : ''))
    lines.push('')
  }
  lines.push('STANDARDS: ' + f.standards(s).join(', '))
  lines.push('LEAD TIME: confirmed by a CANDRON engineer on the quotation')
  const iss = issues(f, s).filter(i => i.level !== 'note')
  if (iss.length) { lines.push(''); lines.push('OPEN CHECKS'); iss.forEach(i => lines.push(`- [${i.level}] ${i.msg}`)) }
  return lines.join('\n')
}
