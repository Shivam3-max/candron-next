import type { Derived, Family, Issue, Opt, Values } from '../types'
import { amps, conn, fla, has, kvaOpts, lineVolts } from '../util'
import { vcode } from './dry'

/* Ratings and options follow the liquid-filled range data in lib/ranges/liquid.ts. */

const FLUID: Opt[] = [
  { v: 'oil', l: 'Mineral oil', d: 'Type II. Lowest first cost.' },
  { v: 'fr3', l: 'FR3 natural ester', d: 'Less-flammable and biodegradable. Cooling class KNAN.' },
]
const WINDINGS: Opt[] = [{ v: 'cu', l: 'Copper' }, { v: 'al', l: 'Aluminum' }]

/** Typical liquid-filled distribution BIL by primary voltage class (kV) */
function liquidBil(pri?: string) {
  const v = (lineVolts(pri) ?? 0) / 1000
  if (!v) return undefined
  if (v <= 5) return 60
  if (v <= 15) return 95
  if (v <= 27.6) return 125
  if (v <= 34.5) return 150
  if (v <= 46) return 250
  if (v <= 69) return 350
  if (v <= 138) return 550
  return 900
}

const secCurrentWarn = (s: Values): Issue[] => {
  const kva = Number(s.kva), q = lineVolts(s.sec)
  if (!kva || !q || q > 1000) return []
  const i = fla(kva, q, s.phase === '1' ? '1' : '3')
  return i > 4000
    ? [{ level: 'warn', k: 'sec', msg: `Secondary current is about ${amps(i)}. Above roughly 4,000 A the LV gear gets hard to match; consider a higher secondary voltage or two units.` }]
    : []
}

/* ── Padmount ─────────────────────────────────────────────────────────── */

const PM_3PH = [25, 45, 75, 112.5, 150, 225, 300, 500, 750, 1000, 1500, 2000, 2500, 3000, 3750, 5000, 7500, 10000]
const PM_1PH = [10, 15, 25, 37.5, 50, 75, 100, 167, 250]
const PM_PRI: Opt[] = [
  '4.16 kV', '4.16 kV GrdY/2.4 kV', '8.32 kV GrdY/4.8 kV', '12.47 kV GrdY/7.2 kV', '13.8 kV', '13.8 kV GrdY/7.97 kV',
  '25 kV GrdY/14.4 kV', '27.6 kV GrdY/16 kV', '34.5 kV GrdY/19.92 kV',
].map(v => ({ v, l: v }))
const PM_SEC_3 = ['208Y/120 V', '480Y/277 V', '600Y/347 V', '4160Y/2400 V']
const PM_SEC_INV = ['480 V', '600 V', '630 V', '690 V', '800 V']
const PM_SEC_1 = ['120/240 V', '240/480 V']

export const PADMOUNT: Family = {
  id: 'padmount',
  name: 'Padmount transformer',
  short: 'Padmount',
  group: 'Transformers',
  range: '10 kVA – 10 MVA · up to 34.5 kV',
  blurb: 'Tamper-resistant, liquid-filled units on a pad, fed by underground cable. Loop or radial, dead-front or live-front.',
  glyph: 'xfmr-pad',
  code: 'PMT',
  steps: [
    {
      id: 'type', t: 'Type', h: 'What will it feed?',
      fields: [
        {
          k: 'type', l: 'Application', kind: 'tiles', req: true,
          opts: [
            { v: 'dist', l: 'Distribution', d: 'Buildings, campuses, commercial and industrial sites' },
            { v: 'inv', l: 'Inverter step-up', d: 'Solar and battery storage collection, 500 – 7,500 kVA' },
          ],
        },
        {
          k: 'phase', l: 'Phase', kind: 'chips', req: true, def: '3',
          opts: s => [{ v: '3', l: 'Three-phase' }, { v: '1', l: 'Single-phase', off: s.type === 'inv' ? 'Inverter step-up units are three-phase' : undefined }],
        },
      ],
    },
    {
      id: 'rating', t: 'Rating', h: 'Rating',
      fields: [
        {
          k: 'kva', l: 'Rating', kind: 'chips', req: true,
          opts: s => s.phase === '1'
            ? kvaOpts(PM_1PH, 10, 250, () => '')
            : s.type === 'inv'
              ? kvaOpts(PM_3PH, 500, 7500, () => 'Inverter step-up range is 500 – 7,500 kVA')
              : kvaOpts(PM_3PH, 25, 10000, () => ''),
          help: 'Pick a standard rating or type the size you need.',
          custom: s => s.phase === '1' ? { min: 10, max: 250, unit: 'kVA' } : s.type === 'inv' ? { min: 500, max: 7500, unit: 'kVA' } : { min: 25, max: 10000, unit: 'kVA' },
        },
        { k: 'freq', l: 'Frequency', kind: 'chips', def: '60', opts: [{ v: '60', l: '60 Hz' }, { v: '50', l: '50 Hz' }] },
      ],
    },
    {
      id: 'volts', t: 'Voltages', h: 'Primary and secondary voltage',
      lead: 'GrdY primaries are wound line-to-ground on a grounded-wye utility system.',
      fields: [
        {
          k: 'pri', l: 'Primary', kind: 'chips', req: true,
          opts: s => PM_PRI.map(o => ({ ...o, off: s.phase === '1' && !/GrdY/.test(o.v) ? 'Single-phase padmounts connect line-to-ground; pick a grounded-wye system' : undefined })),
        },
        {
          k: 'sec', l: 'Secondary', kind: 'chips', req: true,
          opts: s => (s.phase === '1' ? PM_SEC_1 : s.type === 'inv' ? PM_SEC_INV : PM_SEC_3).map(v => ({ v, l: v })),
          help: 'Inverter step-up: pick the inverter AC voltage. Multiple LV windings can be quoted; say so in the notes.',
        },
        {
          k: 'z', l: 'Impedance', kind: 'chips', def: 'std',
          opts: [{ v: 'std', l: 'Standard for the rating' }, { v: 'study', l: 'To suit our fault study (state in notes)' }],
        },
      ],
    },
    {
      id: 'hv', t: 'HV compartment', h: 'Feed, front and protection',
      fields: [
        {
          k: 'feed', l: 'Feed', kind: 'tiles', req: true, def: 'loop',
          opts: [{ v: 'loop', l: 'Loop feed', d: 'Two sets of HV bushings; the cable loops through' }, { v: 'radial', l: 'Radial feed', d: 'One set of HV bushings at the end of the line' }],
        },
        {
          k: 'front', l: 'HV front', kind: 'tiles', req: true, def: 'df200',
          opts: s => [
            { v: 'df200', l: 'Dead-front, 200 A', d: 'Bushing wells for load-break elbows' },
            { v: 'df600', l: 'Dead-front, 600 A', d: 'Dead-break bushings for larger feeders', off: s.phase === '1' ? 'Single-phase units use 200 A bushing wells' : undefined },
            { v: 'live', l: 'Live-front', d: 'Exposed bushings, stress cones', off: s.phase === '1' ? 'Single-phase padmounts are dead-front' : undefined },
          ],
        },
        {
          k: 'fuse', l: 'Primary fusing', kind: 'chips', def: 'bay-clf',
          opts: [
            { v: 'bay-clf', l: 'Bay-O-Net with current-limiting backup' },
            { v: 'bay', l: 'Bay-O-Net only' },
            { v: 'none', l: 'None (protected upstream)' },
          ],
        },
        {
          k: 'sw', l: 'Load-break switch', kind: 'chips', def: 'none',
          opts: s => [
            { v: 'none', l: 'None' },
            { v: '2pos', l: 'Two-position on/off' },
            { v: '4pos', l: 'Four-position loop sectionalizing', off: s.feed === 'radial' ? 'Loop sectionalizing needs a loop feed' : undefined },
          ],
        },
      ],
    },
    {
      id: 'tank', t: 'Tank & fluid', h: 'Fluid, rise and accessories',
      fields: [
        { k: 'fluid', l: 'Fluid', kind: 'tiles', def: 'fr3', opts: FLUID },
        { k: 'rise', l: 'Winding rise', kind: 'chips', def: '65', opts: [{ v: '65', l: '65 °C' }, { v: '55-65', l: '55/65 °C dual rating' }] },
        { k: 'wdg', l: 'Windings', kind: 'chips', def: 'cu', opts: WINDINGS },
        {
          k: 'acc', l: 'Accessories', kind: 'multi', help: 'Optional.',
          opts: [
            { v: 'arr', l: 'Elbow surge arresters' },
            { v: 'gauges', l: 'Liquid level, temperature and pressure/vacuum gauges' },
            { v: 'drain', l: 'Drain valve with sampler' },
            { v: 'stainless', l: 'Stainless steel cabinet for coastal or corrosive sites' },
            { v: 'seismic', l: 'Seismic anchoring certification' },
            { v: 'utility', l: 'Built to a utility specification (name it in notes)' },
          ],
        },
      ],
    },
  ],
  check: s => {
    const out: Issue[] = [...secCurrentWarn(s)]
    if (s.front === 'live' && s.fuse === 'bay-clf')
      out.push({ level: 'note', k: 'fuse', msg: 'Live-front units more often use external fusing; we will confirm the fuse scheme with your utility.' })
    if (s.type === 'inv' && s.fluid === 'oil')
      out.push({ level: 'note', k: 'fluid', msg: 'Most solar and storage owners now specify FR3 natural ester for fire and spill reasons.' })
    if (s.sw === '4pos' && s.front === 'live')
      out.push({ level: 'warn', k: 'sw', msg: 'Loop sectionalizing switches are normally paired with dead-front bushings.' })
    return out
  },
  derive: s => {
    const out: Derived[] = []
    const kva = Number(s.kva), ph = (s.phase as '1' | '3') || '3', p = lineVolts(s.pri), q = lineVolts(s.sec)
    if (s.pri && ph === '3') out.push({ l: 'Connection', v: conn(s.pri) === 'Y' ? 'Grounded wye – grounded wye (YNyn0)' : 'Delta – grounded wye (Dyn1)', note: 'Typical; confirm with the utility' })
    if (kva && p) out.push({ l: 'Primary full-load current', v: amps(fla(kva, p, ph)) })
    if (kva && q) out.push({ l: 'Secondary full-load current', v: amps(fla(kva, q, ph)) })
    const bil = liquidBil(s.pri)
    if (bil) out.push({ l: 'Primary BIL', v: `${bil} kV`, note: 'Typical for the voltage class' })
    out.push({ l: 'Cooling class', v: s.fluid === 'oil' ? 'ONAN' : 'KNAN' })
    out.push({ l: 'Taps', v: '2 × 2.5% above and below, de-energized' })
    return out
  },
  standards: s => [
    'CSA C2.1', s.phase === '1' ? 'CSA C227.3' : 'CSA C227.4', 'IEEE C57.12.00', s.phase === '1' ? 'IEEE C57.12.38' : 'IEEE C57.12.34',
    'IEEE C57.12.28', 'IEEE C57.12.90', 'CSA C802.1',
    ...(has(s, 'acc', 'stainless') ? ['IEEE C57.12.29'] : []),
    ...(s.fluid === 'fr3' ? ['IEEE C57.147'] : []),
    ...(s.type === 'inv' ? ['IEEE C57.159'] : []),
  ],
  headline: s => [s.kva && `${Number(s.kva).toLocaleString('en-CA')} kVA`, s.phase === '1' ? 'single-phase' : 'three-phase', s.type === 'inv' ? 'inverter step-up' : '', 'padmount transformer'].filter(Boolean).join(' '),
  codeParts: s => [s.type === 'inv' ? 'INV' : 'DST', s.kva && `${s.kva}K`, s.phase && `${s.phase}P`, vcode(s.pri), vcode(s.sec), s.feed?.toUpperCase(), s.front?.toUpperCase(), s.fluid?.toUpperCase()],
  diagram: s => ({ kind: 'xfmr', hv: s.pri, lv: s.sec, rating: s.kva && `${Number(s.kva).toLocaleString('en-CA')} kVA`, hvConn: s.phase === '1' ? undefined : conn(s.pri), lvConn: s.phase === '1' ? undefined : (conn(s.sec) ?? 'Y'), caption: s.feed ? `${s.feed === 'loop' ? 'Loop' : 'Radial'} feed` : undefined }),
}

/* ── Substation ───────────────────────────────────────────────────────── */

const UNIT_KVA = [300, 500, 750, 1000, 1500, 2000, 2500, 3000, 3750, 5000]
const POWER_MVA = [5, 7.5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 100]

export const SUBSTATION: Family = {
  id: 'substation',
  name: 'Substation transformer',
  short: 'Substation',
  group: 'Transformers',
  range: '300 kVA – 100 MVA · up to 230 kV',
  blurb: 'Unit substation transformers close-coupled to switchgear, and power transformers for utility and industrial substations.',
  glyph: 'xfmr-sub',
  code: 'SUB',
  steps: [
    {
      id: 'type', t: 'Type', h: 'Unit substation or power transformer?',
      fields: [
        {
          k: 'type', l: 'Type', kind: 'tiles', req: true,
          opts: [
            { v: 'unit', l: 'Unit substation', d: '300 – 5,000 kVA, bolts to MV switch and LV switchgear' },
            { v: 'power', l: 'Power transformer', d: '5 – 100 MVA, 44 – 230 kV class' },
          ],
        },
      ],
    },
    {
      id: 'rating', t: 'Rating', h: 'Rating and cooling',
      fields: [
        {
          k: 'kva', l: 'Base rating (ONAN)', kind: 'chips', req: true,
          opts: s => s.type === 'power'
            ? POWER_MVA.map(n => ({ v: String(n * 1000), l: `${n} MVA` }))
            : kvaOpts(UNIT_KVA, 300, 5000, () => ''),
          help: 'Pick a standard rating or type the size you need.',
          custom: s => s.type === 'power' ? { min: 5000, max: 100000, unit: 'kVA' } : { min: 300, max: 5000, unit: 'kVA' },
        },
        {
          k: 'cool', l: 'Cooling stages', kind: 'tiles', def: 'onan',
          opts: s => [
            { v: 'onan', l: 'ONAN', d: 'Natural cooling' },
            { v: 'onaf', l: 'ONAN/ONAF', d: 'One stage of fans' },
            { v: 'onaf2', l: 'ONAN/ONAF/ONAF2', d: 'Two stages of fans', off: s.type !== 'power' ? 'Two fan stages apply to power transformers' : undefined },
          ],
        },
        { k: 'freq', l: 'Frequency', kind: 'chips', def: '60', opts: [{ v: '60', l: '60 Hz' }, { v: '50', l: '50 Hz' }] },
      ],
    },
    {
      id: 'volts', t: 'Voltages', h: 'Voltages and tap changer',
      fields: [
        {
          k: 'pri', l: 'Primary', kind: 'chips', req: true,
          opts: s => (s.type === 'power' ? ['44 kV', '69 kV', '115 kV', '138 kV', '230 kV'] : ['4.16 kV', '12.47 kV', '13.8 kV', '25 kV', '27.6 kV', '34.5 kV']).map(v => ({ v, l: v })),
        },
        {
          k: 'sec', l: 'Secondary', kind: 'chips', req: true,
          opts: s => (s.type === 'power' ? ['4.16 kV', '13.8 kV', '27.6 kV', '34.5 kV', '44 kV'] : ['208Y/120 V', '480Y/277 V', '600Y/347 V', '4160Y/2400 V']).map(v => {
            const p = lineVolts(s.pri), q = lineVolts(v)
            return { v, l: v, off: p && q && q >= p ? 'Must be lower than the primary' : undefined }
          }),
        },
        {
          k: 'tc', l: 'Tap changer', kind: 'tiles', def: 'detc',
          opts: s => [
            { v: 'detc', l: 'De-energized', d: '2 × 2.5% above and below' },
            { v: 'oltc', l: 'On-load (LTC)', d: 'Typically ±10% in 32 steps', off: s.type !== 'power' ? 'On-load tap changers apply to power transformers' : undefined },
          ],
        },
        {
          k: 'z', l: 'Impedance', kind: 'chips', def: 'std',
          opts: [{ v: 'std', l: 'Standard for the rating' }, { v: 'study', l: 'To suit our fault study (state in notes)' }],
        },
      ],
    },
    {
      id: 'tank', t: 'Tank & terminals', h: 'Terminations, fluid and preservation',
      fields: [
        {
          k: 'hvt', l: 'HV termination', kind: 'chips', req: true,
          def: s => (s.type === 'power' ? 'cover' : 'throat'),
          opts: s => [
            { v: 'throat', l: 'Throat / flange to MV switch', off: s.type === 'power' ? 'Power transformers use cover bushings' : undefined },
            { v: 'atc', l: 'Air terminal chamber', off: s.type === 'power' ? 'Power transformers use cover bushings' : undefined },
            { v: 'cover', l: 'Cover bushings' },
          ],
        },
        {
          k: 'lvt', l: 'LV termination', kind: 'chips', req: true, def: s => (s.type === 'power' ? 'cover' : 'throat'),
          opts: [{ v: 'throat', l: 'Throat / flange to switchgear' }, { v: 'atc', l: 'Air terminal chamber' }, { v: 'cable', l: 'Cable box' }, { v: 'cover', l: 'Cover bushings' }],
        },
        { k: 'fluid', l: 'Fluid', kind: 'tiles', def: 'oil', opts: FLUID },
        {
          k: 'pres', l: 'Oil preservation', kind: 'chips', def: 'sealed',
          show: s => s.type === 'power',
          opts: [{ v: 'sealed', l: 'Sealed tank with nitrogen' }, { v: 'cons', l: 'Conservator with air cell' }],
        },
        {
          k: 'acc', l: 'Protection and monitoring', kind: 'multi', help: 'Optional.',
          opts: s => [
            { v: 'wti', l: 'Winding temperature indicator' },
            { v: 'oti', l: 'Liquid temperature indicator' },
            { v: 'spr', l: 'Sudden pressure relay' },
            { v: 'buch', l: 'Gas-accumulation (Buchholz) relay', off: s.type !== 'power' ? 'Needs a conservator (power transformers)' : s.pres !== 'cons' ? 'Needs the conservator preservation system' : undefined },
            { v: 'ct', l: 'Bushing current transformers' },
            { v: 'arr', l: 'Surge arresters' },
            { v: 'dga', l: 'Online dissolved-gas monitor' },
          ],
        },
      ],
    },
  ],
  check: s => {
    const out: Issue[] = [...secCurrentWarn(s)]
    if (s.type === 'power' && !has(s, 'acc', 'ct'))
      out.push({ level: 'note', k: 'acc', msg: 'Power transformers almost always carry bushing CTs for differential and overcurrent relaying.' })
    if (s.type === 'power' && s.tc === 'detc')
      out.push({ level: 'note', k: 'tc', msg: 'At transmission voltages an on-load tap changer is common so the secondary voltage can be held as load and supply swing.' })
    return out
  },
  derive: s => {
    const out: Derived[] = []
    const kva = Number(s.kva), p = lineVolts(s.pri), q = lineVolts(s.sec)
    if (kva && s.cool === 'onaf') out.push({ l: 'Fan rating (ONAF)', v: `about ${(kva * 1.25 / (kva >= 5000 ? 1000 : 1)).toLocaleString('en-CA', { maximumFractionDigits: 1 })} ${kva >= 5000 ? 'MVA' : 'kVA'}`, note: 'Typical +25%; confirmed by design' })
    if (kva && s.cool === 'onaf2') out.push({ l: 'Top rating (ONAF2)', v: `about ${(kva * 1.67 / 1000).toLocaleString('en-CA', { maximumFractionDigits: 1 })} MVA`, note: 'Typical 100/133/167%; confirmed by design' })
    if (kva && p) out.push({ l: 'Primary full-load current', v: amps(fla(kva, p, '3')) })
    if (kva && q) out.push({ l: 'Secondary full-load current', v: amps(fla(kva, q, '3')) })
    const bil = liquidBil(s.pri)
    if (bil) out.push({ l: 'Primary BIL', v: `${bil} kV`, note: 'Typical for the voltage class; set by your insulation coordination' })
    out.push({ l: 'Winding rise', v: '65 °C average (55/65 °C optional)' })
    return out
  },
  standards: s => ['CSA C88', 'IEEE C57.12.00', s.type === 'power' ? 'IEEE C57.12.10' : 'IEEE C57.12.36', 'IEEE C57.12.90', 'IEEE C57.91', ...(s.fluid === 'fr3' ? ['IEEE C57.147'] : [])],
  headline: s => {
    const kva = Number(s.kva)
    const r = kva ? (kva >= 5000 ? `${(kva / 1000).toLocaleString('en-CA')} MVA` : `${kva.toLocaleString('en-CA')} kVA`) : ''
    return [r, s.type === 'power' ? 'power transformer' : s.type === 'unit' ? 'unit substation transformer' : 'substation transformer'].filter(Boolean).join(' ')
  },
  codeParts: s => [s.type?.toUpperCase(), s.kva && (Number(s.kva) >= 5000 ? `${Number(s.kva) / 1000}M` : `${s.kva}K`), vcode(s.pri), vcode(s.sec), s.cool?.toUpperCase(), s.tc?.toUpperCase(), s.fluid?.toUpperCase()],
  diagram: s => {
    const kva = Number(s.kva)
    return { kind: 'xfmr', hv: s.pri, lv: s.sec, rating: kva ? (kva >= 5000 ? `${kva / 1000} MVA` : `${kva.toLocaleString('en-CA')} kVA`) : undefined, hvConn: s.pri ? 'D' : undefined, lvConn: s.sec ? 'Y' : undefined, caption: s.tc === 'oltc' ? 'On-load tap changer' : undefined }
  },
}
