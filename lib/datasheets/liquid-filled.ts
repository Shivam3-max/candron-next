import type { Field, SheetDef, Values } from './types'
import { impedanceGrounded } from './vector'

const C4 = ['Not required', 'Required', 'Required, alarm contacts', 'Required, alarm and trip contacts']
const R2 = ['Not required', 'Required']
const STD = ['Applies', 'Not applicable']
const LOC = ['Top cover', 'ANSI segment 1', 'ANSI segment 2', 'ANSI segment 3', 'ANSI segment 4', 'Other']
const CONN = ['Cable compartment', 'Air terminal chamber (ATC)', 'Close-coupled to switchgear (throat / flange)', 'Cable box', 'Bus duct', 'Other']

const needsLen = (v?: string) => /ATC|Close-coupled/.test(v ?? '')
const closeCoupled = (v?: string) => /Close-coupled/.test(v ?? '')
const lvNeutral = (s: Values) => s.lv === 'yn' || s.lv === 'zn'

const header: Field[] = [
  { k: 'h_for', l: 'Prepared for', t: 'text' },
  { k: 'h_user', l: 'End user / address', t: 'text' },
  { k: 'h_proj', l: 'Project / location', t: 'text' },
  { k: 'h_dwg', l: 'Drawing number', t: 'text' },
  { k: 'h_rfq', l: 'Reference / RFQ', t: 'text' },
  { k: 'h_qty', l: 'Quantity', t: 'text', ph: 'Number of units' },
  { k: 'h_due', l: 'Required delivery date', t: 'date' },
  { k: 'h_date', l: 'Revision date', t: 'date' },
]

export const LIQUID_SHEET: SheetDef = {
  id: 'liquid-filled',
  title: 'Three-Phase Liquid-Filled Transformer',
  kind: 'LIQUID-FILLED TRANSFORMER',
  storageKey: 'candron-ds-liquid-filled-v1',
  header,
  required: ['kva', 'hvv', 'lvv'],
  parts: [
    {
      title: 'System & electrical ratings',
      tables: [{
        id: 'ratings',
        fields: [
          { k: 'kva', l: 'Rated power', o: ['75', '112.5', '150', '225', '300', '500', '750', '1000', '1500', '2000', '2500', '3000', '3750', '5000', '7500', '10000', 'Other'], u: 'kVA' },
          { k: 'phases', l: 'Phases', t: 'fixed', v: '3' },
          { k: 'freq', l: 'Frequency', o: ['60', '50', 'Other'], u: 'Hz' },
          { k: 'hvv', l: 'High voltage, line-to-line', o: ['4160', '8320', '12470', '13200', '13800', '16000', '25000', '27600', '34500', '44000', 'Other'], u: 'V' },
          { k: 'hvbil', l: 'HV BIL', o: ['60', '75', '95', '125', '150', '200', '250', 'Other'], u: 'kV' },
          { k: 'lvv', l: 'Low voltage', o: ['208Y/120', '480Y/277', '600Y/347', '480 delta', '600 delta', '4160Y/2400', 'Other'], u: 'V' },
          { k: 'lvbil', l: 'LV BIL', o: ['30', '45', '60', '75', 'Other'], u: 'kV' },
          { k: 'z', l: 'Impedance at rated kVA', o: ['Manufacturer standard', '4.50', '5.00', '5.50', '5.75', '5.90', '6.00', '6.50', '7.00', '8.00', 'Other'], u: '%' },
          { k: 'ztol', l: 'Impedance tolerance', o: ['±7.5 % (standard)', '±10 %', 'Other'] },
          { k: 'kf', l: 'K-factor', o: ['1', '4', '13', '20', 'Other'] },
          { k: 'tmin', l: 'Minimum ambient', o: ['−20', '−30', '−40', '−50', 'Other'], u: '°C' },
          { k: 'tmax', l: 'Maximum ambient', o: ['30', '40', '45', '50', 'Other'], u: '°C' },
          { k: 'elev', l: 'Elevation', o: ['0–1000', '1000–2000', '2000–3000', 'Other'], u: 'm' },
          { k: 'nll', l: 'No-load losses, max (if specified)', t: 'text', u: 'W' },
          { k: 'll', l: 'Load losses at 85 °C, max (if specified)', t: 'text', u: 'W' },
          { k: 'sc', l: 'System short-circuit capacity, HV', t: 'text', u: 'MVA' },
        ],
      }],
    },
    {
      title: 'Vector group & connection diagram',
      hint: 'Choose the HV and LV windings. The diagram and vector group update as you choose.',
      vector: true,
      tables: [{
        id: 'vector',
        fields: [
          { k: 'hv', l: 'HV winding', o: [['D', 'Delta'], ['Y', 'Wye, neutral not brought out'], ['YN', 'Wye, neutral brought out (H0)']] },
          { k: 'lv', l: 'LV winding', o: [['d', 'Delta'], ['y', 'Wye, neutral not brought out'], ['yn', 'Wye, neutral brought out (X0)'], ['zn', 'Zig-zag, neutral brought out (X0)']] },
          { k: 'clock', l: 'Phase displacement', dyn: 'clock' },
          { k: 'hvg', l: 'HV neutral grounding (H0)', o: ['Solidly grounded', 'Neutral grounding resistor (NGR)', 'High-resistance grounding (HRG)', 'Neutral grounding reactor'], show: s => s.hv === 'YN' },
          { k: 'hvg_r', l: 'HV grounding device rating', t: 'text', ph: 'Current, time and ohms, e.g. 400 A, 10 s, 39.8 Ω', show: s => s.hv === 'YN' && impedanceGrounded(s.hvg) },
          { k: 'lvg', l: 'LV neutral grounding (X0)', o: ['Solidly grounded', 'Neutral grounding resistor (NGR)', 'High-resistance grounding (HRG)', 'Neutral grounding reactor', 'Ungrounded, neutral brought out only'], show: lvNeutral },
          { k: 'lvg_r', l: 'LV grounding device rating', t: 'text', ph: 'Current, time and ohms, e.g. 5 A, continuous, 69 Ω', show: s => lvNeutral(s) && impedanceGrounded(s.lvg) },
          { k: 'ngr_sup', l: 'NGR / HRG supply', o: ['By CANDRON, mounted on transformer', 'By CANDRON, free-standing', 'By others'], show: s => (s.hv === 'YN' && impedanceGrounded(s.hvg)) || (lvNeutral(s) && impedanceGrounded(s.lvg)) },
        ],
      }],
    },
    {
      title: 'Design selections',
      hint: 'Pick one option per item. Choose “Other” to type your own value.',
      tables: [
        {
          id: 'constr', title: 'Construction & application',
          fields: [
            { k: 'type', l: 'Transformer type', o: ['Pad-mounted', 'Station-class (CSA C88)', 'Unit substation', 'Pole-mounted', 'Other'] },
            { k: 'feed', l: 'Feed', o: ['Radial', 'Loop', 'Not applicable'] },
            { k: 'front', l: 'HV front', o: ['Dead front', 'Live front'] },
            { k: 'core', l: 'Core construction', o: ['3-legged', '5-legged', 'Shell'] },
            { k: 'corem', l: 'Core material', o: ['Grain-oriented silicon steel', 'Amorphous metal'] },
            { k: 'app', l: 'Application', o: ['Distribution', 'Solar / wind', 'Rectifier / converter', 'Data centre', 'Industrial', 'Other'] },
            { k: 'inst', l: 'Installation', o: ['Outdoor', 'Indoor'] },
            { k: 'site', l: 'Site condition', o: ['Normal', 'Dusty', 'Corrosive / coastal', 'High pollution', 'Other'] },
          ],
        },
        {
          id: 'elec', title: 'Electrical',
          fields: [
            { k: 'whv', l: 'HV winding material', o: ['Copper', 'Aluminum', 'Quote both'] },
            { k: 'wlv', l: 'LV winding material', o: ['Copper', 'Aluminum', 'Quote both'] },
            { k: 'rise', l: 'Average winding rise', o: ['55 °C', '65 °C', '55/65 °C', 'Other'] },
            { k: 'fluid', l: 'Dielectric fluid', o: ['Type I mineral oil', 'Type II mineral oil (inhibited)', 'FR3 natural ester', 'Midel 7131 synthetic ester', 'Midel eN natural ester', 'Silicone', 'Other'] },
            { k: 'cool', l: 'Cooling class', o: ['ONAN', 'ONAN/ONAF', 'KNAN', 'KNAN/KNAF', 'Other'], u: 'K = less-flammable fluid' },
            { k: 'sound', l: 'Sound level', o: ['Standard per NEMA TR 1', 'NEMA TR 1 minus 3 dB', 'NEMA TR 1 minus 5 dB', 'Specified value'] },
            { k: 'sound_db', l: 'Specified sound level', t: 'text', u: 'dB(A)', show: s => s.sound === 'Specified value' },
            { k: 'eff', l: 'Efficiency standard', o: ['CSA C802.1', 'DOE 10 CFR Part 431', 'Both', 'Other'] },
            { k: 'par', l: 'Parallel operation with another unit', o: ['No', 'Yes'] },
            { k: 'par_d', l: 'Existing unit details', t: 'text', ph: 'kVA, impedance, vector group', show: s => s.par === 'Yes' },
          ],
        },
        {
          id: 'taps', title: 'Taps',
          fields: [
            { k: 'taps', l: 'HV taps', o: ['2 × 2.5 % FCAN and 2 × 2.5 % FCBN', '4 × 2.5 % FCBN', '±8 × 1.25 % (OLTC)', 'None', 'Other'] },
            { k: 'tapchg', l: 'Tap changer', o: ['De-energized (DETC), externally operated, lockable', 'De-energized (DETC), internal', 'On-load (OLTC)', 'None'] },
            { k: 'taploc', l: 'Tap changer handle location', o: ['HV compartment', 'Tank cover', 'Tank wall', 'Not applicable'] },
          ],
        },
        {
          id: 'bush', title: 'Bushings & connections',
          fields: [
            { k: 'hvb', l: 'HV bushing type', o: ['200 A bushing wells', '600 A integral bushings', 'Porcelain', 'Epoxy', 'Other'] },
            { k: 'hvbr', l: 'HV bushing rating', t: 'text', ph: 'e.g. 35 kV, 150 kV BIL' },
            { k: 'hvterm', l: 'HV terminal', o: ['Elbow (dead front)', '1-hole pad', '2-hole pad', '4-hole pad', 'Other'] },
            { k: 'hvloc', l: 'HV bushing location', o: LOC },
            { k: 'hvconn', l: 'HV connection', o: CONN },
            { k: 'hvlen', l: 'HV ATC / throat length', t: 'text', u: 'mm', show: s => needsLen(s.hvconn) },
            { k: 'hvcoup', l: 'HV coupled equipment / flange', t: 'text', ph: 'Make, model, flange drawing', show: s => closeCoupled(s.hvconn) },
            { k: 'lvb', l: 'LV bushing type', o: ['Epoxy', 'Porcelain', 'Resin monoblock', 'Other'] },
            { k: 'lvbr', l: 'LV bushing rating', t: 'text', ph: 'e.g. 1.2 kV, 30 kV BIL' },
            { k: 'lvterm', l: 'LV terminal (NEMA pad)', o: ['4-hole', '6-hole', '8-hole', '10-hole', '12-hole', 'Other'] },
            { k: 'lvloc', l: 'LV bushing location', o: LOC },
            { k: 'lvconn', l: 'LV connection', o: CONN },
            { k: 'lvlen', l: 'LV ATC / throat length', t: 'text', u: 'mm', show: s => needsLen(s.lvconn) },
            { k: 'lvcoup', l: 'LV coupled equipment / flange', t: 'text', ph: 'Make, model, flange drawing', show: s => closeCoupled(s.lvconn) },
            { k: 'entry', l: 'Cable entry', o: ['Bottom', 'Top', 'Side', 'Not applicable', 'Other'] },
            { k: 'cph', l: 'Cables per phase (HV / LV)', t: 'text', ph: 'e.g. 1 / 4' },
          ],
        },
        {
          id: 'prot', title: 'Protection & switching',
          fields: [
            { k: 'lbs', l: 'Load break switch', o: ['None', '2-position ON/OFF', '4-position loop feed (LBOR)', 'Other'] },
            { k: 'lbs_a', l: 'Load break switch rating', t: 'text', u: 'A', show: s => !!s.lbs && s.lbs !== 'None' },
            { k: 'fuse', l: 'HV fusing', o: ['None', 'Bay-O-Net expulsion', 'Bay-O-Net with current-limiting fuses (CLF)', 'Dry-well current-limiting fuses', 'Other'] },
            { k: 'arr', l: 'Surge arresters', o: ['None', 'Elbow arresters, HV side', 'Distribution class', 'Station class', 'Other'] },
            { k: 'arr_m', l: 'Arrester MCOV', t: 'text', u: 'kV', show: s => !!s.arr && s.arr !== 'None' },
            { k: 'ct', l: 'Current transformers', o: ['None', 'Neutral CT', 'HV bushing CTs', 'LV bushing CTs', 'Other'] },
            { k: 'ct_r', l: 'CT ratio / accuracy class', t: 'text', ph: 'e.g. 1200:5, C200', show: s => !!s.ct && s.ct !== 'None' },
          ],
        },
        {
          id: 'acc', title: 'Accessories',
          fields: [
            { k: 'a_lvl', l: 'Liquid level gauge', o: C4 },
            { k: 'a_tmp', l: 'Liquid temperature gauge', o: C4 },
            { k: 'a_pv', l: 'Pressure vacuum gauge', o: C4 },
            { k: 'a_prd', l: 'Pressure relief device', o: C4 },
            { k: 'a_wti', l: 'Winding temperature indicator', o: C4 },
            { k: 'a_drain', l: 'Drain and sampler valve', o: R2 },
            { k: 'a_filt', l: 'Top filter press valve', o: R2 },
            { k: 'a_fill', l: 'Fill valve', o: R2 },
            { k: 'a_schr', l: 'Schrader valve', o: R2 },
            { k: 'a_brth', l: 'Silica gel breather (conservator units)', o: R2 },
            { k: 'a_box', l: 'Lockable control box', o: ['Not required', 'NEMA 4', 'NEMA 4X (304 SS)', 'Other'] },
          ],
        },
        {
          id: 'relay', title: 'Optional relays & monitoring',
          fields: [
            { k: 'r_spr', l: 'Sudden pressure relay', o: C4 },
            { k: 'r_buch', l: 'Buchholz relay (conservator units)', o: C4 },
            { k: 'r_rpr', l: 'Rapid pressure rise relay', o: C4 },
            { k: 'r_87', l: 'Transformer protection relay (87T, 50/51)', o: R2 },
            { k: 'r_dga', l: 'Online DGA monitor', o: R2 },
            { k: 'r_oth', l: 'Other relays', t: 'text' },
          ],
        },
        {
          id: 'tank', title: 'Tank, radiators & enclosure',
          fields: [
            { k: 'tank', l: 'Tank type', o: ['Sealed', 'Sealed with nitrogen cushion', 'Conservator'] },
            { k: 'cover', l: 'Tank cover', o: ['Bolted with tamper-proof flange', 'Welded'] },
            { k: 'tankm', l: 'Tank material', o: ['Mild steel', '304 stainless steel', '316 stainless steel'] },
            { k: 'radm', l: 'Radiator material', o: ['Mild steel, painted', 'Hot-dip galvanized steel', '304 stainless steel', '316 stainless steel', 'Other'] },
            { k: 'radmt', l: 'Radiator mounting', o: ['Welded to tank', 'Removable (bolted)'] },
            { k: 'radv', l: 'Radiator valves', o: ['Butterfly valves', 'Shut-off valves (gate / ball)', 'Other'], show: s => s.radmt === 'Removable (bolted)' },
            { k: 'paint', l: 'Paint colour', o: ['ANSI 70 grey', 'ANSI 61 grey', 'Munsell green 7GY 3.29/1.5', 'RAL (specify)', 'Other'] },
            { k: 'coat', l: 'Coating', o: ['Standard liquid-coated', 'Coastal / corrosive duty (IEEE C57.12.29)', 'Other'] },
            { k: 'tamper', l: 'Tamper resistance', o: ['CSA C227.5 tamper-proof', 'Not required'] },
            { k: 'base', l: 'Base', o: ['Standard flat base', 'Bi-directional skid', 'Rollers'] },
            { k: 'gpad', l: 'Ground pads', o: ['2 × stainless steel', '4 × stainless steel', 'Other'] },
            { k: 'lift', l: 'Lifting and jacking pads', o: ['Standard', 'Other'] },
            { k: 'dims', l: 'Dimensions', o: ['Manufacturer standard', 'Custom, per drawing'] },
            { k: 'dims_d', l: 'Dimension drawing number / limits', t: 'text', show: s => s.dims === 'Custom, per drawing' },
          ],
        },
        {
          id: 'test', title: 'Testing & commercial',
          fields: [
            { k: 't_rout', l: 'Routine tests', o: ['Per IEEE C57.12.90 / CSA (standard)', 'Other'] },
            { k: 't_dga', l: 'Dissolved gas analysis (DGA)', o: R2 },
            { k: 't_sfra', l: 'Sweep frequency response (SFRA)', o: R2 },
            { k: 't_td', l: 'Tan-delta / power factor', o: R2 },
            { k: 't_rise', l: 'Temperature rise test', o: R2 },
            { k: 't_imp', l: 'Lightning impulse test', o: R2 },
            { k: 't_snd', l: 'Sound level test', o: R2 },
            { k: 't_wit', l: 'Witness testing', o: ['Not required', 'In person', 'Virtual'] },
            { k: 'cert', l: 'Certification', o: ['CSA', 'cUL / UL', 'CSA and UL', 'Other'] },
            { k: 'warr', l: 'Warranty', o: ['24/30 months (standard)', '36/42 months', 'Other'] },
            { k: 'inco', l: 'Incoterm', o: ['EXW', 'FCA', 'DAP', 'DDP', 'Other'] },
            { k: 'deliv', l: 'Delivery address', t: 'text' },
          ],
        },
      ],
    },
  ],
  notesHint: 'Site conditions, dimensional limits, utility requirements and other special requirements.',
  standards: [
    { k: 's_2274', l: 'CSA C227.4 – three-phase pad-mounted distribution transformers', o: STD },
    { k: 's_2275', l: 'CSA C227.5 – tamper resistance, pad-mounted equipment', o: STD },
    { k: 's_88', l: 'CSA C88 – power transformers (station class)', o: STD },
    { k: 's_8021', l: 'CSA C802.1 – minimum efficiency, liquid-filled', o: STD },
    { k: 's_1200', l: 'IEEE C57.12.00 – general requirements', o: STD },
    { k: 's_1290', l: 'IEEE C57.12.90 – test code', o: STD },
    { k: 's_1234', l: 'IEEE C57.12.34 – three-phase pad-mounted', o: STD },
    { k: 's_doe', l: 'DOE 10 CFR Part 431 – US efficiency', o: STD },
    { k: 's_util', l: 'Utility / customer specification', t: 'text', ph: 'Name and number' },
  ],
  signer: { name: 'Neel Goyal, P.Eng.', title: 'Engineering Sales Manager' },
  footer: { left: 'ENGINEERED · SOURCED · WITNESS-TESTED · DELIVERED', right: 'HST # 703930809RT001' },
}
