'use client'
import { useState } from 'react'
import { parseRatio, fmt, nextStandardKva } from '@/lib/calc'
import Link from 'next/link'
import { HeroArt } from '@/components/LineArt'
import JsonLd from '@/components/JsonLd'
import { faqLd } from '@/lib/seo'
import ConversionChart from '@/components/resources/ConversionChart'

const HP_TO_KW = 0.7457

// Conversion chart at the calculator's default values: 90% efficiency, 0.85 power factor
const CHART_HP = [1, 2, 3, 5, 7.5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 100, 125, 150, 200, 250, 300, 350, 400, 450, 500]
const hpToKva = (hp: number) => (hp * HP_TO_KW) / (0.9 * 0.85)
const ampsAt = (kva: number, v: number) => fmt((kva * 1000) / (Math.sqrt(3) * v), 1)
const CHART = CHART_HP.map(hp => {
  const kva = hpToKva(hp)
  const size = nextStandardKva(kva * 1.25)
  return [`${fmt(hp, 1)} HP`, `${fmt((hp * HP_TO_KW) / 0.9, 1)} kW`, `${fmt(kva, kva < 10 ? 2 : 1)} kVA`, `${ampsAt(kva, 600)} A`, `${ampsAt(kva, 480)} A`, `${ampsAt(kva, 208)} A`, size ? `${fmt(size, 1)} kVA` : 'Custom']
})

export default function HpKvaCalculatorPage() {
  const [hp, setHp] = useState('')
  const [kva, setKva] = useState('')
  const [efficiency, setEfficiency] = useState('90')
  const [pf, setPf] = useState('0.85')
  const [result, setResult] = useState<{ hp: string; kw: string; kva: string; amps600: string; amps480: string; amps208: string } | null>(null)
  const [error, setError] = useState('')
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  function calculate() {
    setError(''); setResult(null)
    const hpVal = parseFloat(hp)
    const kvaVal = parseFloat(kva)
    const eta = parseRatio(efficiency)
    const pfVal = parseRatio(pf)
    if (isNaN(eta)) { setError('Enter motor efficiency as a percentage (90) or a decimal (0.90).'); return }
    if (isNaN(pfVal)) { setError('Enter power factor as a decimal (0.85) or a percentage (85).'); return }
    const hasHp = !isNaN(hpVal) && hp.trim() !== '' && hpVal > 0
    const hasKva = !isNaN(kvaVal) && kva.trim() !== '' && kvaVal > 0
    if (!hasHp && !hasKva) { setError('Enter Horsepower or kVA to calculate.'); return }
    if (hasHp && hasKva) { setError('Enter only one value — HP or kVA — and leave the other blank.'); return }

    let kwResult: number, kvaResult: number
    if (hasHp) {
      kwResult = (hpVal * HP_TO_KW) / eta
      kvaResult = kwResult / pfVal
    } else {
      kvaResult = kvaVal
      kwResult = kvaResult * pfVal
    }
    setResult({
      hp: fmt(hasHp ? hpVal : (kwResult * eta) / HP_TO_KW, 1),
      kw: fmt(kwResult),
      kva: fmt(kvaResult),
      amps600: fmt((kvaResult * 1000) / (Math.sqrt(3) * 600), 1),
      amps480: fmt((kvaResult * 1000) / (Math.sqrt(3) * 480), 1),
      amps208: fmt((kvaResult * 1000) / (Math.sqrt(3) * 208), 1),
    })
  }

  function reset() { setHp(''); setKva(''); setResult(null); setError('') }

  const faqs = [
    { q: 'How many kVA is 1 HP?', a: 'About 0.975 kVA, for a motor at 90% efficiency and 0.85 power factor: 0.7457 ÷ (0.90 × 0.85) = 0.975. Small motors are less efficient and have a lower power factor, so a 1 HP motor can draw noticeably more than this. Use the nameplate values when you have them.' },
    { q: 'What is the formula for HP to kVA for a 3-phase motor?', a: 'kVA = (HP × 0.7457) ÷ (efficiency × power factor). The same formula works for single-phase and three-phase motors, because it is about power, not phases. Phases matter when you turn kVA into amps: for three-phase, amps = kVA × 1,000 ÷ (1.732 × volts).' },
    { q: 'How many HP is 100 kVA?', a: 'A 100 kVA supply can carry about 103 HP of running motor load at 90% efficiency and 0.85 power factor: HP = kVA × power factor × efficiency ÷ 0.7457. Leave room for starting and growth, so a 100 kVA supply is usually matched to 75–80 HP of motors.' },
    { q: 'Why does motor horsepower not equal kVA directly?', a: 'HP is a unit of mechanical output power. To find the electrical power drawn, you must account for motor efficiency (heat loss in the motor) and power factor (reactive vs real power). A typical 90% efficient motor at 0.85 PF requires about 0.975 kVA per horsepower.' },
    { q: 'What efficiency and power factor should I use?', a: 'For NEMA Premium Efficiency motors, efficiency ranges from 88% (small motors) to 96% (large motors). Power factor is typically 0.82–0.90 at full load and drops significantly at partial loads. Check the motor nameplate or use 90% efficiency and 0.85 PF as conservative estimates.' },
    { q: 'How do I size a transformer for a motor?', a: 'Calculate the motor kVA, then size the transformer to at least 125% of that value (divide kVA by 0.8) to allow for motor starting inrush current, which can be 6–8× full-load current for direct-on-line starts. For VFD applications, the starting surge is eliminated and a smaller transformer may be acceptable.' },
    { q: 'Can I run multiple motors on one transformer?', a: 'Yes — add the kVA of all running motors, plus typically 1–1.5× the largest motor kVA for starting the largest motor at the same time as the others are running. This is called the "largest motor starting" scenario. Use our kVA Calculator for the final transformer sizing.' },
  ]

  return (
    <>
      <div className="page-hero" style={{ minHeight: 'auto', paddingBottom: '4rem' }}>
        <div className="page-hero-bg" style={{ background: 'linear-gradient(135deg,#05091F 0%,#060d35 60%,#040818 100%)' }}>
          <div className="absolute inset-0 opacity-[.06]" style={{ backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 39px,#0047FF 39px,#0047FF 40px),repeating-linear-gradient(90deg,transparent,transparent 39px,#0047FF 39px,#0047FF 40px)' }} />
        </div>
      <HeroArt kind="res-hpkva" />
        <div className="container page-hero-content">
          <div className="breadcrumb">
            <Link href="/">Home</Link> / <Link href="/resources">Resources</Link> / <span>HP to kVA Calculator</span>
          </div>
          <div className="label label-white">Motor & Transformer Sizing</div>
          <h1 style={{ fontSize: 'clamp(1.89rem, 4vw, 2.73rem)' }}>
            HP to kVA
            <br /><em>Calculator</em>
          </h1>
          <p className="lead mt-4" style={{ maxWidth: '520px' }}>
            <strong>1 HP is about 0.975 kVA</strong> for a motor at 90% efficiency and 0.85 power factor. Enter your motor’s values below, or use the <a href="#hp-kva-chart" style={{ color: '#fff', textDecoration: 'underline' }}>1–500 HP chart</a>.
          </p>
        </div>
      </div>

      <div className="section bg-off" style={{ paddingTop: '4rem', paddingBottom: '5rem' }}>
        <div className="container">
          <div className="flex flex-col-reverse lg:flex-row gap-16 items-start">

            <div className="flex-1 min-w-0">
              <div className="label mb-4">How It Works</div>
              <h2 className="mb-6" style={{ fontSize: 'clamp(1.54rem, 2.5vw, 1.995rem)' }}>From Motor Nameplate to Transformer kVA</h2>
              <div className="flex flex-col gap-5">
                {[
                  { n: '01', t: 'Find Motor HP & Nameplate Data', b: 'Locate the motor nameplate for horsepower rating, efficiency (%), and power factor. If unlisted, use NEMA Premium values: 90% efficiency and 0.85 PF are typical for motors 5–100 HP.' },
                  { n: '02', t: 'Convert HP to Real Power (kW)', b: 'One mechanical horsepower equals 0.7457 kW of output. Divide by motor efficiency to get the electrical input: kW = HP × 0.7457 ÷ η. This accounts for heat losses in the motor windings.' },
                  { n: '03', t: 'Apply Power Factor for kVA', b: 'kVA = kW ÷ Power Factor. The difference between kW and kVA is reactive power drawn by the motor\'s magnetic field — real work the transformer must supply but that does no mechanical work.' },
                  { n: '04', t: 'Size the Transformer', b: 'The calculated kVA is for steady-state running. For direct-on-line starts, multiply by 1.25–1.5 to handle inrush. For VFD-driven motors the drive limits inrush, so a tighter margin is acceptable.' },
                ].map(s => (
                  <div key={s.n} className="flex gap-5 bg-white p-5 rounded-[14px] border border-[#E8ECF5]">
                    <div className="w-10 h-10 min-w-[2.5rem] rounded-[10px] bg-blue/[.08] flex items-center justify-center font-mono text-[.8125rem] font-bold text-blue tracking-[.1em]">{s.n}</div>
                    <div>
                      <div className="font-title font-bold text-navy text-[1.125rem] mb-[.35rem]">{s.t}</div>
                      <p className="font-mono text-[1.0625rem] text-gray leading-[1.65] m-0">{s.b}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 bg-navy rounded-[16px] p-7">
                <div className="font-mono text-[.8125rem] text-blue tracking-[.22em] uppercase mb-5">Conversion Formulas</div>
                <div className="flex flex-col gap-4">
                  {[
                    { label: 'Real Power (kW)', formula: 'kW = HP × 0.7457 ÷ Motor Efficiency' },
                    { label: 'Apparent Power (kVA)', formula: 'kVA = kW ÷ Power Factor' },
                    { label: 'Combined', formula: 'kVA = (HP × 0.7457) ÷ (η × PF)' },
                  ].map(row => (
                    <div key={row.label}>
                      <div className="font-mono text-[.875rem] text-white/[.68] tracking-[.1em] uppercase mb-2">{row.label}</div>
                      <div className="font-mono text-[1.125rem] text-white bg-white/[.06] rounded-[8px] px-4 py-3">{row.formula}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-5 pt-5 border-t border-white/[.08]">
                  <div className="font-mono text-[.8125rem] text-white/[.68] tracking-[.12em] uppercase mb-3">Typical NEMA Premium Efficiency (Full Load)</div>
                  <div className="grid grid-cols-3 gap-2">
                    {[['5 HP','89.5%','0.83'],['15 HP','91.7%','0.86'],['50 HP','93.6%','0.88'],['100 HP','95.0%','0.89'],['200 HP','95.4%','0.90'],['500 HP','96.2%','0.91']].map(([hp, eff, pf]) => (
                      <div key={hp} className="bg-white/[.05] rounded-[8px] px-3 py-2 text-center">
                        <div className="font-display font-bold text-white text-[1rem]">{hp}</div>
                        <div className="font-mono text-[.875rem] text-white/[.68] mt-[.2rem]">η {eff} · PF {pf}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <div className="font-mono text-[.8125rem] text-blue tracking-[.22em] uppercase mb-5">FAQ</div>
                <div className="flex flex-col gap-2">
                  <JsonLd data={faqLd(faqs)} />
                  {faqs.map((f, i) => (
                    <div key={i} className={`bg-white rounded-[12px] border border-[#E8ECF5] overflow-hidden transition-[box-shadow] duration-200 ${openFaq === i ? 'shadow-[0_4px_20px_rgba(5,9,31,.08)]' : ''}`}>
                      <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full text-left bg-transparent border-0 py-[1rem] px-5 flex items-center justify-between gap-3 cursor-pointer">
                        <span className="font-title font-bold text-navy text-[1.0625rem] leading-[1.4]">{f.q}</span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`shrink-0 text-gray transition-[transform] duration-[.25s] ${openFaq === i ? 'rotate-180' : ''}`}><path d="M6 9l6 6 6-6"/></svg>
                      </button>
                      <div className={`overflow-hidden transition-[max-height] duration-[.3s] ease-[ease] ${openFaq === i ? 'max-h-[400px]' : 'max-h-0'}`}>
                        <p className="py-0 px-5 pb-4 font-mono text-[1.0625rem] text-gray leading-[1.7] m-0">{f.a}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="w-full lg:w-[420px] shrink-0 lg:sticky lg:top-[100px]">
              <div className="bg-white rounded-[20px] border border-[#E8ECF5] p-7 shadow-[0_4px_32px_rgba(5,9,31,.08)]">
                <div className="font-mono text-[.8125rem] text-blue tracking-[.22em] uppercase mb-5">HP → kVA Calculator</div>

                <div className="flex flex-col gap-4 mb-5">
                  <div>
                    <label className="block font-mono text-[.875rem] font-bold tracking-[.12em] uppercase text-gray mb-[.45rem]">Horsepower (HP)</label>
                    <input type="number" min="0" value={hp} onChange={e => { setHp(e.target.value); setKva(''); setResult(null); setError('') }} placeholder="e.g. 50" className="w-full px-4 py-[.85rem] border-[1.5px] border-[#E8ECF5] rounded-[10px] font-title text-[1.125rem] font-semibold text-navy bg-white outline-none transition-[border-color] duration-200 focus:border-blue box-border placeholder:text-[#C8CDD9] placeholder:font-normal" />
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-px bg-[#E8ECF5]" />
                    <span className="font-mono text-[.875rem] text-gray/60 tracking-[.1em]">OR SOLVE FROM</span>
                    <div className="flex-1 h-px bg-[#E8ECF5]" />
                  </div>
                  <div>
                    <label className="block font-mono text-[.875rem] font-bold tracking-[.12em] uppercase text-gray mb-[.45rem]">Known kVA</label>
                    <input type="number" min="0" value={kva} onChange={e => { setKva(e.target.value); setHp(''); setResult(null); setError('') }} placeholder="Leave blank if solving" className="w-full px-4 py-[.85rem] border-[1.5px] border-[#E8ECF5] rounded-[10px] font-title text-[1.125rem] font-semibold text-navy bg-white outline-none transition-[border-color] duration-200 focus:border-blue box-border placeholder:text-[#C8CDD9] placeholder:font-normal" />
                  </div>
                  <div className="h-px bg-[#E8ECF5]" />
                  <div>
                    <label className="block font-mono text-[.875rem] font-bold tracking-[.12em] uppercase text-gray mb-[.45rem]">Motor Efficiency (90 or 0.90)</label>
                    <input type="number" min="1" max="100" value={efficiency} onChange={e => { setEfficiency(e.target.value); setResult(null) }} placeholder="90" className="w-full px-4 py-[.85rem] border-[1.5px] border-[#E8ECF5] rounded-[10px] font-title text-[1.125rem] font-semibold text-navy bg-white outline-none transition-[border-color] duration-200 focus:border-blue box-border placeholder:text-[#C8CDD9] placeholder:font-normal" />
                  </div>
                  <div>
                    <label className="block font-mono text-[.875rem] font-bold tracking-[.12em] uppercase text-gray mb-[.45rem]">Power Factor (0.85 or 85)</label>
                    <input type="number" min="0.01" max="1" step="0.01" value={pf} onChange={e => { setPf(e.target.value); setResult(null) }} placeholder="0.85" className="w-full px-4 py-[.85rem] border-[1.5px] border-[#E8ECF5] rounded-[10px] font-title text-[1.125rem] font-semibold text-navy bg-white outline-none transition-[border-color] duration-200 focus:border-blue box-border placeholder:text-[#C8CDD9] placeholder:font-normal" />
                  </div>
                </div>

                <div className="flex gap-3 mb-4">
                  <button onClick={calculate} className="btn btn-primary flex-1 justify-center">Calculate</button>
                  <button onClick={reset} className="btn btn-outline-blue px-5">Clear</button>
                </div>

                {error && <p className="font-mono text-[1rem] text-[#dc2626] text-center mb-3 mt-[-0.5rem]">{error}</p>}

                {result && (
                  <div className="bg-navy rounded-[14px] p-6">
                    <div className="text-center mb-4 pb-4 border-b border-white/[.1]">
                      <div className="font-mono text-[.8125rem] tracking-[.22em] text-white/[.68] uppercase mb-1">Motor Load</div>
                      <div className="font-display font-black text-[1.89rem] text-white leading-none">{result.hp}</div>
                      <div className="font-mono text-[1rem] text-blue/80 mt-[.3rem]">HP</div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="text-center">
                        <div className="font-mono text-[.8125rem] tracking-[.22em] text-white/[.68] uppercase mb-1">Real Power</div>
                        <div className="font-display font-black text-[1.89rem] text-white leading-none">{result.kw}</div>
                        <div className="font-mono text-[1rem] text-blue/80 mt-[.3rem]">kW</div>
                      </div>
                      <div className="text-center">
                        <div className="font-mono text-[.8125rem] tracking-[.22em] text-white/[.68] uppercase mb-1">Apparent Power</div>
                        <div className="font-display font-black text-[1.89rem] text-white leading-none">{result.kva}</div>
                        <div className="font-mono text-[1rem] text-blue/80 mt-[.3rem]">kVA</div>
                      </div>
                    </div>
                    <div className="border-t border-white/[.1] pt-4 mt-2">
                      <div className="font-mono text-[.8125rem] text-white/[.68] uppercase tracking-[.1em] mb-3">Full-Load Current (3-Phase)</div>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="bg-white/[.06] rounded-[8px] p-3 text-center">
                          <div className="font-mono text-[.875rem] text-white/[.68] mb-1">@ 600 V</div>
                          <div className="font-display font-bold text-white text-[1.25rem]">{result.amps600} A</div>
                        </div>
                        <div className="bg-white/[.06] rounded-[8px] p-3 text-center">
                          <div className="font-mono text-[.875rem] text-white/[.68] mb-1">@ 480 V</div>
                          <div className="font-display font-bold text-white text-[1.25rem]">{result.amps480} A</div>
                        </div>
                        <div className="bg-white/[.06] rounded-[8px] p-3 text-center">
                          <div className="font-mono text-[.875rem] text-white/[.68] mb-1">@ 208 V</div>
                          <div className="font-display font-bold text-white text-[1.25rem]">{result.amps208} A</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-5 pt-5 border-t border-[#E8ECF5]">
                  <div className="font-mono text-[.8125rem] text-gray/60 tracking-[.12em] uppercase mb-3">Other Calculators</div>
                  <div className="flex flex-col gap-2">
                    {[
                      { href: '/resources/kva-calculator', label: 'kVA Calculator' },
                      { href: '/resources/kw-kva-calculator', label: 'kW to kVA Converter' },
                      { href: '/resources/fault-current-calculator', label: 'Fault Current Calculator' },
                    ].map(l => (
                      <Link key={l.href} href={l.href} className="flex items-center justify-between py-[.65rem] px-4 rounded-[8px] bg-[#F8FAFF] border border-[#E8ECF5] no-underline group hover:border-blue transition-[border-color] duration-150">
                        <span className="font-mono text-[1rem] font-semibold text-navy">{l.label}</span>
                        <span className="font-mono text-[.875rem] text-blue group-hover:translate-x-[2px] transition-transform duration-150">→</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <ConversionChart
        id="hp-kva-chart"
        label="Conversion Chart"
        title="HP to kVA chart, 1 to 500 HP"
        answer={<>Multiply horsepower by <strong>0.975</strong> to get kVA at 90% efficiency and 0.85 power factor. The last column is the next standard three-phase transformer size after adding 25% for starting and growth.</>}
        columns={['Motor', 'Input power', 'Running kVA', 'Amps at 600 V', 'Amps at 480 V', 'Amps at 208 V', 'Transformer size']}
        rows={CHART}
        note={<>Calculated values for estimating. Motors below about 5 HP have lower efficiency and power factor, so their real kVA is higher. Size conductors and protection from the motor tables in the Canadian Electrical Code and the nameplate, not from this chart. For large motors started across the line, check the <Link href="/blog/motor-starting-transformer-voltage-dip">voltage dip at start</Link>.</>}
        examples={[
          { q: 'Example: 50 HP to kVA', a: <>50 × 0.7457 = 37.3 kW at the shaft. Divide by 0.90 efficiency for 41.4 kW of input, then by 0.85 power factor for <strong>48.7 kVA</strong>. With 25% added that is 60.9 kVA, so the next standard size is a <Link href="/inventory#stock">75 kVA transformer</Link>.</> },
          { q: 'Example: 100 HP to kVA', a: <>100 × 0.7457 ÷ (0.90 × 0.85) = <strong>97.5 kVA</strong>, or about 94 A at 600 V. With 25% added that is 121.8 kVA, so the next standard size is 150 kVA.</> },
          { q: 'kVA back to HP', a: <>HP = kVA × power factor × efficiency ÷ 0.7457. A 75 kVA transformer can carry about <strong>77 HP</strong> of running motors with no margin left, or about 60 HP with 25% kept in reserve.</> },
        ]}
      />

      <div className="cta-band">
        <div className="container">
          <div className="cta-band-inner">
            <h2 className="rv">Need a Transformer for Your Motor Load?</h2>
            <p className="lead rv !text-white/[.6] !max-w-[480px]">Our team can specify a transformer matched to your exact motor configuration — single motor, multi-motor bus, or VFD-driven loads.</p>
            <div className="flex gap-4 justify-center flex-wrap rv">
              <Link href="/contact?product=transformer" className="btn btn-primary btn-lg mag">Request a Quote</Link>
              <Link href="/products/transformers" className="btn btn-outline btn-lg mag">View Transformers →</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
