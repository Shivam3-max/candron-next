import type { Derived, Family, Issue, Opt, Values } from '../types'
import { amps, fla, has, kvaOpts } from '../util'

/* Ratings and options follow lib/ranges/dist.ts and lib/ranges/loadbanks.ts. */

/* ── LV switchboards & switchgear ─────────────────────────────────────── */

interface LvKind { v: string; l: string; d: string; min: number; max: number }
const LV_KINDS: LvKind[] = [
  { v: 'dist', l: 'Distribution switchboard', d: 'Feeders to panels, MCCs and large loads', min: 400, max: 4000 },
  { v: 'svc', l: 'Service-entrance switchboard', d: 'Main breaker for the utility service', min: 400, max: 4000 },
  { v: 'mtm', l: 'Main-tie-main', d: 'Two sources with a tie breaker', min: 1200, max: 4000 },
  { v: 'util', l: 'Utility-approved metering', d: 'Sealable CT and meter compartments', min: 400, max: 4000 },
  { v: 'ats', l: 'Transfer switch board', d: 'Utility plus generator, automatic transfer', min: 100, max: 4000 },
  { v: 'swgr', l: 'LV draw-out switchgear', d: 'Draw-out power circuit breakers', min: 800, max: 6000 },
]
const lvKind = (v?: string) => LV_KINDS.find(k => k.v === v)
const LV_BUS = [100, 225, 400, 600, 800, 1200, 1600, 2000, 2500, 3000, 4000, 5000, 6000]

export const LV_DIST: Family = {
  id: 'lv-dist',
  name: 'LV switchboard or switchgear',
  short: 'LV switchboard',
  group: 'Distribution',
  range: '100 – 6,000 A · 600 V',
  blurb: 'Service-entrance, distribution, main-tie-main, metering and transfer switchboards, and draw-out LV switchgear.',
  glyph: 'swbd',
  code: 'LVD',
  steps: [
    {
      id: 'type', t: 'Type', h: 'What is the lineup for?',
      fields: [{ k: 'type', l: 'Lineup', kind: 'tiles', req: true, opts: LV_KINDS.map(({ v, l, d }) => ({ v, l, d })) }],
    },
    {
      id: 'rating', t: 'Ratings', h: 'System and bus ratings',
      fields: [
        {
          k: 'sys', l: 'System voltage', kind: 'chips', req: true, def: '600Y',
          opts: [
            { v: '600Y', l: '347/600 V, 3φ 4W' }, { v: '480Y', l: '277/480 V, 3φ 4W' }, { v: '208Y', l: '120/208 V, 3φ 4W' },
            { v: '600D', l: '600 V, 3φ 3W' }, { v: '480D', l: '480 V, 3φ 3W' },
          ],
        },
        {
          k: 'bus', l: 'Main bus', kind: 'chips', req: true,
          opts: s => { const k = lvKind(s.type); return LV_BUS.map(n => ({ v: String(n), l: `${n.toLocaleString('en-CA')} A`, off: k && (n < k.min || n > k.max) ? `${k.l}: ${k.min.toLocaleString('en-CA')} – ${k.max.toLocaleString('en-CA')} A` : undefined })) },
        },
        {
          k: 'kaic', l: 'Short-circuit rating', kind: 'chips', req: true, def: '65',
          help: 'Pick at least the available fault current from your study. The fault-current calculator under Resources gives a first estimate.',
          opts: s => ['25', '42', '50', '65', '85', '100'].map(v => ({ v, l: `${v} kA`, off: s.sys === '208Y' && +v > 65 ? 'Uncommon at 208 V; ask us if your study needs it' : undefined })),
        },
        { k: 'busm', l: 'Bus material', kind: 'chips', def: 'cu', opts: [{ v: 'cu', l: 'Copper, plated' }, { v: 'al', l: 'Aluminum' }] },
      ],
    },
    {
      id: 'devices', t: 'Devices', h: 'Main and feeder devices',
      fields: [
        {
          k: 'main', l: 'Main device', kind: 'tiles', req: true,
          opts: s => [
            { v: 'mlo', l: 'Main lugs only', d: 'Protected upstream', off: s.type === 'svc' || s.type === 'mtm' || s.type === 'util' ? 'A service or main-tie-main lineup needs a main device' : undefined },
            { v: 'mccb', l: 'Moulded-case breaker', d: 'Up to about 2,500 A', off: Number(s.bus) > 2500 ? 'Above 2,500 A use an insulated-case or power breaker' : s.type === 'swgr' ? 'Switchgear uses draw-out power breakers' : undefined },
            { v: 'iccb', l: 'Insulated-case breaker', d: 'Fixed or draw-out, to 4,000 A', off: Number(s.bus) > 4000 ? 'Above 4,000 A use draw-out power breakers' : s.type === 'swgr' ? 'Switchgear uses draw-out power breakers' : undefined },
            { v: 'pcb', l: 'Draw-out power breaker', d: 'UL 1066, to 6,000 A' },
            { v: 'bps', l: 'Bolted-pressure switch', d: 'Fused main', off: s.type === 'swgr' ? 'Switchgear uses draw-out power breakers' : Number(s.bus) > 4000 ? 'Up to 4,000 A' : undefined },
          ],
        },
        {
          k: 'feeders', l: 'Feeder devices', kind: 'chips', def: s => (s.type === 'swgr' ? 'pcb' : 'mccb-g'),
          opts: s => [
            { v: 'mccb-g', l: 'Group-mounted MCCBs', off: s.type === 'swgr' ? 'Switchgear feeders are draw-out power breakers' : undefined },
            { v: 'mccb-i', l: 'Individually mounted breakers', off: s.type === 'swgr' ? 'Switchgear feeders are draw-out power breakers' : undefined },
            { v: 'fus', l: 'Fusible switches', off: s.type === 'swgr' ? 'Switchgear feeders are draw-out power breakers' : undefined },
            { v: 'pcb', l: 'Draw-out power breakers' },
          ],
        },
        { k: 'nfeed', l: 'Approximate number of feeders', kind: 'text', ph: 'e.g. 12' },
      ],
    },
    {
      id: 'install', t: 'Installation', h: 'Enclosure, access and options',
      fields: [
        { k: 'encl', l: 'Enclosure', kind: 'tiles', def: '1', opts: [{ v: '1', l: 'Type 1', d: 'Indoor' }, { v: '3R', l: 'Type 3R', d: 'Outdoor, non-walk-in' }] },
        { k: 'access', l: 'Access', kind: 'chips', def: 'front', opts: s => [{ v: 'front', l: 'Front-accessible', off: s.type === 'swgr' ? 'Draw-out switchgear needs rear access for cables' : undefined }, { v: 'rear', l: 'Front and rear' }] },
        { k: 'entry', l: 'Cable entry', kind: 'chips', def: 'bottom', opts: [{ v: 'bottom', l: 'Bottom' }, { v: 'top', l: 'Top' }, { v: 'busduct', l: 'Bus duct' }] },
        {
          k: 'acc', l: 'Options', kind: 'multi', help: 'Optional.',
          opts: [
            { v: 'gfp', l: 'Ground-fault protection on the main' },
            { v: 'spd', l: 'Surge protective device (SPD)' },
            { v: 'meter', l: 'Power meter with communications' },
            { v: 'umeter', l: 'Utility metering compartment' },
            { v: 'arc', l: 'Arc-flash reduction (maintenance switch)' },
            { v: 'ir', l: 'Infrared viewing windows' },
            { v: 'seismic', l: 'Seismic certification' },
          ],
        },
      ],
    },
  ],
  check: s => {
    const out: Issue[] = []
    const over150 = s.sys === '600Y' || s.sys === '480Y'
    if ((s.type === 'svc' || s.type === 'mtm' || s.type === 'util') && over150 && Number(s.bus) >= 1000 && !has(s, 'acc', 'gfp'))
      out.push({ level: 'warn', k: 'acc', msg: 'CEC Rule 14-102 generally calls for ground-fault protection on a solidly grounded service over 150 V to ground rated 1,000 A or more. Add it, or tell us why it is not needed.' })
    if (s.type === 'util' && !has(s, 'acc', 'umeter'))
      out.push({ level: 'note', k: 'acc', msg: 'A utility-approved lineup includes the sealable metering compartment; we have assumed it.' })
    if (s.encl === '3R' && Number(s.bus) > 4000)
      out.push({ level: 'warn', k: 'encl', msg: 'Outdoor lineups above 4,000 A are usually walk-in or housed in an e-house.' })
    if (Number(s.bus) >= 1200 && !has(s, 'acc', 'arc'))
      out.push({ level: 'note', k: 'acc', msg: 'Many specifications call for an arc-energy reduction method on breakers of 1,200 A and up; an arc-flash maintenance switch is the usual way.' })
    if (s.feeders === 'pcb' && s.type !== 'swgr')
      out.push({ level: 'note', k: 'feeders', msg: 'Draw-out feeders on a switchboard work, but draw-out switchgear may be the better fit for many of them.' })
    return out
  },
  derive: s => {
    const out: Derived[] = []
    if (s.bus) out.push({ l: 'Neutral', v: /Y$/.test(s.sys ?? '') ? '100% rated (200% for heavy non-linear load on request)' : 'None (three-wire)' })
    out.push({ l: 'Tests', v: 'Dielectric, continuity, polarity, mechanical, breaker trip and functional checks; witnessed FAT available' })
    return out
  },
  standards: s => s.type === 'swgr'
    ? ['CSA C22.2 No. 31', 'UL 1558', 'IEEE C37.20.1', 'CSA C22.1']
    : ['CSA C22.2 No. 244', 'UL 891', 'NEMA PB 2', 'CSA C22.1', ...(s.type === 'ats' ? ['CSA C22.2 No. 178.1', 'UL 1008'] : []), ...(s.type === 'util' ? ['Measurement Canada'] : [])],
  headline: s => [s.bus && `${Number(s.bus).toLocaleString('en-CA')} A`, lvKind(s.type)?.l.toLowerCase() ?? 'LV switchboard'].filter(Boolean).join(' '),
  codeParts: s => [s.type?.toUpperCase(), s.bus && `${s.bus}A`, s.sys, s.kaic && `${s.kaic}KA`, s.main?.toUpperCase(), s.encl && `T${s.encl}`],
  diagram: s => ({
    kind: 'bus', source: { '600Y': '347/600 V', '480Y': '277/480 V', '208Y': '120/208 V', '600D': '600 V', '480D': '480 V' }[s.sys ?? ''],
    bus: s.bus && `${Number(s.bus).toLocaleString('en-CA')} A · ${s.kaic ?? '—'} kA`, feeders: Math.min(Math.max(Number(s.nfeed) || 4, 2), 6),
    main: s.main === 'mlo' ? undefined : s.main, caption: lvKind(s.type)?.l,
  }),
}

/* ── MV switchgear ─────────────────────────────────────────────────────── */

interface MvKind { v: string; l: string; d: string; maxKv: number; bus: number[] }
const MV_KINDS: MvKind[] = [
  { v: 'mc', l: 'Metal-clad', d: 'Draw-out vacuum breakers and relays', maxKv: 38, bus: [1200, 2000, 3000] },
  { v: 'arc', l: 'Arc-resistant metal-clad', d: 'Vents arc energy away from people', maxKv: 27.6, bus: [1200, 2000, 3000] },
  { v: 'lis', l: 'Load-interrupter switchgear', d: 'Switches and fuses, metal-enclosed', maxKv: 27.6, bus: [600, 1200] },
  { v: 'pad', l: 'Pad-mounted switchgear', d: '2 – 6 ways, outdoor, underground cable', maxKv: 27.6, bus: [600] },
  { v: 'svc', l: 'MV service entrance', d: 'Utility metering, main and feeders', maxKv: 27.6, bus: [600, 1200] },
  { v: 'meter', l: 'Metering cabinet', d: 'Utility CTs and VTs only', maxKv: 27.6, bus: [600, 1200] },
]
const mvKind = (v?: string) => MV_KINDS.find(k => k.v === v)
const MV_SYS: { v: string; kv: number; cls: string }[] = [
  { v: '4.16 kV', kv: 4.16, cls: '5 kV' }, { v: '13.8 kV', kv: 13.8, cls: '15 kV' }, { v: '25 kV', kv: 25, cls: '27 kV' },
  { v: '27.6 kV', kv: 27.6, cls: '27 kV' }, { v: '34.5 kV', kv: 34.5, cls: '38 kV' },
]
const mvBil: Record<string, string> = { '5 kV': '60 kV', '15 kV': '95 kV', '27 kV': '125 kV', '38 kV': '150 kV' }

export const MV_SG: Family = {
  id: 'mv-sg',
  name: 'Medium-voltage switchgear',
  short: 'MV switchgear',
  group: 'Distribution',
  range: '2.4 – 38 kV · up to 3,000 A',
  blurb: 'Metal-clad and arc-resistant breaker gear, load-interrupter and pad-mounted switchgear, service entrance and metering.',
  glyph: 'mvsg',
  code: 'MVS',
  steps: [
    { id: 'type', t: 'Type', h: 'What kind of MV gear?', fields: [{ k: 'type', l: 'Switchgear', kind: 'tiles', req: true, opts: MV_KINDS.map(({ v, l, d }) => ({ v, l, d })) }] },
    {
      id: 'rating', t: 'Ratings', h: 'Voltage, bus and fault ratings',
      fields: [
        { k: 'sys', l: 'System voltage', kind: 'chips', req: true, opts: s => MV_SYS.map(o => ({ v: o.v, l: `${o.v} (${o.cls} class)`, off: mvKind(s.type) && o.kv > mvKind(s.type)!.maxKv ? `${mvKind(s.type)!.l} is offered up to ${mvKind(s.type)!.maxKv} kV` : undefined })) },
        { k: 'bus', l: 'Main bus', kind: 'chips', req: true, opts: s => [600, 1200, 2000, 3000].map(n => ({ v: String(n), l: `${n.toLocaleString('en-CA')} A`, off: mvKind(s.type) && !mvKind(s.type)!.bus.includes(n) ? `Not offered on ${mvKind(s.type)!.l.toLowerCase()}` : undefined })) },
        {
          k: 'ka', l: 'Short-circuit rating', kind: 'chips', req: true, def: '25',
          opts: s => ['16', '20', '25', '31.5', '40'].map(v => ({ v, l: `${v} kA`, off: (s.type === 'lis' || s.type === 'pad') && +v > 25 ? 'Fused switchgear is usually rated to 25 kA; ask us for more' : undefined })),
        },
        { k: 'ways', l: 'Feeders or ways', kind: 'text', ph: 'e.g. 4', help: 'Approximate count of feeder breakers, or ways on pad-mounted gear.' },
      ],
    },
    {
      id: 'protection', t: 'Protection', h: 'Protection and control',
      fields: [
        {
          k: 'relay', l: 'Protection functions', kind: 'multi',
          show: s => s.type === 'mc' || s.type === 'arc' || s.type === 'svc',
          opts: [
            { v: '50/51', l: '50/51 phase overcurrent' }, { v: '50/51N', l: '50/51N ground overcurrent' },
            { v: '27/59', l: '27/59 under/overvoltage' }, { v: '81', l: '81 frequency' }, { v: '87', l: '87 differential' },
          ],
        },
        {
          k: 'ctrl', l: 'Control power', kind: 'chips', def: s => (s.type === 'mc' || s.type === 'arc' ? '125dc' : '120ac'),
          opts: [
            { v: '125dc', l: '125 V DC battery' }, { v: '48dc', l: '48 V DC battery' },
            { v: '120ac', l: '120 V AC from a CPT' },
          ],
        },
        {
          k: 'fuses', l: 'Fuses', kind: 'chips', def: 'cl', show: s => s.type === 'lis' || s.type === 'pad',
          opts: [{ v: 'cl', l: 'Current-limiting' }, { v: 'exp', l: 'Expulsion (outdoor)' }, { v: 'vfi', l: 'Vacuum fault interrupters' }],
        },
      ],
    },
    {
      id: 'install', t: 'Installation', h: 'Enclosure and options',
      fields: [
        {
          k: 'encl', l: 'Enclosure', kind: 'tiles', req: true,
          def: s => (s.type === 'pad' ? 'pad' : 'indoor'),
          opts: s => [
            { v: 'indoor', l: 'Indoor', d: 'Electrical room', off: s.type === 'pad' ? 'Pad-mounted gear is outdoor' : undefined },
            { v: 'out', l: 'Outdoor non-walk-in', d: 'Weatherproof lineup', off: s.type === 'pad' ? 'Pad-mounted gear is outdoor' : undefined },
            { v: 'walkin', l: 'Outdoor walk-in', d: 'Aisle with lighting and heat', off: s.type === 'lis' || s.type === 'pad' || s.type === 'meter' ? 'Walk-in aisles suit breaker lineups' : undefined },
            { v: 'pad', l: 'Pad-mounted', d: 'Low-profile, tamper-resistant', off: s.type !== 'pad' ? 'Choose pad-mounted switchgear' : undefined },
          ],
        },
        {
          k: 'arcacc', l: 'Arc-resistant accessibility', kind: 'chips', def: '2B', show: s => s.type === 'arc',
          opts: [{ v: '2', l: 'Type 2' }, { v: '2B', l: 'Type 2B (with LV compartment door open)' }],
        },
        {
          k: 'acc', l: 'Options', kind: 'multi', help: 'Optional.',
          opts: [
            { v: 'umeter', l: 'Utility metering section' }, { v: 'remote', l: 'Remote racking or switching' },
            { v: 'ir', l: 'Infrared viewing windows' }, { v: 'temp', l: 'Continuous thermal monitoring' },
            { v: 'heaters', l: 'Space heaters' }, { v: 'scada', l: 'SCADA / communications' },
          ],
        },
      ],
    },
  ],
  check: s => {
    const out: Issue[] = []
    if ((s.type === 'mc' || s.type === 'arc') && !(s.relay ?? '').length)
      out.push({ level: 'note', k: 'relay', msg: 'Breaker gear needs relays to trip it. We will start from 50/51 and 50/51N unless your coordination study says otherwise.' })
    if (s.type === 'arc' && s.encl === 'out')
      out.push({ level: 'warn', k: 'encl', msg: 'Arc-resistant gear outdoors needs room for the plenum and exhaust; a walk-in or e-house usually works better.' })
    if (s.type === 'svc' && !has(s, 'acc', 'umeter'))
      out.push({ level: 'note', k: 'acc', msg: 'An MV service normally includes the utility metering section; we have assumed it.' })
    if (s.ctrl === '120ac' && (s.type === 'mc' || s.type === 'arc'))
      out.push({ level: 'warn', k: 'ctrl', msg: 'AC control power can be lost in the very fault the breaker must clear. Most metal-clad gear uses a DC battery or a capacitor trip device.' })
    return out
  },
  derive: s => {
    const out: Derived[] = []
    const sys = MV_SYS.find(o => o.v === s.sys)
    if (sys) {
      out.push({ l: 'Voltage class', v: sys.cls })
      out.push({ l: 'BIL', v: mvBil[sys.cls], note: 'Typical for the class' })
    }
    return out
  },
  standards: s => [
    ...(s.type === 'mc' || s.type === 'arc' ? ['IEEE C37.20.2'] : []),
    ...(s.type === 'arc' ? ['IEEE C37.20.7'] : []),
    ...(s.type === 'lis' || s.type === 'svc' || s.type === 'meter' ? ['IEEE C37.20.3'] : []),
    ...(s.type === 'pad' ? ['IEEE C37.74'] : []),
    'CSA C22.2 No. 31', 'CSA C22.1', 'CSA Z462',
    ...(s.type === 'svc' || s.type === 'meter' || has(s, 'acc', 'umeter') ? ['Measurement Canada'] : []),
  ],
  headline: s => [s.sys, mvKind(s.type)?.l.toLowerCase() ?? 'MV switchgear', s.type && s.type !== 'pad' && s.type !== 'meter' ? 'switchgear' : ''].filter(Boolean).join(' ').replace('switchgear switchgear', 'switchgear'),
  codeParts: s => [s.type?.toUpperCase(), s.sys?.replace(' kV', 'KV'), s.bus && `${s.bus}A`, s.ka && `${s.ka}KA`, s.encl?.toUpperCase()],
  diagram: s => ({ kind: 'bus', mv: true, source: s.sys, bus: s.bus && `${Number(s.bus).toLocaleString('en-CA')} A · ${s.ka ?? '—'} kA`, feeders: Math.min(Math.max(parseInt(s.ways ?? '') || 4, 2), 6), main: s.type === 'lis' || s.type === 'pad' ? 'switch' : 'vcb', caption: mvKind(s.type)?.l }),
}

/* ── Load banks ────────────────────────────────────────────────────────── */

interface LbKind { v: string; l: string; d: string; kw: [number, number]; dc?: boolean; rl?: boolean; mv?: boolean }
const LB_KINDS: LbKind[] = [
  { v: 'portable', l: 'Portable', d: 'Wheeled cabinet for site visits', kw: [25, 500] },
  { v: 'stationary', l: 'Stationary', d: 'Permanently connected to a generator', kw: [100, 3000] },
  { v: 'rl', l: 'Resistive-reactive', d: 'Full kVA at 0.8 PF', kw: [200, 5000], rl: true },
  { v: 'trailer', l: 'Trailer-mounted', d: 'Road-towable, 500 – 2,000 kW', kw: [500, 2000] },
  { v: 'container', l: 'Containerized', d: '1 – 6 MW, LV or MV', kw: [1000, 6000], mv: true },
  { v: 'dc', l: 'DC / battery', d: 'Battery discharge testing', kw: [5, 1000], dc: true },
  { v: 'dcentre', l: 'Data-centre (rack)', d: 'Heat-load simulators for white space', kw: [3, 30] },
]
const lbKind = (v?: string) => LB_KINDS.find(k => k.v === v)
const LB_KW = [3, 5, 10, 15, 30, 50, 100, 200, 300, 500, 750, 1000, 1500, 2000, 2500, 3000, 4000, 5000, 6000]

export const LOADBANK: Family = {
  id: 'loadbank',
  name: 'Load bank',
  short: 'Load bank',
  group: 'Testing & rooms',
  range: '3 kW – 6 MW · up to 13.8 kV',
  blurb: 'Portable, stationary, reactive, trailer and containerized AC load banks, plus DC and data-centre units.',
  glyph: 'loadbank',
  code: 'LBK',
  steps: [
    { id: 'type', t: 'Type', h: 'Which load bank?', fields: [{ k: 'type', l: 'Type', kind: 'tiles', req: true, opts: LB_KINDS.map(({ v, l, d }) => ({ v, l, d })) }] },
    {
      id: 'rating', t: 'Rating', h: 'Rating and voltage',
      fields: [
        {
          k: 'kw', l: 'Resistive rating', kind: 'chips', req: true,
          help: 'For a generator, test at its full nameplate kW. Resistive-reactive banks add reactive load to reach full kVA at 0.8 PF.',
          opts: s => { const k = lbKind(s.type); return LB_KW.map(n => ({ v: String(n), l: n >= 1000 ? `${n / 1000} MW` : `${n} kW`, off: k && (n < k.kw[0] || n > k.kw[1]) ? `${k.l}: ${k.kw[0].toLocaleString('en-CA')} – ${k.kw[1].toLocaleString('en-CA')} kW` : undefined })) },
        },
        {
          k: 'volts', l: 'Voltage', kind: 'chips', req: true,
          opts: s => {
            const k = lbKind(s.type)
            if (k?.dc) return ['48 V DC', '125 V DC', '250 V DC', '600 V DC', '1,000 V DC'].map(v => ({ v, l: v }))
            const lv: Opt[] = ['208 V', '240 V', '480 V', '600 V'].map(v => ({ v, l: v }))
            const mv: Opt[] = ['4.16 kV', '13.8 kV'].map(v => ({ v, l: v, off: k?.mv ? undefined : 'MV load banks are containerized' }))
            return [...lv, ...mv]
          },
        },
        { k: 'freq', l: 'Frequency', kind: 'chips', def: s => (lbKind(s.type)?.dc ? undefined : '60'), show: s => !lbKind(s.type)?.dc, opts: [{ v: '60', l: '60 Hz' }, { v: '50-60', l: '50/60 Hz' }] },
      ],
    },
    {
      id: 'control', t: 'Control', h: 'Control and site',
      fields: [
        {
          k: 'ctrl', l: 'Control', kind: 'chips', def: 'local',
          opts: [{ v: 'local', l: 'Local panel' }, { v: 'remote', l: 'Remote hand-held controller' }, { v: 'pc', l: 'PC software with data logging' }],
        },
        { k: 'site', l: 'Location', kind: 'chips', def: 'outdoor', opts: [{ v: 'indoor', l: 'Indoor' }, { v: 'outdoor', l: 'Outdoor' }] },
        { k: 'air', l: 'Airflow', kind: 'chips', def: 'h', show: s => s.type === 'stationary' || s.type === 'portable', opts: [{ v: 'h', l: 'Horizontal discharge' }, { v: 'v', l: 'Vertical discharge' }] },
        {
          k: 'acc', l: 'Options', kind: 'multi', help: 'Optional.',
          opts: [{ v: 'cold', l: 'Cold-weather package' }, { v: 'cables', l: 'Load cables and camlocks' }, { v: 'ats', l: 'Automatic load-shed on utility return' }, { v: 'report', l: 'Test report software' }],
        },
      ],
    },
  ],
  check: s => {
    const out: Issue[] = []
    if (s.type === 'stationary' && s.site === 'indoor')
      out.push({ level: 'warn', k: 'site', msg: 'Indoors, the hot discharge air must be ducted outside. Tell us the room and louvre layout.' })
    if (s.type === 'rl' && Number(s.kw))
      out.push({ level: 'note', k: 'kw', msg: `At 0.8 PF the bank draws about ${Math.round(Number(s.kw) / 0.8).toLocaleString('en-CA')} kVA.` })
    return out
  },
  derive: s => {
    const out: Derived[] = []
    const k = lbKind(s.type)
    out.push({ l: 'Load type', v: k?.dc ? 'Resistive, constant-current DC discharge' : k?.rl ? 'Resistive plus inductive, 0.8 PF lagging' : 'Resistive, unity power factor' })
    out.push({ l: 'Protection', v: 'Over-temperature, loss-of-airflow, fan-motor overload and control-power loss; element fusing' })
    return out
  },
  standards: s => [...(lbKind(s.type)?.dc ? ['IEEE 450', 'IEEE 1188'] : ['CSA C282', 'NFPA 110']), 'CSA C22.2 No. 14 / UL 508', 'CSA C22.1'],
  headline: s => { const n = Number(s.kw); return [n ? (n >= 1000 ? `${n / 1000} MW` : `${n} kW`) : '', (lbKind(s.type)?.l.toLowerCase() ?? ''), 'load bank'].filter(Boolean).join(' ') },
  codeParts: s => [s.type?.toUpperCase(), s.kw && `${s.kw}KW`, s.volts?.replace(/[ ,]/g, '').toUpperCase()],
  diagram: s => ({ kind: 'loadbank', rating: s.kw && (Number(s.kw) >= 1000 ? `${Number(s.kw) / 1000} MW` : `${s.kw} kW`), volts: s.volts, reactive: !!lbKind(s.type)?.rl, dc: !!lbKind(s.type)?.dc, caption: lbKind(s.type)?.l }),
}

/* ── E-houses ──────────────────────────────────────────────────────────── */

const EH_EQUIP: Opt[] = [
  { v: 'mvsg', l: 'MV switchgear' }, { v: 'swbd', l: 'LV switchboard' }, { v: 'mcc', l: 'Motor control centre' },
  { v: 'xfmr', l: 'Dry-type transformers' }, { v: 'vfd', l: 'Variable-frequency drives' }, { v: 'ups', l: 'UPS and batteries' },
  { v: 'plc', l: 'Controls / PLC panels' }, { v: 'dc', l: 'DC system and battery charger' },
]

const EH_KVA = [15, 30, 45, 75, 150, 300, 500, 750, 1000, 1500, 2000, 2500, 3000]
const EH_LV: [string, string][] = [['600Y/347 V', '347/600 V, 3φ 4W'], ['480Y/277 V', '277/480 V, 3φ 4W'], ['208Y/120 V', '120/208 V, 3φ 4W'], ['600 V Δ', '600 V, 3φ 3W']]
const ehLv = (s: Values) => ['swbd', 'mcc', 'xfmr', 'vfd'].some(v => has(s, 'equip', v))
const ehVolts = (v?: string) => (v ? Number(v.match(/^(\d+)/)?.[1]) : undefined)

export const EHOUSE: Family = {
  id: 'ehouse',
  name: 'E-house / power skid',
  short: 'E-house',
  group: 'Testing & rooms',
  range: '15 kVA – full electrical rooms',
  blurb: 'A complete electrical room, prefabricated and tested before it ships, for sites where a building is slow or costly.',
  glyph: 'ehouse',
  code: 'EHS',
  steps: [
    {
      id: 'scope', t: 'Scope', h: 'What goes inside?',
      lead: 'Pick everything the room must hold. We lay it out around your single-line diagram.',
      fields: [
        { k: 'equip', l: 'Equipment', kind: 'multi', req: true, opts: EH_EQUIP },
        { k: 'mvv', l: 'Incoming voltage', kind: 'chips', req: true, opts: ['600 V', '4.16 kV', '13.8 kV', '25 kV', '27.6 kV', '34.5 kV'].map(v => ({ v, l: v })) },
        { k: 'load', l: 'Connected load', kind: 'text', ph: 'e.g. 2.5 MVA', help: 'Approximate. It sizes the HVAC and the incoming gear.' },
      ],
    },
    {
      id: 'ratings', t: 'Ratings', h: 'Ratings of the main equipment',
      lead: 'Answer for the equipment you picked. Type any size the chips do not cover; leave a question blank if it is not decided yet.',
      fields: [
        {
          k: 'lvv', l: 'Low-voltage system', kind: 'chips', show: s => ehLv(s),
          opts: EH_LV.map(([v, l]) => ({ v, l })),
        },
        {
          k: 'xkva', l: 'Transformer rating (each)', kind: 'chips', sum: 'Transformer rating', show: s => has(s, 'equip', 'xfmr'),
          opts: kvaOpts(EH_KVA, 15, 15000, () => ''),
          custom: () => ({ min: 15, max: 15000, unit: 'kVA' }),
        },
        { k: 'xqty', l: 'Number of transformers', kind: 'chips', def: '1', show: s => has(s, 'equip', 'xfmr'), opts: ['1', '2', '3', '4'].map(v => ({ v, l: v === '4' ? '4 or more' : v })) },
        {
          k: 'mvbus', l: 'MV switchgear main bus', kind: 'chips', show: s => has(s, 'equip', 'mvsg'),
          opts: [600, 1200, 2000, 3000].map(n => ({ v: String(n), l: `${n.toLocaleString('en-CA')} A` })),
        },
        {
          k: 'lvbus', l: 'LV switchboard main bus', kind: 'chips', show: s => has(s, 'equip', 'swbd'),
          opts: [400, 600, 800, 1200, 1600, 2000, 2500, 3000, 4000, 5000, 6000].map(n => ({ v: String(n), l: `${n.toLocaleString('en-CA')} A` })),
          custom: () => ({ min: 100, max: 6000, unit: 'A' }),
        },
        { k: 'ups', l: 'UPS rating', kind: 'text', ph: 'e.g. 80 kVA, 15 min runtime', show: s => has(s, 'equip', 'ups') },
        { k: 'mcc', l: 'MCC and drives', kind: 'text', ph: 'e.g. 1 MCC, 24 buckets, 6 VFDs up to 200 HP', show: s => has(s, 'equip', 'mcc') || has(s, 'equip', 'vfd') },
      ],
    },
    {
      id: 'site', t: 'Site', h: 'Site and climate',
      fields: [
        { k: 'cold', l: 'Design low temperature', kind: 'chips', def: '-40', opts: ['-30', '-40', '-45', '-50'].map(v => ({ v, l: `${v} °C` })) },
        { k: 'hvac', l: 'HVAC redundancy', kind: 'chips', def: 'n1', opts: [{ v: 'n', l: 'N (single unit)' }, { v: 'n1', l: 'N+1' }] },
        { k: 'haz', l: 'Area classification', kind: 'chips', def: 'none', opts: [{ v: 'none', l: 'Unclassified' }, { v: 'c1d2', l: 'Class I, Div. 2 (purged or rated)' }] },
        { k: 'base', l: 'Base', kind: 'chips', def: 'skid', opts: [{ v: 'skid', l: 'Structural skid' }, { v: 'piles', l: 'On piles' }, { v: 'slab', l: 'On a slab' }] },
      ],
    },
    {
      id: 'options', t: 'Options', h: 'Life safety and shipping',
      fields: [
        {
          k: 'acc', l: 'Included systems', kind: 'multi', def: 'light|fire',
          opts: [
            { v: 'light', l: 'Lighting and emergency lighting' }, { v: 'fire', l: 'Fire detection and alarm' },
            { v: 'suppr', l: 'Clean-agent fire suppression' }, { v: 'arc', l: 'Arc-resistant gear and plenum ducting' },
            { v: 'access', l: 'Access control and CCTV' }, { v: 'cable', l: 'Cable tray and bottom-entry floor' },
          ],
        },
        { k: 'ship', l: 'Shipping', kind: 'chips', def: 'one', opts: [{ v: 'one', l: 'One section' }, { v: 'split', l: 'Split into sections' }, { v: 'tbd', l: 'Advise us' }] },
      ],
    },
  ],
  check: s => {
    const out: Issue[] = []
    const mv = s.mvv && s.mvv !== '600 V'
    if (mv && !has(s, 'equip', 'mvsg'))
      out.push({ level: 'warn', k: 'equip', msg: 'The supply is medium voltage but there is no MV switchgear in the room. Add it, or tell us where the MV protection sits.' })
    if (mv && has(s, 'equip', 'swbd') && !has(s, 'equip', 'xfmr'))
      out.push({ level: 'note', k: 'equip', msg: 'An MV supply feeding an LV switchboard needs a step-down transformer: inside the room or outside on a pad?' })
    if (Number(s.cold) <= -45 && s.hvac === 'n')
      out.push({ level: 'warn', k: 'hvac', msg: 'At −45 °C and below, a single heater failure can freeze batteries and drives. N+1 is strongly advised.' })
    if (s.mvv === '600 V' && has(s, 'equip', 'mvsg'))
      out.push({ level: 'warn', k: 'mvv', msg: 'MV switchgear is ticked but the supply is 600 V. Pick the medium-voltage supply, or untick MV switchgear.' })
    if (s.mvv === '600 V' && has(s, 'equip', 'xfmr') && s.lvv?.startsWith('600'))
      out.push({ level: 'note', k: 'xkva', msg: 'With a 600 V supply and a 600 V system, the transformers are usually 600 V to 120/208 V units for small power and lighting. Say so in the notes if they do something else.' })
    if (has(s, 'equip', 'ups') && !has(s, 'acc', 'fire'))
      out.push({ level: 'note', k: 'acc', msg: 'Battery rooms usually need fire detection and hydrogen or off-gas ventilation.' })
    return out
  },
  derive: s => [
    ...(s.xkva && s.lvv && Number(s.xkva) && ehVolts(s.lvv) ? [{ l: 'Transformer secondary full-load current', v: amps(fla(Number(s.xkva), ehVolts(s.lvv)!, '3')), note: 'Each unit' }] : []),
    { l: 'Structure', v: 'Insulated steel house on a structural skid' },
    { l: 'Testing', v: 'Full functional test of the complete room before shipment' },
    ...(s.cold ? [{ l: 'Winter design', v: `${s.cold} °C ambient` }] : []),
  ],
  standards: s => ['CSA C22.1', 'CSA C22.2 No. 31', 'CSA C22.2 No. 244', 'CSA Z462', ...(s.haz === 'c1d2' ? ['CSA C22.2 No. 213 / UL 121201'] : [])],
  headline: s => ['E-house', s.mvv && `with ${s.mvv} incoming`, s.lvv && `and a ${s.lvv} system`].filter(Boolean).join(' '),
  codeParts: s => [s.mvv?.replace(/[ .]/g, '').toUpperCase(), (s.equip ?? '').split('|').filter(Boolean).length ? `${(s.equip ?? '').split('|').filter(Boolean).length}EQ` : undefined, s.cold && `${s.cold.replace("-", "M")}C`],
  diagram: s => ({ kind: 'room', blocks: (s.equip ?? '').split('|').filter(Boolean).map(v => EH_EQUIP.find(o => o.v === v)?.l ?? v), caption: s.mvv && `${s.mvv} incoming` }),
}

export type { Derived }
