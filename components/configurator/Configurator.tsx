'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import type { Family, Field, Issue, Values } from '@/lib/configurator/types'
import {
  FAMILIES, configCode, customValue, derived, familyById, fmtNum, fromQuery, issues, missing, normalize, optsOf,
  plainText, stepsOf, summary, toQuery,
} from '@/lib/configurator/engine'
import { trackLead } from '@/lib/analytics'
import { revealOnMount } from '@/lib/reveal'
import { Diagram, FamilyGlyph } from './Diagram'

const DRAFT_KEY = 'candron-configurator-v1'
const GROUPS: Family['group'][] = ['Transformers', 'Distribution', 'Testing & rooms']

interface Props {
  /** Range page for each family, so buyers can read more before they configure */
  familyLinks: Record<string, string>
}

interface Contact { name: string; company: string; email: string; phone: string; website: string }
const NO_CONTACT: Contact = { name: '', company: '', email: '', phone: '', website: '' }

interface Initial { family?: Family; values: Values; step: number; contact: Contact }

/** Read the share link first, then the saved draft. Client-only (see ConfiguratorLoader). */
function initial(): Initial {
  const { family: f, values: v } = fromQuery(window.location.search)
  let draft: { f?: string; v?: Values; step?: number; c?: Partial<Contact> } | null = null
  try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null') } catch { /* private mode */ }
  const contact = { ...NO_CONTACT, ...(draft?.c ?? {}), website: '' }
  if (f) {
    // Deep link from the home-page quick configurator resumes at the first unanswered step
    const s = Number(new URLSearchParams(window.location.search).get('step'))
    return { family: f, values: normalize(f, v), step: Number.isFinite(s) && s > 0 ? Math.min(s, stepsOf(f).length + 1) : 1, contact }
  }
  const df = familyById(draft?.f)
  if (df) return { family: df, values: normalize(df, draft?.v ?? {}), step: Math.min(draft?.step ?? 1, stepsOf(df).length + 1), contact }
  return { values: {}, step: 0, contact }
}

export default function Configurator({ familyLinks }: Props) {
  const [init] = useState(initial)
  const [family, setFamily] = useState<Family | undefined>(init.family)
  const [values, setValues] = useState<Values>(init.values)
  const [step, setStep] = useState(init.step)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [contact, setContact] = useState<Contact>(init.contact)
  const [files, setFiles] = useState<File[]>([])
  const [sendState, setSendState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [sendError, setSendError] = useState('')
  const [toast, setToast] = useState('')
  const mainRef = useRef<HTMLDivElement>(null)

  /* ── save draft + keep the address bar shareable ── */
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ f: family?.id, v: values, step, c: { name: contact.name, company: contact.company, email: contact.email, phone: contact.phone } }))
    } catch { /* storage unavailable */ }
    const q = family ? `?${toQuery(family, values)}` : ''
    window.history.replaceState(null, '', `${window.location.pathname}${q}${window.location.hash}`)
  }, [family, values, step, contact])

  const steps = family ? stepsOf(family) : []
  const reviewIdx = steps.length + 1
  const allIssues = useMemo(() => (family ? issues(family, values) : []), [family, values])
  const gaps = useMemo(() => (family ? missing(family, values) : []), [family, values])
  const errors = allIssues.filter(i => i.level === 'error')
  const reqTotal = family ? steps.flatMap(s => s.fields).filter(f => f.req && (!f.show || f.show(values))).length : 0
  const progress = reqTotal ? (reqTotal - gaps.length) / reqTotal : 0

  const go = useCallback((n: number) => {
    setStep(n); setSheetOpen(false)
    requestAnimationFrame(() => {
      const el = mainRef.current
      if (!el) return
      const top = el.getBoundingClientRect().top + window.scrollY - 96
      if (window.scrollY > top) window.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    })
  }, [])

  function pickFamily(f: Family) {
    if (family?.id !== f.id) setValues(normalize(f, {}))
    setFamily(f); setSendState('idle'); go(1)
  }

  function set(k: string, v: string | undefined) {
    if (!family) return
    setValues(prev => {
      const next = { ...prev }
      if (v === undefined || v === '') delete next[k]; else next[k] = v
      return normalize(family, next)
    })
  }

  function toggle(k: string, v: string) {
    if (!family) return
    setValues(prev => {
      const cur = (prev[k] ?? '').split('|').filter(Boolean)
      const next = { ...prev, [k]: (cur.includes(v) ? cur.filter(x => x !== v) : [...cur, v]).join('|') }
      if (!next[k]) delete next[k]
      return normalize(family, next)
    })
  }

  function reset() {
    if (!confirm('Clear this configuration and start again?')) return
    setFamily(undefined); setValues({}); setSendState('idle'); go(0)
  }

  function flash(msg: string) { setToast(msg); setTimeout(() => setToast(''), 2200) }

  async function copy(text: string, msg: string) {
    try { await navigator.clipboard.writeText(text); flash(msg) } catch { flash('Copy failed: select and copy by hand') }
  }

  const shareUrl = () => (family ? `${window.location.origin}/configurator?${toQuery(family, values)}` : '')

  async function send(e: React.FormEvent) {
    e.preventDefault()
    if (!family) return
    if (errors.length || gaps.length) { setSendError('Fix the open items above first.'); setSendState('error'); return }
    setSendState('sending'); setSendError('')
    try {
      const body = new FormData()
      body.append('name', contact.name)
      body.append('company', contact.company)
      body.append('email', contact.email)
      body.append('phone', contact.phone)
      body.append('leave_this_empty', contact.website)
      body.append('form', 'configurator')
      // The API caps message at 5,000 characters; the full notes also travel in "details", so trim here rather than fail
      body.append('message', `Configurator request: ${family.headline(values)}\nConfiguration ${configCode(family, values)}\nOpen it: ${shareUrl()}${values.notes ? `\n\nNotes:\n${values.notes}` : ''}`.slice(0, 4900))
      body.append('details', plainText(family, values))
      files.forEach(f => body.append('attachments', f))
      const res = await fetch('/api/contact', { method: 'POST', body })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please call us at +1 (647) 616-2595.')
      trackLead('configurator')
      setSendState('sent')
    } catch (err) {
      setSendError(err instanceof Error ? err.message : 'Something went wrong.')
      setSendState('error')
    }
  }

  const code = family ? configCode(family, values) : ''

  /* ── rendering ── */

  const rail = (
    <nav className="cf-rail" aria-label="Configurator steps">
      <ol>
        <RailItem n={0} label={family ? family.short : 'Product'} state={step === 0 ? 'on' : family ? 'done' : 'todo'} onClick={() => go(0)} />
        {steps.map((s, i) => {
          const idx = i + 1
          const stepGaps = gaps.filter(g => g.step === i).length
          const stepErr = allIssues.some(is => is.level === 'error' && s.fields.some(f => f.k === is.k))
          return (
            <RailItem key={s.id + i} n={idx} label={s.t} warn={stepErr} state={step === idx ? 'on' : stepGaps ? 'todo' : 'done'} onClick={() => go(idx)} />
          )
        })}
        {family && <RailItem n={reviewIdx} label="Review & send" state={step === reviewIdx ? 'on' : 'todo'} onClick={() => go(reviewIdx)} />}
      </ol>
    </nav>
  )

  const panel = family ? (
    <SpecPanel
      family={family} values={values} code={code} progress={progress} issuesList={allIssues}
      onJump={k => { const i = steps.findIndex(s => s.fields.some(f => f.k === k)); if (i >= 0) go(i + 1) }}
      onReview={() => go(reviewIdx)} atReview={step === reviewIdx} rangeHref={familyLinks[family.id]}
    />
  ) : (
    <div className="cf-panel cf-panel-empty">
      <p className="cf-eyebrow cf-eyebrow-light">Live specification</p>
      <p>Pick a product and the spec builds here as you answer: the one-line, the ratings, worked-out currents and the standards that apply.</p>
    </div>
  )

  return (
    <div className="cf-root">
      <div className="cf-progress" aria-hidden="true"><span style={{ transform: `scaleX(${family ? Math.max(progress, 0.02) : 0})` }} /></div>
      <div className="cf-layout">
        {rail}
        <div className="cf-main" ref={mainRef}>
          {step === 0 || !family ? (
            <FamilyPicker current={family?.id} onPick={pickFamily} />
          ) : step === reviewIdx ? (
            <Review
              family={family} values={values} code={code} issuesList={allIssues} gaps={gaps.map(g => g.field.l)}
              onEdit={i => go(i)} contact={contact} setContact={setContact} files={files} setFiles={setFiles}
              sendState={sendState} sendError={sendError} onSend={send}
              onPrint={() => window.print()} onCopyText={() => copy(plainText(family, values), 'Spec copied')}
              onCopyLink={() => copy(shareUrl(), 'Link copied')} onReset={reset}
            />
          ) : (
            <StepView
              key={family.id + step}
              stepNo={step} total={steps.length} stepDef={steps[step - 1]} values={values} issuesList={allIssues}
              onSet={set} onToggle={toggle}
              onBack={() => go(step - 1)} onNext={() => go(step + 1)} nextLabel={step === steps.length ? 'Review spec' : 'Continue'}
            />
          )}
        </div>
        <aside className={`cf-side${sheetOpen ? ' is-open' : ''}`} aria-label="Live specification">
          <button type="button" className="cf-sheet-close" onClick={() => setSheetOpen(false)} aria-label="Close specification">×</button>
          {panel}
        </aside>
      </div>

      {/* Phones: a compact bar that opens the spec as a sheet */}
      {family && step !== reviewIdx && (
        <div className="cf-mbar">
          <button type="button" className="cf-mbar-spec" onClick={() => setSheetOpen(true)}>
            <span className="cf-mbar-code">{code}</span>
            <span className="cf-mbar-meta">{Math.round(progress * 100)}% complete{errors.length ? ` · ${errors.length} to fix` : ''} · View spec</span>
          </button>
          <button type="button" className="btn btn-primary cf-mbar-go" onClick={() => go(reviewIdx)}>Review</button>
        </div>
      )}
      {sheetOpen && <div className="cf-scrim" onClick={() => setSheetOpen(false)} />}

      {/* Print-only spec sheet (Print / save PDF) */}
      {family && <div className="cf-print"><SpecSheet family={family} values={values} code={code} issuesList={allIssues} /></div>}
      <div className={`cf-toast${toast ? ' is-on' : ''}`} role="status" aria-live="polite">{toast}</div>
    </div>
  )
}

/* ── step rail ── */

function RailItem({ n, label, state, warn, onClick }: { n: number; label: string; state: 'on' | 'done' | 'todo'; warn?: boolean; onClick: () => void }) {
  return (
    <li className={`cf-rail-item is-${state}${warn ? ' is-warn' : ''}`}>
      <button type="button" onClick={onClick} aria-current={state === 'on' ? 'step' : undefined}>
        <span className="cf-rail-n">{state === 'done' && !warn ? <Check /> : String(n + 1).padStart(2, '0')}</span>
        <span className="cf-rail-l">{label}</span>
      </button>
    </li>
  )
}

const Check = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>

/* ── step 0: family picker ── */

function FamilyPicker({ current, onPick }: { current?: string; onPick: (f: Family) => void }) {
  return (
    <div className="cf-step cf-anim">
      <p className="cf-eyebrow">Step 01</p>
      <h2 className="cf-h">What are you specifying?</h2>
      <p className="cf-lead">Pick a product. Every option is checked as you go.</p>
      {GROUPS.map(g => (
        <div key={g} className="cf-fam-group">
          <h3 className="cf-fam-gh">{g}</h3>
          <div className="cf-fams">
            {FAMILIES.filter(f => f.group === g).map(f => (
              <button key={f.id} type="button" className={`cf-fam${current === f.id ? ' is-on' : ''}`} onClick={() => onPick(f)} title={`${f.name} · ${f.range}`}>
                <FamilyGlyph g={f.glyph} />
                <span className="cf-fam-name"><span className="cf-fam-long">{f.name}</span><span className="cf-fam-short">{f.short}</span></span>
                <span className="cf-fam-go" aria-hidden="true">→</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

/* ── one step of questions ── */

interface StepViewProps {
  stepNo: number; total: number; stepDef: ReturnType<typeof stepsOf>[number]; values: Values; issuesList: Issue[]
  onSet: (k: string, v: string | undefined) => void; onToggle: (k: string, v: string) => void
  onBack: () => void; onNext: () => void; nextLabel: string
}

function StepView({ stepNo, total, stepDef, values, issuesList, onSet, onToggle, onBack, onNext, nextLabel }: StepViewProps) {
  const fields = stepDef.fields.filter(f => !f.show || f.show(values))
  const left = fields.filter(f => f.req && !values[f.k]).length
  return (
    <div className="cf-step cf-anim">
      <p className="cf-eyebrow">Step {String(stepNo + 1).padStart(2, '0')} <span>of {String(total + 2).padStart(2, '0')}</span></p>
      <h2 className="cf-h">{stepDef.h}</h2>
      {stepDef.lead && <p className="cf-lead">{stepDef.lead}</p>}
      <div className="cf-fields">
        {fields.map(f => <FieldView key={f.k} field={f} values={values} issuesList={issuesList.filter(i => i.k === f.k)} onSet={onSet} onToggle={onToggle} />)}
      </div>
      <div className="cf-nav">
        <button type="button" className="cf-back" onClick={onBack}>← Back</button>
        <span className="cf-nav-hint">{left ? `${left} required ${left === 1 ? 'answer' : 'answers'} left on this step` : ''}</span>
        <button type="button" className="btn btn-primary cf-next" onClick={onNext}>{nextLabel} →</button>
      </div>
    </div>
  )
}

function FieldView({ field, values, issuesList, onSet, onToggle }: { field: Field; values: Values; issuesList: Issue[]; onSet: StepViewProps['onSet']; onToggle: StepViewProps['onToggle'] }) {
  const v = values[field.k] ?? ''
  const opts = field.opts ? optsOf(field, values) : []
  const id = `cf-${field.k}`
  // Group the reasons disabled options can't be picked, so they read as one line each
  const reasons = new Map<string, string[]>()
  opts.forEach(o => { if (o.off && !(field.kind === 'multi' ? v.split('|') : [v]).includes(o.v)) reasons.set(o.off, [...(reasons.get(o.off) ?? []), o.l]) })

  return (
    <fieldset className={`cf-field cf-field-${field.kind}`} id={id}>
      <legend className="cf-label">
        {field.l}{field.req && <span className="cf-req" aria-label="required">●</span>}
        {!field.req && field.kind !== 'tiles' && field.kind !== 'chips' && <span className="cf-opt">optional</span>}
      </legend>
      {field.help && <p className="cf-help">{field.help}</p>}

      {field.kind === 'tiles' && (
        <div className="cf-tiles" role="radiogroup" aria-label={field.l}>
          {opts.map(o => (
            <button key={o.v} type="button" role="radio" aria-checked={v === o.v} disabled={!!o.off && v !== o.v}
              className={`cf-tile${v === o.v ? ' is-on' : ''}${o.off ? ' is-off' : ''}`} onClick={() => onSet(field.k, o.v)} title={o.off}>
              <span className="cf-tile-dot" aria-hidden="true" />
              <span className="cf-tile-l">{o.l}</span>
              {o.d && <span className="cf-tile-d">{o.off ?? o.d}</span>}
            </button>
          ))}
        </div>
      )}

      {field.kind === 'chips' && (
        <div className="cf-chips" role="radiogroup" aria-label={field.l}>
          {opts.map(o => (
            <button key={o.v} type="button" role="radio" aria-checked={v === o.v} disabled={!!o.off && v !== o.v}
              className={`cf-chip${v === o.v ? ' is-on' : ''}${o.off ? ' is-off' : ''}`} onClick={() => onSet(field.k, o.v)} title={o.off}>
              {o.l}
            </button>
          ))}
        </div>
      )}
      {field.kind === 'chips' && field.custom && <CustomInput field={field} values={values} onSet={onSet} />}

      {field.kind === 'multi' && (
        <div className="cf-chips cf-multi">
          {opts.map(o => {
            const on = v.split('|').includes(o.v)
            return (
              <button key={o.v} type="button" role="checkbox" aria-checked={on} disabled={!!o.off && !on}
                className={`cf-chip cf-check${on ? ' is-on' : ''}${o.off ? ' is-off' : ''}`} onClick={() => onToggle(field.k, o.v)} title={o.off}>
                <span className="cf-box" aria-hidden="true">{on && <Check />}</span>{o.l}
              </button>
            )
          })}
        </div>
      )}

      {field.kind === 'text' && <input className="cf-input" type="text" value={v} placeholder={field.ph} maxLength={160} onChange={e => onSet(field.k, e.target.value)} aria-label={field.l} />}
      {field.kind === 'date' && <input className="cf-input cf-date" type="date" value={v} onChange={e => onSet(field.k, e.target.value)} aria-label={field.l} />}
      {field.kind === 'textarea' && <textarea className="cf-input cf-textarea" value={v} placeholder={field.ph} maxLength={3000} onChange={e => onSet(field.k, e.target.value)} aria-label={field.l} />}

      {reasons.size > 0 && (
        <ul className="cf-unavail">
          {[...reasons].map(([why, labels]) => <li key={why}><b>{labels.length > 3 ? `${labels[0]} – ${labels[labels.length - 1]}` : labels.join(', ')}</b> unavailable: {why}</li>)}
        </ul>
      )}
      {issuesList.map(i => <p key={i.msg} className={`cf-issue is-${i.level}`} role={i.level === 'error' ? 'alert' : undefined}><IssueIcon level={i.level} />{i.msg}</p>)}
    </fieldset>
  )
}

/** "Other size" box under chips that accept a typed number (non-standard kVA and the like) */
function CustomInput({ field, values, onSet }: { field: Field; values: Values; onSet: StepViewProps['onSet'] }) {
  const range = field.custom?.(values)
  const cur = customValue(field, values)
  const [txt, setTxt] = useState(cur ? String(cur.n) : '')
  // A chip was picked (or the answer cleared): empty the box
  const v = values[field.k]
  const [seen, setSeen] = useState(v)
  if (v !== seen) { setSeen(v); if (!cur) setTxt('') }
  if (!range) return null
  const id = `cf-${field.k}-custom`
  return (
    <div className={`cf-custom${cur ? ' is-on' : ''}`}>
      <label htmlFor={id}>Other size</label>
      <span className="cf-custom-box">
        <input
          id={id} className="cf-input" type="text" inputMode="decimal" autoComplete="off" value={txt}
          placeholder={`${fmtNum(range.min)} – ${fmtNum(range.max)}`}
          onChange={e => {
            const raw = e.target.value.replace(/[^\d.]/g, '').slice(0, 9)
            setTxt(raw)
            if (/^\d+(\.\d+)?$/.test(raw) && Number(raw) > 0) onSet(field.k, String(Number(raw)))
            else if (!raw && cur) onSet(field.k, undefined)
          }}
        />
        <span className="cf-custom-unit">{range.unit}</span>
      </span>
      <small>Any size from {fmtNum(range.min)} to {fmtNum(range.max)} {range.unit}. A CANDRON engineer confirms the design.</small>
    </div>
  )
}

function IssueIcon({ level }: { level: Issue['level'] }) {
  return <span className="cf-issue-i" aria-hidden="true">{level === 'error' ? '!' : level === 'warn' ? '△' : 'i'}</span>
}

/* ── live spec panel ── */

interface PanelProps {
  family: Family; values: Values; code: string; progress: number; issuesList: Issue[]
  onJump: (k: string) => void; onReview: () => void; atReview: boolean; rangeHref?: string
}

function SpecPanel({ family, values, code, progress, issuesList, onJump, onReview, atReview, rangeHref }: PanelProps) {
  const groups = summary(family, values).slice(0, family.steps.length)
  const rows = groups.flatMap(g => g.rows)
  const der = derived(family, values)
  const sorted = [...issuesList].sort((a, b) => rank(a.level) - rank(b.level))
  return (
    <div className="cf-panel">
      <div className="cf-panel-head">
        <p className="cf-eyebrow cf-eyebrow-light">Live specification</p>
        <span className="cf-pct">{Math.round(progress * 100)}%</span>
      </div>
      <p className="cf-code" title="Configuration code">{code}</p>
      <div className="cf-diagram-wrap"><Diagram d={family.diagram(values)} /></div>
      <p className="cf-headline">{family.headline(values)}</p>
      <dl className="cf-rows">
        {rows.map(r => <div key={r.k}><dt>{r.l}</dt><dd>{r.v}</dd></div>)}
      </dl>
      {der.length > 0 && (
        <>
          <p className="cf-sub">Worked out</p>
          <dl className="cf-rows cf-rows-derived">
            {der.map(r => <div key={r.l}><dt>{r.l}</dt><dd>{r.v}{r.note && <small>{r.note}</small>}</dd></div>)}
          </dl>
        </>
      )}
      {sorted.length > 0 && (
        <>
          <p className="cf-sub">Checks</p>
          <ul className="cf-checks">
            {sorted.map(i => (
              <li key={i.msg} className={`is-${i.level}`}>
                <button type="button" onClick={() => i.k && onJump(i.k)}><IssueIcon level={i.level} />{i.msg}</button>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="cf-lt">
        <span className="cf-sub">Lead time &amp; pricing</span>
        <strong>Confirmed by our engineers</strong>
        <small>Send the spec and a CANDRON engineer replies with a firm quotation, current lead time and drawings for approval.</small>
      </div>
      {!atReview && <button type="button" className="btn btn-primary cf-panel-cta" onClick={onReview}>Review &amp; request a quote →</button>}
      {rangeHref && <Link className="cf-range-link" href={rangeHref}>About the {family.short} range →</Link>}
    </div>
  )
}
const rank = (l: Issue['level']) => (l === 'error' ? 0 : l === 'warn' ? 1 : 2)

/* ── printable spec sheet ── */

function SpecSheet({ family, values, code, issuesList }: { family: Family; values: Values; code: string; issuesList: Issue[] }) {
  const groups = summary(family, values)
  const der = derived(family, values)
  const open = issuesList.filter(i => i.level !== 'note')
  const date = new Date().toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' })
  return (
    <article className="cf-sheet">
      <div className="cf-sheet-head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/candronpng.png" alt="CANDRON Energy Inc." className="cf-sheet-logo" width={150} height={40} />
        <div className="cf-sheet-contact">sales@candron.com<br />+1 (647) 616-2595<br />candron.com</div>
      </div>
      <p className="cf-sheet-kicker">Equipment specification · {date}</p>
      <h3 className="cf-sheet-title">{family.headline(values)}</h3>
      <p className="cf-sheet-code">{code}</p>
      <div className="cf-sheet-grid">
        <div className="cf-sheet-body">
          {groups.filter(g => g.rows.length).map(g => (
            <section key={g.step.id + g.idx} className="cf-sheet-sec">
              <h4>{g.step.t}</h4>
              <table><tbody>{g.rows.map(r => <tr key={r.k}><th>{r.l}</th><td>{r.v}</td></tr>)}</tbody></table>
            </section>
          ))}
          {der.length > 0 && (
            <section className="cf-sheet-sec cf-sheet-der-body">
              <h4>Worked out from the answers</h4>
              <table><tbody>{der.map(r => <tr key={r.l}><th>{r.l}</th><td>{r.v}{r.note && <small> ({r.note})</small>}</td></tr>)}</tbody></table>
            </section>
          )}
          <section className="cf-sheet-sec">
            <h4>Applicable standards</h4>
            <p className="cf-sheet-std">{family.standards(values).join(' · ')}</p>
          </section>
          {open.length > 0 && (
            <section className="cf-sheet-sec">
              <h4>Open checks</h4>
              <ul className="cf-sheet-open">{open.map(i => <li key={i.msg}>{i.msg}</li>)}</ul>
            </section>
          )}
        </div>
        <div className="cf-sheet-aside">
          <div className="cf-sheet-diagram"><Diagram d={family.diagram(values)} /></div>
          <div className="cf-sheet-facts">
            {der.length > 0 && (
              <section className="cf-sheet-sec cf-sheet-der-aside">
                <h4>Worked out from the answers</h4>
                <table><tbody>{der.map(r => <tr key={r.l}><th>{r.l}</th><td>{r.v}{r.note && <small> ({r.note})</small>}</td></tr>)}</tbody></table>
              </section>
            )}
            <p className="cf-sheet-lt"><b>Lead time and pricing</b><br />Confirmed by a CANDRON engineer on the written quotation.</p>
          </div>
        </div>
      </div>
      <div className="cf-sheet-foot">
        Canadian-made, provided by CANDRON Energy Inc., Toronto. This sheet records the buyer&apos;s requested configuration. Ratings, compliance and lead time are confirmed on CANDRON&apos;s written quotation.
      </div>
    </article>
  )
}

/* ── review & send ── */

interface ReviewProps {
  family: Family; values: Values; code: string; issuesList: Issue[]; gaps: string[]
  onEdit: (i: number) => void; contact: Contact; setContact: React.Dispatch<React.SetStateAction<Contact>>
  files: File[]; setFiles: (f: File[]) => void
  sendState: 'idle' | 'sending' | 'sent' | 'error'; sendError: string; onSend: (e: React.FormEvent) => void
  onPrint: () => void; onCopyText: () => void; onCopyLink: () => void; onReset: () => void
}

function Review(p: ReviewProps) {
  const errors = p.issuesList.filter(i => i.level === 'error')
  const blocked = errors.length > 0 || p.gaps.length > 0
  const groups = summary(p.family, p.values)
  const c = p.contact
  const upd = (k: keyof Contact) => (e: React.ChangeEvent<HTMLInputElement>) => p.setContact(x => ({ ...x, [k]: e.target.value }))

  if (p.sendState === 'sent') {
    return (
      <div ref={revealOnMount} className="cf-step cf-anim cf-done">
        <div className="cf-done-mark"><Check /></div>
        <h2 className="cf-h">Request sent</h2>
        <p className="cf-lead">An engineer will review <b>{p.code}</b> and reply from sales@candron.com, usually within one business day. A confirmation is on its way to {c.email}.</p>
        <div className="cf-actions">
          <button type="button" className="btn btn-outline-blue" onClick={p.onPrint}>Print / save PDF</button>
          <button type="button" className="btn btn-outline-blue" onClick={p.onCopyLink}>Copy link</button>
          <button type="button" className="cf-back" onClick={p.onReset}>Configure another product</button>
        </div>
      </div>
    )
  }

  return (
    <div className="cf-step cf-anim">
      <p className="cf-eyebrow">Final step</p>
      <h2 className="cf-h">Review your specification</h2>
      <p className="cf-lead">Check it, keep a copy, then send it. An engineer replies with a firm quotation, current lead time and drawings for approval.</p>

      <div className="cf-actions">
        <button type="button" className="btn btn-outline-blue" onClick={p.onPrint}>Print / save PDF</button>
        <button type="button" className="btn btn-outline-blue" onClick={p.onCopyText}>Copy as text</button>
        <button type="button" className="btn btn-outline-blue" onClick={p.onCopyLink}>Copy share link</button>
      </div>

      {blocked && (
        <div className="cf-block" role="alert">
          <p><b>Before you send</b></p>
          <ul>
            {p.gaps.map(g => <li key={g}>Answer <b>{g}</b></li>)}
            {errors.map(e => <li key={e.msg}>{e.msg}</li>)}
          </ul>
        </div>
      )}

      <div className="cf-review">
        {groups.map(g => (
          <section key={g.step.id + g.idx} className="cf-review-sec">
            <div className="cf-review-top"><h3>{g.step.t}</h3><button type="button" onClick={() => p.onEdit(g.idx + 1)}>Edit</button></div>
            {g.rows.length ? (
              <dl>{g.rows.map(r => <div key={r.k}><dt>{r.l}</dt><dd>{r.v}</dd></div>)}</dl>
            ) : <p className="cf-help">Nothing chosen yet.</p>}
          </section>
        ))}
      </div>

      <form className="cf-form" onSubmit={p.onSend}>
        <h3 className="cf-form-h">Request a quote</h3>
        <div className="cf-form-grid">
          <label><span>Name *</span><input required value={c.name} onChange={upd('name')} autoComplete="name" maxLength={200} /></label>
          <label><span>Company</span><input value={c.company} onChange={upd('company')} autoComplete="organization" maxLength={200} /></label>
          <label><span>Email *</span><input required type="email" value={c.email} onChange={upd('email')} autoComplete="email" maxLength={254} /></label>
          <label><span>Phone</span><input type="tel" value={c.phone} onChange={upd('phone')} autoComplete="tel" maxLength={50} /></label>
          <label className="cf-hp" aria-hidden="true"><span>Leave this empty</span><input tabIndex={-1} autoComplete="off" value={c.website} onChange={upd('website')} /></label>
          <label className="cf-file">
            <span>Single-line diagram or spec section (optional)</span>
            <input type="file" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.dwg,.dxf,.jpg,.jpeg,.png" onChange={e => p.setFiles(Array.from(e.target.files ?? []).slice(0, 3))} />
            <small>Up to 3 files, 4 MB in total. {p.files.length ? p.files.map(f => f.name).join(', ') : ''}</small>
          </label>
        </div>
        {p.sendState === 'error' && p.sendError && <p className="cf-issue is-error" role="alert"><IssueIcon level="error" />{p.sendError}</p>}
        <div className="cf-form-foot">
          <p className="cf-help">We use your details only to reply to this request. Prefer to talk? Call <a href="tel:+16476162595">+1 (647) 616-2595</a>.</p>
          <button type="submit" className="btn btn-primary" disabled={blocked || p.sendState === 'sending'}>
            {p.sendState === 'sending' ? 'Sending…' : 'Send to CANDRON →'}
          </button>
        </div>
      </form>

      <div className="cf-sheet-preview">
        <p className="cf-eyebrow">Spec sheet preview</p>
        <SpecSheet family={p.family} values={p.values} code={p.code} issuesList={p.issuesList} />
      </div>
    </div>
  )
}

