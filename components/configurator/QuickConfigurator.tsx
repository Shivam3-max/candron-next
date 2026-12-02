'use client'
import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Values } from '@/lib/configurator/types'
import { FAMILIES, QUICK, configCode, missing, normalize, optsOf, stepsOf, toQuery } from '@/lib/configurator/engine'
import { FamilyGlyph } from './Diagram'

/**
 * Home-page hero configurator: pick a product family and its two or three key ratings,
 * then continue in the full configurator (/configurator) with those answers carried over.
 */
export default function QuickConfigurator() {
  const router = useRouter()
  const [fid, setFid] = useState(FAMILIES[0].id)
  const [answers, setAnswers] = useState<Record<string, Values>>({})
  const family = FAMILIES.find(f => f.id === fid)!
  const values = useMemo(() => normalize(family, answers[fid] ?? {}), [family, answers, fid])
  const fields = QUICK[fid].map(k => stepsOf(family).flatMap(s => s.fields).find(f => f.k === k)!).filter(f => !f.show || f.show(values))

  function set(k: string, v: string) {
    setAnswers(a => ({ ...a, [fid]: { ...(a[fid] ?? {}), [k]: v } }))
  }

  function go() {
    // Resume at the first step that still has an unanswered required field
    const gap = missing(family, values)[0]
    const step = gap ? gap.step + 1 : 1
    router.push(`/configurator?${toQuery(family, values)}&step=${step}#configure`)
  }

  const done = fields.filter(f => values[f.k]).length

  return (
    <div className="qc" aria-label="Quick product configurator">
      <div className="qc-head">
        <span className="qc-kicker"><span className="qc-pulse" aria-hidden="true" />Product configurator</span>
        <span className="qc-count">{FAMILIES.length} product families</span>
      </div>
      <div className="qc-fams" role="tablist" aria-label="Product family">
        {FAMILIES.map(f => (
          <button key={f.id} type="button" role="tab" aria-selected={f.id === fid} className={`qc-fam${f.id === fid ? ' is-on' : ''}`} onClick={() => setFid(f.id)} title={f.name}>
            <FamilyGlyph g={f.glyph} />
            <span>{f.short}</span>
          </button>
        ))}
      </div>
      <p className="qc-range">{family.name} <span>· {family.range}</span></p>
      <div className="qc-fields">
        {fields.map(f => (
          <label key={f.k} className="qc-field">
            <span>{f.l}</span>
            <select value={values[f.k] ?? ''} onChange={e => set(f.k, e.target.value)}>
              <option value="" disabled>Select…</option>
              {optsOf(f, values).map(o => <option key={o.v} value={o.v} disabled={!!o.off}>{o.l}</option>)}
            </select>
          </label>
        ))}
      </div>
      <div className="qc-foot">
        <code className="qc-code" title="Configuration code">{configCode(family, values)}</code>
        <button type="button" className="btn btn-primary qc-go" onClick={go}>
          {done ? 'Continue configuring' : 'Start configuring'} <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  )
}
