import type { Diagram as D, Glyph } from '@/lib/configurator/types'

/** Live one-line drawing of the configured equipment. Pure SVG; colours come from CSS (currentColor + classes). */
export function Diagram({ d }: { d: D }) {
  if (d.kind === 'xfmr') return <Xfmr d={d} />
  if (d.kind === 'bus') return <Bus d={d} />
  if (d.kind === 'loadbank') return <LoadBank d={d} />
  return <Room d={d} />
}

const Q = ({ v, fallback = '—' }: { v?: string; fallback?: string }) => <>{v || fallback}</>

function ConnMark({ c, x, y }: { c?: 'D' | 'Y' | 'A'; x: number; y: number }) {
  if (c === 'D') return <path className="cf-d-mark" d={`M${x} ${y - 7} L${x + 7} ${y + 5} L${x - 7} ${y + 5} Z`} />
  if (c === 'Y') return <path className="cf-d-mark" d={`M${x} ${y} L${x} ${y + 7} M${x} ${y} L${x - 6} ${y - 5} M${x} ${y} L${x + 6} ${y - 5}`} />
  if (c === 'A') return <text className="cf-d-small" x={x} y={y + 4} textAnchor="middle">auto</text>
  return null
}

function Xfmr({ d }: { d: Extract<D, { kind: 'xfmr' }> }) {
  return (
    <svg viewBox="0 0 320 250" className="cf-diagram" role="img" aria-label={`One-line: ${d.hv ?? 'primary'} to ${d.lv ?? 'secondary'}, ${d.rating ?? ''}`}>
      <line className="cf-d-w" x1="110" y1="22" x2="110" y2="78" />
      <circle className="cf-d-dot" cx="110" cy="22" r="3.5" />
      <circle className="cf-d-w cf-d-coil" cx="110" cy="104" r="27" />
      <circle className="cf-d-w cf-d-coil" cx="110" cy="142" r="27" />
      <ConnMark c={d.hvConn} x={110} y={98} />
      <ConnMark c={d.lvConn} x={110} y={148} />
      <line className="cf-d-w" x1="110" y1="169" x2="110" y2="226" />
      <path className="cf-d-w" d="M100 226 h20 M104 231 h12 M108 236 h4" />
      <text className="cf-d-lbl" x="126" y="26">HV</text>
      <text className="cf-d-val" x="126" y="46"><Q v={d.hv} /></text>
      <text className="cf-d-lbl" x="126" y="196">LV</text>
      <text className="cf-d-val" x="126" y="216"><Q v={d.lv} /></text>
      <text className="cf-d-big" x="160" y="122">{d.rating ?? '— kVA'}</text>
      {d.caption && <text className="cf-d-small" x="160" y="142">{d.caption}</text>}
    </svg>
  )
}

function Breaker({ x, y, kind }: { x: number; y: number; kind?: string }) {
  if (kind === 'switch') return <path className="cf-d-w" d={`M${x} ${y} l9 -14 M${x} ${y + 2} v6`} />
  return <rect className="cf-d-w cf-d-fill" x={x - 6} y={y - 6} width="12" height="12" rx="1.5" />
}

function Bus({ d }: { d: Extract<D, { kind: 'bus' }> }) {
  const n = d.feeders
  const x0 = 40, x1 = 280, step = (x1 - x0) / (n - 1)
  return (
    <svg viewBox="0 0 320 250" className="cf-diagram" role="img" aria-label={`One-line: ${d.source ?? ''} bus ${d.bus ?? ''} with ${n} feeders`}>
      <circle className="cf-d-dot" cx="160" cy="20" r="3.5" />
      <line className="cf-d-w" x1="160" y1="20" x2="160" y2="96" />
      {d.main ? <Breaker x={160} y={64} kind={d.main === 'switch' ? 'switch' : undefined} /> : null}
      <text className="cf-d-lbl" x="174" y="28">{d.mv ? 'MV SOURCE' : 'SOURCE'}</text>
      <text className="cf-d-val" x="174" y="47"><Q v={d.source} /></text>
      <line className="cf-d-bus" x1="28" y1="100" x2="292" y2="100" />
      <text className="cf-d-small" x="28" y="88">{d.bus ?? 'Main bus'}</text>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + i * step
        return (
          <g key={i}>
            <line className="cf-d-w" x1={x} y1="100" x2={x} y2="196" />
            <Breaker x={x} y={142} kind={d.main === 'switch' ? 'switch' : undefined} />
            <path className="cf-d-w" d={`M${x - 5} 196 l5 8 l5 -8`} />
          </g>
        )
      })}
      {d.caption && <text className="cf-d-small" x="160" y="236" textAnchor="middle">{d.caption}</text>}
    </svg>
  )
}

function LoadBank({ d }: { d: Extract<D, { kind: 'loadbank' }> }) {
  const zig = 'M0 0 l6 -8 l12 16 l12 -16 l12 16 l12 -16 l12 16 l6 -8'
  return (
    <svg viewBox="0 0 320 250" className="cf-diagram" role="img" aria-label={`Load bank ${d.rating ?? ''} at ${d.volts ?? ''}`}>
      <circle className="cf-d-w" cx="56" cy="110" r="24" />
      <text className="cf-d-lbl" x="56" y="115" textAnchor="middle">{d.dc ? 'BATT' : 'GEN'}</text>
      <line className="cf-d-w" x1="80" y1="110" x2="130" y2="110" />
      <rect className="cf-d-w cf-d-fill" x="130" y="62" width="150" height={d.reactive ? 120 : 96} rx="6" />
      <path className="cf-d-w" transform="translate(160 100)" d={zig} />
      <text className="cf-d-small" x="250" y="104">R</text>
      {d.reactive && <path className="cf-d-w" d="M160 148 q9 -16 18 0 q9 -16 18 0 q9 -16 18 0 q9 -16 18 0" />}
      {d.reactive && <text className="cf-d-small" x="250" y="152">L</text>}
      <text className="cf-d-lbl" x="56" y="168" textAnchor="middle">{d.dc ? 'DC' : 'AC'}</text>
      <text className="cf-d-val" x="56" y="188" textAnchor="middle"><Q v={d.volts} /></text>
      <text className="cf-d-big" x="205" y="218" textAnchor="middle">{d.rating ?? '— kW'}</text>
      {d.caption && <text className="cf-d-small" x="205" y="238" textAnchor="middle">{d.caption}</text>}
    </svg>
  )
}

function Room({ d }: { d: Extract<D, { kind: 'room' }> }) {
  const blocks = d.blocks.slice(0, 8)
  return (
    <svg viewBox="0 0 320 250" className="cf-diagram" role="img" aria-label={`E-house holding ${blocks.join(', ') || 'equipment'}`}>
      <rect className="cf-d-w" x="20" y="40" width="280" height="160" rx="4" />
      <path className="cf-d-w" d="M20 200 h280 M34 200 v14 M286 200 v14 M20 214 h280" />
      {blocks.length === 0 && <text className="cf-d-small" x="160" y="124" textAnchor="middle">Pick the equipment inside</text>}
      {blocks.map((b, i) => {
        const col = i % 2, row = Math.floor(i / 2)
        return (
          <g key={b}>
            <rect className="cf-d-w cf-d-fill" x={34 + col * 134} y={52 + row * 36} width="118" height="28" rx="3" />
            <text className="cf-d-tiny" x={93 + col * 134} y={70 + row * 36} textAnchor="middle">{b.length > 22 ? b.slice(0, 21) + '…' : b}</text>
          </g>
        )
      })}
      {d.caption && <text className="cf-d-small" x="20" y="28">{d.caption}</text>}
    </svg>
  )
}

/** Small line icons for the family picker */
export function FamilyGlyph({ g }: { g: Glyph }) {
  const common = { className: 'cf-glyph', viewBox: '0 0 48 48', 'aria-hidden': true as const }
  switch (g) {
    case 'xfmr-dry':
      return <svg {...common}><circle cx="24" cy="18" r="9" /><circle cx="24" cy="30" r="9" /><path d="M24 3v6M24 39v6" /></svg>
    case 'xfmr-mv':
      return <svg {...common}><rect x="8" y="10" width="32" height="30" rx="2" /><path d="M16 16v18M24 16v18M32 16v18M12 10V5M36 10V5" /></svg>
    case 'xfmr-pad':
      return <svg {...common}><path d="M6 40h36" /><rect x="10" y="14" width="28" height="26" rx="2" /><path d="M24 14v26M15 20h4M29 20h4" /></svg>
    case 'xfmr-sub':
      return <svg {...common}><rect x="12" y="18" width="24" height="22" rx="1" /><path d="M16 18V8M24 18V6M32 18V8M6 22h6M6 28h6M6 34h6M36 22h6M36 28h6M36 34h6" /></svg>
    case 'swbd':
      return <svg {...common}><rect x="6" y="8" width="36" height="34" rx="1.5" /><path d="M18 8v34M30 8v34M10 14h4M10 20h4M22 14h4M22 20h4M34 14h4M34 20h4" /></svg>
    case 'mvsg':
      return <svg {...common}><rect x="6" y="6" width="16" height="36" rx="1.5" /><rect x="26" y="6" width="16" height="36" rx="1.5" /><path d="M10 14h8M30 14h8M10 24h8v10h-8zM30 24h8v10h-8z" /></svg>
    case 'loadbank':
      return <svg {...common}><rect x="6" y="12" width="36" height="26" rx="2" /><path d="M10 25l4-6 4 12 4-12 4 12 4-12 4 12 4-6" /></svg>
    case 'ehouse':
      return <svg {...common}><path d="M4 40h40M8 40V16h32v24M8 16l4-6h24l4 6" /><path d="M14 22h8v12h-8zM26 22h8v6h-8z" /></svg>
  }
}
