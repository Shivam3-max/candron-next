import type { ReactNode } from 'react'
import type { Values } from '@/lib/datasheets/types'
import { describeClock, vectorCode, WINDING_NAMES } from '@/lib/datasheets/vector'

const R = 78
const r1 = (n: number) => Math.round(n * 10) / 10

/** Point at radius r and angle deg (0° = straight up, clockwise) */
function pt(cx: number, cy: number, r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180
  return [r1(cx + r * Math.sin(a)), r1(cy - r * Math.cos(a))]
}

function Ground({ x, y }: { x: number; y: number }) {
  return <path className="ds-w" d={`M${x - 14} ${y}H${x + 14}M${x - 9} ${y + 6}H${x + 9}M${x - 4} ${y + 12}H${x + 4}`} />
}

/** Neutral lead from the star point down to its grounding device */
function Neutral({ cx, cy, angles, label, grounding }: { cx: number; cy: number; angles: number[]; label: string; grounding?: string }) {
  // Run the lead out through the gap between phases that points most nearly downwards
  const gaps = angles.map(a => (((a + 60) % 360) + 360) % 360)
  const g = gaps.reduce((best, x) => (Math.abs(x - 180) < Math.abs(best - 180) ? x : best))
  const [qx, qy] = pt(cx, cy, R * 0.42, g)
  const yb = cy + R + 6
  const left = qx < cx
  let device: ReactNode
  if (/NGR|HRG/.test(grounding ?? '')) {
    device = <>
      <path className="ds-w" d={`M${qx} ${yb}l6 3l-12 6l12 6l-12 6l12 6l-6 3V${yb + 38}`} />
      <text x={qx + 14} y={yb + 22} className="ds-sm">{/HRG/.test(grounding ?? '') ? 'HRG' : 'NGR'}</text>
      <Ground x={qx} y={yb + 38} />
    </>
  } else if (/reactor/i.test(grounding ?? '')) {
    device = <>
      <path className="ds-w" d={`M${qx} ${yb}a5 5 0 0 1 0 8a5 5 0 0 1 0 8a5 5 0 0 1 0 8V${yb + 38}`} />
      <text x={qx + 14} y={yb + 22} className="ds-sm">Reactor</text>
      <Ground x={qx} y={yb + 38} />
    </>
  } else if (/Solidly/.test(grounding ?? '')) {
    device = <><path className="ds-w" d={`M${qx} ${yb}V${yb + 14}`} /><Ground x={qx} y={yb + 14} /></>
  } else {
    device = <>
      <circle cx={qx} cy={yb + 5} r={5} className="ds-term" />
      <text x={qx + 12} y={yb + 9} className="ds-sm">{/Ungrounded/.test(grounding ?? '') ? 'ungrounded' : 'grounding not set'}</text>
    </>
  }
  return <>
    <circle cx={cx} cy={cy} r={4} className="ds-dot" />
    <text x={cx + (left ? 10 : -10)} y={cy - 8} className="ds-tl" textAnchor={left ? 'start' : 'end'}>{label}</text>
    <path className="ds-w" d={`M${cx} ${cy}L${qx} ${qy}V${yb}`} />
    {device}
  </>
}

function Winding({ type, cx, cy, rot, prefix, neutral, grounding }: {
  type: string; cx: number; cy: number; rot: number; prefix: 'H' | 'X'; neutral: string; grounding?: string
}) {
  const angles = [rot, rot + 240, rot + 120]
  const tips = angles.map(a => pt(cx, cy, R, a))
  const t = type.toLowerCase()
  let coils: ReactNode
  if (t === 'd') {
    coils = <path className="ds-w" d={`M${tips.map(p => `${p[0]} ${p[1]}`).join('L')}Z`} />
  } else if (t === 'zn') {
    coils = angles.map((a, i) => {
      const m = pt(cx, cy, R / Math.sqrt(3), a - 30)
      return <path key={i} className="ds-w" d={`M${cx} ${cy}L${m[0]} ${m[1]}L${tips[i][0]} ${tips[i][1]}`} />
    })
  } else {
    coils = tips.map((p, i) => <path key={i} className="ds-w" d={`M${cx} ${cy}L${p[0]} ${p[1]}`} />)
  }
  return <g>
    {coils}
    {angles.map((a, i) => {
      const [lx, ly] = pt(cx, cy, R + 20, a)
      return <g key={i}>
        <circle cx={tips[i][0]} cy={tips[i][1]} r={5} className="ds-term" />
        <text x={lx} y={ly + 5} className="ds-tl" textAnchor="middle">{prefix}{i + 1}</text>
      </g>
    })}
    {neutral && <Neutral cx={cx} cy={cy} angles={angles} label={neutral} grounding={grounding} />}
  </g>
}

export default function VectorDiagram({ s }: { s: Values }) {
  const code = vectorCode(s)
  if (!code) {
    return <div className="ds-diagram"><div className="ds-empty">Choose the HV winding, LV winding and phase displacement to draw the vector diagram.</div></div>
  }
  const h = Number(s.clock)
  const lag = h * 30
  const cxH = 170, cxL = 510, cy = 140
  const [r0x, r0y] = pt(cxL, cy, 78, 0)
  const [a1x, a1y] = pt(cxL, cy, 34, 0)
  const [a2x, a2y] = pt(cxL, cy, 34, lag)
  const [mx, my] = pt(cxL, cy, 52, lag > 180 ? (lag - 360) / 2 : lag / 2)
  return (
    <div className="ds-diagram">
      <div className="ds-code">
        <span className="ds-code-big">{code}</span>
        <span className="ds-code-what">{describeClock(s.clock)}{code === 'Dyn1' ? ' · ANSI standard connection' : ''}</span>
      </div>
      <svg viewBox="0 0 680 330" role="img" aria-label={`Vector diagram ${code}`}>
        <Winding type={s.hv} cx={cxH} cy={cy} rot={0} prefix="H" neutral={s.hv === 'YN' ? 'H0' : ''} grounding={s.hvg} />
        {h !== 0 && <>
          <path className="ds-ref" d={`M${cxL} ${cy}L${r0x} ${r0y}`} />
          <path className="ds-ref" d={`M${a1x} ${a1y}A34 34 0 0 ${lag > 180 ? 0 : 1} ${a2x} ${a2y}`} />
          <text x={mx} y={my + 4} className="ds-sm" textAnchor="middle">{lag > 180 ? 360 - lag : lag}°</text>
        </>}
        <Winding type={s.lv} cx={cxL} cy={cy} rot={lag} prefix="X" neutral={s.lv === 'yn' || s.lv === 'zn' ? 'X0' : ''} grounding={s.lvg} />
        <text x={cxH} y={318} className="ds-cap" textAnchor="middle">HV winding: {WINDING_NAMES[s.hv]}</text>
        <text x={cxL} y={318} className="ds-cap" textAnchor="middle">LV winding: {WINDING_NAMES[s.lv]}</text>
      </svg>
    </div>
  )
}
