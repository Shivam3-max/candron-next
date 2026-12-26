import type { Derived, Family, Issue, Opt, Values } from '../types'
import { amps, conn, fla, has, kvaOpts, lineVolts } from '../util'

/* Ratings and options follow the dry-type range data in lib/dry-type/products-lv.ts and products-mv.ts. */

const EFFICIENCY = 'Meets DOE 2016 (10 CFR Part 431) and NRCan 2019 where they apply'

const RISE: Opt[] = [
  { v: '150', l: '150 °C rise', d: 'Standard. Smallest and lightest.' },
  { v: '115', l: '115 °C rise', d: 'Runs cooler, 15% overload headroom.' },
  { v: '80', l: '80 °C rise', d: 'Coolest, longest life, 30% headroom.' },
]
const WINDINGS: Opt[] = [{ v: 'cu', l: 'Copper' }, { v: 'al', l: 'Aluminum' }]
const FREQ: Opt[] = [{ v: '60', l: '60 Hz' }, { v: '50', l: '50 Hz' }, { v: '50-60', l: '50/60 Hz' }]

/* ── Low-voltage dry-type ─────────────────────────────────────────────── */

interface LvType { v: string; l: string; d: string; p1?: [number, number]; p3?: [number, number] }
const LV_TYPES: LvType[] = [
  { v: 'gp', l: 'General purpose', d: 'Step-down for building loads', p1: [3, 350], p3: [5, 900] },
  { v: 'iso', l: 'Shielded isolation', d: 'Electrostatic shield for clean power', p1: [3, 350], p3: [5, 900] },
  { v: 'drive', l: 'Drive isolation', d: 'Built for VFD and DC-drive duty', p3: [5, 900] },
  { v: 'k', l: 'K-factor rated', d: 'Survives harmonic heating', p1: [3, 350], p3: [3, 1000] },
  { v: 'hm', l: 'Harmonic-mitigating', d: 'Cancels triplen harmonics', p3: [15, 1000] },
  { v: 'auto', l: 'Autotransformer', d: 'Voltage matching, no isolation', p1: [3, 350], p3: [3, 1000] },
  { v: 'encap', l: 'Encapsulated', d: 'Sealed for wet or dusty sites', p1: [3, 150], p3: [3, 150] },
  { v: 'mpc', l: 'Mini power centre', d: 'Transformer + panel in one box', p1: [5, 30], p3: [9, 45] },
  { v: 'haz', l: 'Hazardous location', d: 'Class I, Division 2', p1: [3, 150], p3: [3, 150] },
]
const lvType = (s: Values) => LV_TYPES.find(t => t.v === s.type)

const LV_1PH = [3, 5, 7.5, 10, 15, 25, 37.5, 50, 75, 100, 167, 250, 333]
const LV_3PH = [9, 15, 30, 45, 75, 112.5, 150, 225, 300, 500, 750, 1000]

const LV_PRI_3: Opt[] = [
  { v: '600 V Δ', l: '600 V Δ' }, { v: '480 V Δ', l: '480 V Δ' }, { v: '240 V Δ', l: '240 V Δ' }, { v: '208 V Δ', l: '208 V Δ' },
  { v: '600Y/347 V', l: '600Y/347 V' }, { v: '480Y/277 V', l: '480Y/277 V' }, { v: '208Y/120 V', l: '208Y/120 V' },
]
const LV_SEC_3: Opt[] = [
  { v: '208Y/120 V', l: '208Y/120 V' }, { v: '480Y/277 V', l: '480Y/277 V' }, { v: '600Y/347 V', l: '600Y/347 V' },
  { v: '240 V Δ', l: '240 V Δ' }, { v: '480 V Δ', l: '480 V Δ' }, { v: '600 V Δ', l: '600 V Δ' },
]
const LV_PRI_1: Opt[] = ['600 V', '480 V', '347 V', '277 V', '240 V', '208 V'].map(v => ({ v, l: v }))
const LV_SEC_1: Opt[] = ['120/240 V', '240 V', '120 V'].map(v => ({ v, l: v }))

/** NEMA ST 20 sound limits for ventilated dry-type transformers, 1.2 kV class (dBA) */
function nemaSound(kva: number) {
  if (kva <= 9) return 40
  if (kva <= 50) return 45
  if (kva <= 150) return 50
  if (kva <= 300) return 55
  if (kva <= 500) return 60
  if (kva <= 700) return 62
  return 64
}

/** Types usually outside the DOE/NRCan efficiency rules (exemptions are confirmed on the quote) */
const EFF_EXEMPT: Record<string, string> = {
  drive: 'Drive isolation transformers are usually exempt from the efficiency rules',
  auto: 'Autotransformers are usually exempt from the efficiency rules',
  encap: 'Sealed (non-ventilated) units are usually exempt from the efficiency rules',
}

export const DRY_LV: Family = {
  id: 'dry-lv',
  name: 'Low-voltage dry-type transformer',
  short: 'LV dry-type',
  group: 'Transformers',
  range: '3 – 1,000 kVA · up to 1.2 kV class',
  blurb: 'Step-down, isolation, K-factor, harmonic-mitigating, sealed and hazardous-location units for inside the building.',
  glyph: 'xfmr-dry',
  code: 'DTL',
  steps: [
    {
      id: 'type', t: 'Type', h: 'What does the transformer need to do?',
      lead: 'Pick the design first. It sets the rating range and the options that make sense.',
      fields: [
        { k: 'type', l: 'Design', kind: 'tiles', req: true, opts: LV_TYPES.map(({ v, l, d }) => ({ v, l, d })) },
      ],
    },
    {
      id: 'rating', t: 'Rating', h: 'Phase and rating',
      lead: 'Pick a standard rating or type the size you need. The kVA calculator under Resources helps you size from the load.',
      fields: [
        {
          k: 'phase', l: 'Phase', kind: 'chips', req: true, def: '3',
          opts: s => [
            { v: '3', l: 'Three-phase' },
            { v: '1', l: 'Single-phase', off: lvType(s) && !lvType(s)!.p1 ? `${lvType(s)!.l} units are three-phase only` : undefined },
          ],
        },
        {
          k: 'kva', l: 'Rating', kind: 'chips', req: true,
          opts: s => {
            const t = lvType(s), lim = (s.phase === '1' ? t?.p1 : t?.p3) ?? [3, 1000]
            return kvaOpts(s.phase === '1' ? LV_1PH : LV_3PH, lim[0], lim[1],
              lo => `${lo ? 'Below' : 'Above'} the ${t?.l.toLowerCase() ?? 'standard'} range (${lim[0]} – ${lim[1]} kVA)`)
          },
          custom: s => { const t = lvType(s), lim = (s.phase === '1' ? t?.p1 : t?.p3) ?? [3, 1000]; return { min: lim[0], max: lim[1], unit: 'kVA' } },
        },
        { k: 'freq', l: 'Frequency', kind: 'chips', def: '60', opts: FREQ },
      ],
    },
    {
      id: 'volts', t: 'Voltages', h: 'Primary and secondary voltage',
      lead: 'Δ is a three-wire delta; Y is a four-wire wye with neutral.',
      fields: [
        {
          k: 'pri', l: 'Primary (line side)', kind: 'chips', req: true,
          opts: s => (s.phase === '1' ? LV_PRI_1 : LV_PRI_3),
        },
        {
          k: 'sec', l: 'Secondary (load side)', kind: 'chips', req: true,
          opts: s => (s.phase === '1' ? LV_SEC_1 : s.type === 'mpc' ? [{ v: '208Y/120 V', l: '208Y/120 V' }] : LV_SEC_3),
        },
        {
          k: 'taps', l: 'Primary taps', kind: 'chips', def: '2x2',
          opts: [
            { v: '2x2', l: '2 × 2.5% FCAN, 2 × 2.5% FCBN' },
            { v: '4b', l: '4 × 2.5% FCBN' },
            { v: 'none', l: 'No taps' },
          ],
        },
      ],
    },
    {
      id: 'build', t: 'Construction', h: 'Construction and performance',
      fields: [
        { k: 'wdg', l: 'Windings', kind: 'chips', def: 'cu', opts: WINDINGS },
        { k: 'rise', l: 'Temperature rise', kind: 'tiles', def: '150', help: '220 °C insulation system in every case.', opts: RISE },
        {
          k: 'kf', l: 'K-factor', kind: 'chips', def: s => (s.type === 'k' || s.type === 'hm' ? 'K-13' : undefined),
          show: s => s.type === 'k' || s.type === 'hm',
          help: 'K-13 suits most office and data loads; K-20 for heavy UPS and drive loads.',
          opts: ['K-4', 'K-9', 'K-13', 'K-20'].map(v => ({ v, l: v })),
        },
        {
          k: 'shield', l: 'Electrostatic shield', kind: 'chips',
          def: s => (s.type === 'iso' || s.type === 'drive' ? 'yes' : 'no'),
          show: s => s.type !== 'auto',
          opts: s => [
            { v: 'yes', l: 'Shielded' },
            { v: 'no', l: 'No shield', off: s.type === 'iso' || s.type === 'drive' ? 'The shield is part of this design' : undefined },
          ],
        },
        {
          k: 'sound', l: 'Sound level', kind: 'chips', def: 'std',
          opts: [{ v: 'std', l: 'NEMA ST 20 standard' }, { v: '-3', l: '3 dB below standard' }, { v: '-5', l: '5 dB below standard' }],
        },
      ],
    },
    {
      id: 'install', t: 'Installation', h: 'Where it goes',
      fields: [
        {
          k: 'encl', l: 'Enclosure', kind: 'tiles', req: true,
          def: s => (s.type === 'haz' ? 'haz' : s.type === 'encap' || s.type === 'mpc' ? '3R' : '1'),
          opts: s => {
            const sealed = s.type === 'encap' || s.type === 'mpc'
            return [
              { v: '1', l: 'Type 1', d: 'Indoor, ventilated', off: s.type === 'haz' ? 'Hazardous-location units use the Class I, Div. 2 enclosure' : undefined },
              { v: '2', l: 'Type 2', d: 'Indoor, drip-proof', off: sealed || s.type === 'haz' ? 'Not offered on this design' : undefined },
              { v: '3R', l: 'Type 3R', d: 'Outdoor, with weather shields', off: s.type === 'haz' ? 'Hazardous-location units use the Class I, Div. 2 enclosure' : undefined },
              { v: '4X', l: 'Type 4X', d: 'Washdown or corrosive, stainless', off: s.type !== 'encap' ? 'Ventilated units are Type 1, 2 or 3R; choose the encapsulated design for 4X' : undefined },
              { v: 'haz', l: 'Class I, Div. 2', d: 'Classified area', off: s.type !== 'haz' ? 'Choose the hazardous-location design' : undefined },
            ]
          },
        },
        {
          k: 'mount', l: 'Mounting', kind: 'chips', def: s => (s.type === 'mpc' ? 'wall' : 'floor'),
          opts: s => {
            const big = Number(s.kva) > 75
            return [
              { v: 'floor', l: 'Floor', off: s.type === 'mpc' ? 'Mini power centres are wall-mounted' : undefined },
              { v: 'wall', l: 'Wall bracket', off: big ? 'Wall brackets suit units up to 75 kVA' : undefined },
              { v: 'ceiling', l: 'Ceiling trapeze', off: big || s.type === 'mpc' ? 'Trapeze mounting suits units up to 75 kVA' : undefined },
            ]
          },
        },
        {
          k: 'acc', l: 'Accessories', kind: 'multi', help: 'Optional. Pick any that apply.',
          opts: [
            { v: 'temp', l: 'Temperature monitor with alarm contacts' },
            { v: 'pads', l: 'Vibration isolation pads' },
            { v: 'gbar', l: 'Copper ground bar' },
            { v: 'lugs', l: 'Compression lugs' },
            { v: 'seismic', l: 'Seismic anchoring certification' },
            { v: 'bilingual', l: 'Bilingual (English/French) nameplate' },
          ],
        },
        {
          k: 'cert', l: 'Certification mark', kind: 'chips', def: 'csa',
          opts: [{ v: 'csa', l: 'CSA' }, { v: 'culus', l: 'cULus' }, { v: 'both', l: 'CSA and UL' }],
        },
      ],
    },
  ],
  check: s => {
    const out: Issue[] = []
    const p = lineVolts(s.pri), q = lineVolts(s.sec)
    if (s.pri && s.sec && s.pri === s.sec && s.type === 'auto')
      out.push({ level: 'error', k: 'sec', msg: 'An autotransformer only makes sense with a voltage change. Pick a different secondary, or choose shielded isolation for 1:1.' })
    if (s.type === 'auto' && conn(s.pri) === 'D')
      out.push({ level: 'warn', k: 'pri', msg: 'Three-phase autotransformers normally connect wye to wye with the neutral carried through. A delta source needs a grounding plan; we will review it with you.' })
    if (s.type === 'auto' && p && q && Math.max(p, q) / Math.min(p, q) > 1.5)
      out.push({ level: 'warn', k: 'sec', msg: 'Autotransformers pay off on small ratios such as 600 ↔ 480 V. For a ratio this large an isolation transformer is usually the better choice.' })
    if (p && q && q > p)
      out.push({ level: 'note', k: 'sec', msg: 'Secondary is higher than primary (step-up). We will quote a unit wound for step-up duty rather than a reverse-fed step-down unit, which changes inrush and tap behaviour.' })
    if (s.encl === '3R' && s.rise === '150' && Number(s.kva) >= 500)
      out.push({ level: 'note', k: 'rise', msg: 'Large outdoor units are often specified at 115 °C rise for extra thermal margin in hot weather.' })
    if (s.type === 'hm' && s.sec && !/Y/.test(s.sec))
      out.push({ level: 'warn', k: 'sec', msg: 'Harmonic-mitigating units cancel triplen currents in a wye secondary neutral. A delta secondary gives them nothing to cancel.' })
    return out
  },
  derive: s => {
    const out: Derived[] = []
    const kva = Number(s.kva), ph = (s.phase as '1' | '3') || '3'
    const p = lineVolts(s.pri), q = lineVolts(s.sec)
    if (kva && p) out.push({ l: 'Primary full-load current', v: amps(fla(kva, p, ph)) })
    if (kva && q) out.push({ l: 'Secondary full-load current', v: amps(fla(kva, q, ph)) })
    out.push({ l: 'Voltage class / BIL', v: '1.2 kV class · 10 kV BIL' })
    out.push({ l: 'Insulation system', v: '220 °C' })
    if (kva) {
      const base = nemaSound(kva), cut = s.sound === '-3' ? 3 : s.sound === '-5' ? 5 : 0
      out.push({ l: 'Sound level', v: `≤ ${base - cut} dBA`, note: cut ? `NEMA ST 20 limit ${base} dBA less ${cut} dB` : 'NEMA ST 20 limit' })
    }
    if (s.type) out.push({ l: 'Efficiency', v: EFF_EXEMPT[s.type] ?? EFFICIENCY, note: 'CSA C802.2' })
    return out
  },
  standards: s => [
    'CSA C22.2 No. 47', 'CSA C9', 'UL 1561', 'NEMA ST 20', 'IEEE C57.12.01', 'IEEE C57.12.91',
    ...(s.type === 'k' || s.type === 'hm' ? ['IEEE C57.110'] : []),
    ...(s.type === 'haz' ? ['CSA C22.2 No. 213 / UL 121201'] : []),
    ...(EFF_EXEMPT[s.type] ? [] : ['CSA C802.2', 'DOE 10 CFR Part 431']),
  ],
  headline: s => [s.kva && `${s.kva} kVA`, s.phase === '1' ? 'single-phase' : s.phase === '3' ? 'three-phase' : '', lvType(s)?.l.toLowerCase(), 'dry-type transformer'].filter(Boolean).join(' '),
  codeParts: s => [s.type?.toUpperCase(), s.kva && `${s.kva}K`, s.phase && `${s.phase}P`, vcode(s.pri), vcode(s.sec), s.rise && `${s.rise}C`, s.wdg?.toUpperCase(), s.kf?.replace('-', ''), s.encl && `T${s.encl}`],
  diagram: s => ({
    kind: 'xfmr', hv: s.pri, lv: s.sec, rating: s.kva && `${s.kva} kVA`,
    hvConn: s.type === 'auto' ? 'A' : s.phase === '1' ? undefined : conn(s.pri),
    lvConn: s.type === 'auto' ? 'A' : s.phase === '1' ? undefined : conn(s.sec),
    caption: lvType(s)?.l,
  }),
}

/** Compact voltage code for the configuration code: "600Y/347 V" → 600Y, "13.8 kV" → 13K8 */
export function vcode(v?: string) {
  if (!v) return undefined
  const m = v.match(/^([\d.]+)\s*(kV)?\s*(Y|Δ|GrdY)?/)
  if (!m) return undefined
  const n = m[2] ? m[1].replace('.', 'K') + (m[1].includes('.') ? '' : 'K') : m[1]
  const c = /GrdY|Y/.test(v) ? 'Y' : /Δ/.test(v) || /^\d[\d.]*\s*k?V$/.test(v.trim()) ? 'D' : ''
  return n + c
}

/* ── Medium-voltage dry-type ──────────────────────────────────────────── */

const MV_KVA = [300, 500, 750, 1000, 1500, 2000, 2500, 3000, 3750, 5000, 7500, 10000, 15000]
const MV_PRI: Opt[] = ['2.4 kV', '4.16 kV', '12.47 kV', '13.2 kV', '13.8 kV', '25 kV', '27.6 kV', '34.5 kV', '44 kV'].map(v => ({ v, l: v }))
const MV_SEC: Opt[] = ['208Y/120 V', '480Y/277 V', '600Y/347 V', '600 V Δ', '4160Y/2400 V', '4.16 kV'].map(v => ({ v, l: v }))

/** Dry-type BIL choices by primary voltage class (kV); the first is the usual standard value */
export function dryBil(pri?: string): number[] {
  const v = (lineVolts(pri) ?? 0) / 1000
  if (!v) return []
  if (v <= 5) return [30, 45, 60]
  if (v <= 15) return [60, 95, 110]
  if (v <= 27.6) return [110, 125, 150]
  if (v <= 34.5) return [150, 200]
  return [200, 250]
}

export const DRY_MV: Family = {
  id: 'dry-mv',
  name: 'Medium-voltage dry-type transformer',
  short: 'MV dry-type',
  group: 'Transformers',
  range: '300 – 15,000 kVA · up to 46 kV class',
  blurb: 'VPI, VPE and cast-coil power transformers that can sit indoors next to the load, with no oil.',
  glyph: 'xfmr-mv',
  code: 'DTM',
  steps: [
    {
      id: 'type', t: 'Coil type', h: 'Which coil construction?',
      lead: 'All three use a 220 °C insulation system. The difference is how well the coils shrug off moisture, dust and short-circuit stress.',
      fields: [
        {
          k: 'type', l: 'Construction', kind: 'tiles', req: true,
          opts: [
            { v: 'vpi', l: 'VPI', d: 'Vacuum-pressure impregnated. Proven and economical.' },
            { v: 'vpe', l: 'VPE', d: 'Vacuum-pressure encapsulated. Extra coats for damp rooms.' },
            { v: 'cast', l: 'Cast coil', d: 'Epoxy-cast coils for humid, dusty or corrosive sites.' },
          ],
        },
      ],
    },
    {
      id: 'rating', t: 'Rating', h: 'Rating and cooling',
      fields: [
        {
          k: 'kva', l: 'Self-cooled rating (AN)', kind: 'chips', req: true, opts: kvaOpts(MV_KVA, 300, 15000, () => ''),
          help: 'Pick a standard rating or type any size from 300 to 15,000 kVA.',
          custom: () => ({ min: 300, max: 15000, unit: 'kVA' }),
        },
        {
          k: 'cool', l: 'Cooling', kind: 'tiles', def: 'an',
          opts: [
            { v: 'an', l: 'AN', d: 'Natural air' },
            { v: 'anp', l: 'AN, fan-ready', d: 'Provision for future fans' },
            { v: 'anaf', l: 'AN/AF', d: 'Fans fitted for extra capacity' },
          ],
        },
        { k: 'freq', l: 'Frequency', kind: 'chips', def: '60', opts: FREQ },
      ],
    },
    {
      id: 'volts', t: 'Voltages', h: 'Voltages and insulation level',
      fields: [
        { k: 'pri', l: 'Primary', kind: 'chips', req: true, opts: MV_PRI },
        {
          k: 'bil', l: 'Primary BIL', kind: 'chips', req: true,
          def: s => { const b = dryBil(s.pri); return b.length ? String(b[0]) : undefined },
          help: 'The first value is the usual standard for this voltage class; higher BIL suits exposed or surge-prone feeds.',
          opts: s => dryBil(s.pri).map((b, i) => ({ v: String(b), l: `${b} kV${i === 0 ? ' · standard' : ''}` })),
          show: s => !!s.pri,
        },
        {
          k: 'sec', l: 'Secondary', kind: 'chips', req: true,
          opts: s => MV_SEC.map(o => {
            const p = lineVolts(s.pri), q = lineVolts(o.v)
            return { ...o, off: p && q && q >= p ? 'Must be lower than the primary' : undefined }
          }),
        },
        {
          k: 'taps', l: 'Primary taps', kind: 'chips', def: '2x2',
          opts: [{ v: '2x2', l: '2 × 2.5% above and below' }, { v: 'custom', l: 'Other (state in notes)' }],
        },
        {
          k: 'z', l: 'Impedance', kind: 'chips', def: 'std',
          opts: [{ v: 'std', l: 'Standard, about 5.75%' }, { v: 'study', l: 'To suit our fault study (state in notes)' }],
        },
      ],
    },
    {
      id: 'build', t: 'Construction', h: 'Windings, rise and shielding',
      fields: [
        { k: 'wdg', l: 'Windings', kind: 'chips', def: 'cu', opts: WINDINGS },
        { k: 'rise', l: 'Temperature rise', kind: 'tiles', def: s => (s.type === 'cast' ? '115' : '150'), opts: RISE },
        { k: 'shield', l: 'Electrostatic shield', kind: 'chips', def: 'no', opts: [{ v: 'no', l: 'No shield' }, { v: 'yes', l: 'Shielded' }] },
      ],
    },
    {
      id: 'install', t: 'Installation', h: 'Enclosure and connections',
      fields: [
        {
          k: 'encl', l: 'Enclosure', kind: 'tiles', def: '1',
          opts: [
            { v: '1', l: 'Type 1', d: 'Indoor, ventilated' },
            { v: '2', l: 'Type 2', d: 'Indoor, drip-proof' },
            { v: '3R', l: 'Type 3R', d: 'Outdoor' },
            { v: '4', l: 'Type 4', d: 'Hose-down' },
            { v: '4X', l: 'Type 4X', d: 'Corrosive, stainless' },
            { v: '12', l: 'Type 12', d: 'Industrial, dust-tight' },
          ],
        },
        {
          k: 'hvc', l: 'HV connection', kind: 'chips', def: 'cable',
          opts: [{ v: 'cable', l: 'Cable entry' }, { v: 'throat', l: 'Close-coupled to MV switch' }],
        },
        {
          k: 'lvc', l: 'LV connection', kind: 'chips', def: 'cable',
          opts: [{ v: 'cable', l: 'Cable entry' }, { v: 'throat', l: 'Close-coupled to switchgear' }, { v: 'busduct', l: 'Bus duct flange' }],
        },
        {
          k: 'acc', l: 'Accessories', kind: 'multi', help: 'Optional.',
          opts: [
            { v: 'temp', l: 'Digital temperature monitor (alarm, trip, fan control)' },
            { v: 'arr', l: 'HV surge arresters' },
            { v: 'heaters', l: 'Anti-condensation space heaters' },
            { v: 'pads', l: 'Vibration isolation pads' },
            { v: 'seismic', l: 'Seismic anchoring certification' },
            { v: 'bilingual', l: 'Bilingual (English/French) nameplate' },
          ],
        },
      ],
    },
  ],
  check: s => {
    const out: Issue[] = []
    const kva = Number(s.kva), q = lineVolts(s.sec)
    if (kva && q && q <= 600) {
      const i = fla(kva, q, '3')
      if (i > 4000) out.push({ level: 'warn', k: 'sec', msg: `Secondary current is about ${amps(i)}. Above roughly 4,000 A the LV bus and switchgear get hard to match; consider an MV secondary or two smaller units.` })
    }
    if (s.cool === 'anaf' && !has(s, 'acc', 'temp'))
      out.push({ level: 'note', k: 'acc', msg: 'Fans need a temperature controller to start them. We will include one with the fan package.' })
    if ((s.encl === '3R' || s.encl === '4' || s.encl === '4X') && !has(s, 'acc', 'heaters'))
      out.push({ level: 'note', k: 'acc', msg: 'Outdoor units in a Canadian winter usually get space heaters to keep condensation off the coils.' })
    if (s.cool === 'anaf' && (s.encl === '4' || s.encl === '4X' || s.encl === '12'))
      out.push({ level: 'warn', k: 'encl', msg: 'Sealed enclosures limit air flow; fan cooling may need a larger cabinet or a de-rated AF figure.' })
    return out
  },
  derive: s => {
    const out: Derived[] = []
    const kva = Number(s.kva), p = lineVolts(s.pri), q = lineVolts(s.sec)
    if (kva && s.cool === 'anaf') out.push({ l: 'Fan-cooled rating (AF)', v: `about ${Math.round(kva * 1.33).toLocaleString('en-CA')} kVA`, note: 'Typical +33%; confirmed by design' })
    if (kva && p) out.push({ l: 'Primary full-load current', v: amps(fla(kva, p, '3')) })
    if (kva && q) out.push({ l: 'Secondary full-load current', v: amps(fla(kva, q, '3')) })
    out.push({ l: 'Insulation system', v: '220 °C' })
    out.push({ l: 'Efficiency', v: EFFICIENCY })
    return out
  },
  standards: () => ['CSA C22.2 No. 47', 'CSA C9', 'IEEE C57.12.01', 'IEEE C57.12.91', 'CSA C802.2', 'DOE 10 CFR Part 431'],
  headline: s => [s.kva && `${Number(s.kva).toLocaleString('en-CA')} kVA`, s.type === 'cast' ? 'cast-coil' : s.type?.toUpperCase(), 'medium-voltage dry-type transformer'].filter(Boolean).join(' '),
  codeParts: s => [s.type?.toUpperCase(), s.kva && `${s.kva}K`, vcode(s.pri), s.bil && `${s.bil}BIL`, vcode(s.sec), s.rise && `${s.rise}C`, s.cool?.toUpperCase(), s.encl && `T${s.encl}`],
  diagram: s => ({ kind: 'xfmr', hv: s.pri, lv: s.sec, rating: s.kva && `${Number(s.kva).toLocaleString('en-CA')} kVA`, hvConn: s.pri ? 'D' : undefined, lvConn: conn(s.sec), caption: s.type === 'cast' ? 'Cast coil' : s.type?.toUpperCase() }),
}
