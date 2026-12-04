'use client'
import { useEffect, useRef, useState } from 'react'
import { trackLead } from '@/lib/analytics'
import { revealOnMount } from '@/lib/reveal'
import { SHEETS } from '@/lib/datasheets/sheets'
import { isOther, optLabel, optValue, type Field, type SheetDef, type Values } from '@/lib/datasheets/types'
import { clockOptions, defaultClock, vectorCode } from '@/lib/datasheets/vector'
import VectorDiagram from './VectorDiagram'

const visible = (f: Field, s: Values) => !f.show || f.show(s)

/** The option label for a stored value (selects store short codes such as "Dyn" parts) */
function display(f: Field, s: Values) {
  if (f.t === 'fixed') return f.v ?? ''
  const v = s[f.k]
  if (!v) return ''
  const opts = f.dyn === 'clock' ? clockOptions(s) : f.o ?? []
  const hit = opts.find(o => optValue(o) === v)
  const label = hit ? optLabel(hit) : v
  return isOther(v) && s[`${f.k}_o`] ? `${label}: ${s[`${f.k}_o`]}` : label
}

/** Plain-text summary of everything filled in, used for copy and for the email to the team */
export function sheetSummary(sheet: SheetDef, s: Values) {
  const out = [`CANDRON ENERGY INC. – ${sheet.title} Data Sheet${s.rev ? ` – Revision ${s.rev}` : ''}`, '']
  const block = (title: string, fields: Field[], extra: string[] = []) => {
    const lines = [...extra]
    for (const f of fields) {
      if (!visible(f, s)) continue
      const v = display(f, s)
      if (v) lines.push(`${f.l}: ${v}${f.u && f.k !== 'cool' ? ` ${f.u}` : ''}`)
    }
    if (lines.length) out.push(title, ...lines, '')
  }
  block('Project', sheet.header)
  sheet.parts.forEach((p, i) => p.tables.forEach((t, j) => {
    const code = p.vector ? vectorCode(s) : ''
    const title = p.tables.length > 1 ? `${i + 1}.${j + 1} ${t.title}` : `${i + 1}. ${p.title}`
    block(title, t.fields, code ? [`Vector group: ${code}`] : [])
  }))
  const n = sheet.parts.length
  if (s.notes) out.push(`${n + 1}. Notes`, s.notes, '')
  block(`${n + 2}. Standards`, sheet.standards)
  if (s.c_name || s.c_co || s.c_date) {
    out.push('Customer approval')
    if (s.c_name) out.push(`Name / title: ${s.c_name}`)
    if (s.c_co) out.push(`Company: ${s.c_co}`)
    if (s.c_date) out.push(`Date: ${s.c_date}`)
  }
  return out.join('\n').trim()
}

function Control({ f, s, set }: { f: Field; s: Values; set: (k: string, v: string) => void }) {
  if (f.t === 'fixed') return <span className="ds-fixed">{f.v}</span>
  if (f.t === 'text' || f.t === 'date') {
    return <input type={f.t} value={s[f.k] ?? ''} onChange={e => set(f.k, e.target.value)} placeholder={f.ph} aria-label={f.l} />
  }
  const opts = f.dyn === 'clock' ? clockOptions(s) : f.o ?? []
  const disabled = f.dyn === 'clock' && !opts.length
  return <>
    <select value={s[f.k] ?? ''} onChange={e => set(f.k, e.target.value)} aria-label={f.l} disabled={disabled} required>
      <option value="">{disabled ? 'Choose HV and LV windings first' : 'Select…'}</option>
      {opts.map(o => <option key={optValue(o)} value={optValue(o)}>{optLabel(o)}</option>)}
    </select>
    {isOther(s[f.k]) && (
      <input className="ds-other" value={s[`${f.k}_o`] ?? ''} onChange={e => set(`${f.k}_o`, e.target.value)} placeholder="Type value" aria-label={`${f.l}, other value`} />
    )}
  </>
}

function FieldTable({ fields, s, set, twoCol }: { fields: Field[]; s: Values; set: (k: string, v: string) => void; twoCol?: boolean }) {
  return (
    <div className="ds-tw">
      <table className="ds-table">
        {!twoCol && <thead><tr><th>Item</th><th>Selection</th><th>Unit / note</th></tr></thead>}
        <tbody>
          {fields.filter(f => visible(f, s)).map(f => (
            <tr key={f.k}>
              <td className="ds-l">{f.l}</td>
              <td><div className="ds-ctl"><Control f={f} s={s} set={set} /></div></td>
              {!twoCol && <td className="ds-u">{f.u ?? ''}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function DataSheet({ sheetId, pageUrl }: { sheetId: string; pageUrl: string }) {
  const sheet = SHEETS[sheetId]
  const [s, setS] = useState<Values>({})
  const [loaded, setLoaded] = useState(false)
  const [toast, setToast] = useState('')
  const [armed, setArmed] = useState(false)
  const [contact, setContact] = useState({ name: '', company: '', email: '', phone: '', website: '' })
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Restore the visitor's draft after hydration (browser storage is per visitor and may be blocked)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(sheet.storageKey)
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the saved draft after hydration
      if (raw) setS(JSON.parse(raw) || {})
    } catch { /* no saved draft */ }
    setLoaded(true)
  }, [sheet.storageKey])

  useEffect(() => {
    if (!loaded) return
    try { localStorage.setItem(sheet.storageKey, JSON.stringify(s)) } catch { /* storage unavailable */ }
  }, [s, loaded, sheet.storageKey])

  const set = (k: string, v: string) => setS(prev => {
    const next = { ...prev, [k]: v }
    if (k === 'hv' || k === 'lv') next.clock = defaultClock(next)
    return next
  })

  const flash = (m: string) => {
    setToast(m)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2200)
  }

  const copy = async () => {
    const txt = sheetSummary(sheet, s)
    try { await navigator.clipboard.writeText(txt); flash('Summary copied') } catch { flash('Copy failed – select and copy manually') }
  }

  const clear = () => {
    if (!armed) { setArmed(true); setTimeout(() => setArmed(false), 3000); return }
    setArmed(false)
    setS({})
    flash('Form cleared')
  }

  const allFields = [...sheet.parts.flatMap(p => p.tables.flatMap(t => t.fields))]
  const missing = sheet.required.filter(k => !s[k]).map(k => allFields.find(f => f.k === k)?.l ?? k)

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (missing.length) { setError(`Please choose: ${missing.join(', ')}.`); return }
    setSending(true)
    try {
      const code = vectorCode(s)
      const key = [
        s.kva && `${display(allFields.find(f => f.k === 'kva')!, s)} kVA`,
        s.hvv && `${display(allFields.find(f => f.k === 'hvv')!, s)} V`,
        s.lvv && `${display(allFields.find(f => f.k === 'lvv')!, s)} V`,
        code,
      ].filter(Boolean).join(' · ')
      const body = new FormData()
      body.append('name', contact.name)
      body.append('company', contact.company)
      body.append('email', contact.email)
      body.append('phone', contact.phone)
      body.append('leave_this_empty', contact.website)
      body.append('message', `${sheet.title} data sheet submitted from ${pageUrl}\n${key}`)
      body.append('details', sheetSummary(sheet, s))
      const res = await fetch('/api/contact', { method: 'POST', body })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to send.')
      setSent(true)
      trackLead('datasheet')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again or call us directly.')
    } finally {
      setSending(false)
    }
  }

  const code = vectorCode(s)
  const n = sheet.parts.length

  return (
    <>
      <div className="ds-bar">
        <div className="ds-bar-code">Vector group: <b>{code || 'not set'}</b></div>
        <button type="button" className="btn btn-outline-blue" onClick={copy}>Copy summary</button>
        <button type="button" className="btn btn-outline-blue" onClick={clear}>{armed ? 'Click again to clear' : 'Clear form'}</button>
        <button type="button" className="btn btn-outline-blue" onClick={() => window.print()}>Print or save as PDF</button>
        <a href="#ds-send" className="btn btn-primary">Send to CANDRON</a>
      </div>

      <div className="ds-sheet">
        <div className="ds-head">
          <img src="/images/candronpng.png" alt="CANDRON Energy Inc." className="ds-logo" width={180} height={48} />
          <div className="ds-contact">
            Toronto, Ontario, Canada<br />
            +1 (647) 616-2595 · sales@candron.com<br />
            <a href="https://candron.com">candron.com</a>
          </div>
        </div>

        <div className="ds-title">TECHNICAL DATA SHEET</div>
        <p className="ds-subtitle">
          {sheet.title} – Revision{' '}
          <input className="ds-rev" value={s.rev ?? ''} onChange={e => set('rev', e.target.value)} aria-label="Revision" />
        </p>
        <p className="ds-kind">{sheet.kind} &nbsp;|&nbsp; CUSTOMER DATA SHEET</p>

        <FieldTable fields={sheet.header} s={s} set={set} twoCol />

        {sheet.parts.map((p, i) => (
          <section key={p.title}>
            <h2>{i + 1}. {p.title}</h2>
            {p.hint && <p className="ds-hint">{p.hint}</p>}
            {p.tables.map((t, j) => (
              <div key={t.id}>
                {t.title && <h3>{i + 1}.{j + 1} {t.title}</h3>}
                <FieldTable fields={t.fields} s={s} set={set} />
              </div>
            ))}
            {p.vector && <VectorDiagram s={s} />}
          </section>
        ))}

        <h2>{n + 1}. Notes</h2>
        <p className="ds-hint">{sheet.notesHint}</p>
        <textarea className="ds-notes" value={s.notes ?? ''} onChange={e => set('notes', e.target.value)} aria-label="Notes" />

        <h2>{n + 2}. Standards</h2>
        <FieldTable fields={sheet.standards} s={s} set={set} />

        <h2>{n + 3}. Approval</h2>
        <div className="ds-sign">
          <div>
            <h4>CANDRON ENERGY INC.</h4>
            <div className="ds-line">Authorized signature:</div>
            <div className="ds-line">Name: <span>{sheet.signer.name}</span></div>
            <div className="ds-line">Title: <span>{sheet.signer.title}</span></div>
            <div className="ds-line">Date:</div>
          </div>
          <div>
            <h4>CUSTOMER APPROVAL</h4>
            <div className="ds-line">Authorized signature:</div>
            <div className="ds-line">Name / title: <input value={s.c_name ?? ''} onChange={e => set('c_name', e.target.value)} aria-label="Customer name and title" /></div>
            <div className="ds-line">Company: <input value={s.c_co ?? ''} onChange={e => set('c_co', e.target.value)} aria-label="Customer company" /></div>
            <div className="ds-line">Date: <input type="date" value={s.c_date ?? ''} onChange={e => set('c_date', e.target.value)} aria-label="Customer approval date" /></div>
          </div>
        </div>

        <div className="ds-foot"><span>{sheet.footer.left}</span><span>{sheet.footer.right}</span></div>
      </div>

      <div id="ds-send" className="ds-send">
        {sent ? (
          <div ref={revealOnMount} className="ds-sent">
            <h3>Thank you. Your data sheet is with our engineering team.</h3>
            <p>We will review it and come back to you with questions, a quotation or a lead time. Need it faster? Call <a href="tel:+16476162595">+1 (647) 616-2595</a>, 24/7.</p>
          </div>
        ) : (
          <form onSubmit={send} className="contact-form">
            <div className="label">Send to CANDRON</div>
            <h2 className="ds-send-h">Get a quotation for this transformer</h2>
            <p className="ds-hint">We email the completed sheet to our engineering team. Your selections stay saved in this browser, so you can come back and change them.</p>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="ds-name">Full Name *</label>
                <input id="ds-name" required value={contact.name} onChange={e => setContact(c => ({ ...c, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label htmlFor="ds-company">Company</label>
                <input id="ds-company" value={contact.company} onChange={e => setContact(c => ({ ...c, company: e.target.value }))} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="ds-email">Email Address *</label>
                <input id="ds-email" type="email" required value={contact.email} onChange={e => setContact(c => ({ ...c, email: e.target.value }))} />
              </div>
              <div className="form-group">
                <label htmlFor="ds-phone">Phone Number</label>
                <input id="ds-phone" type="tel" value={contact.phone} onChange={e => setContact(c => ({ ...c, phone: e.target.value }))} />
              </div>
            </div>
            {/* Honeypot: hidden from people, filled in by bots */}
            <input className="ds-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={contact.website} onChange={e => setContact(c => ({ ...c, website: e.target.value }))} />
            {missing.length > 0 && !error && <p className="ds-hint">Still to choose before sending: {missing.join(', ')}.</p>}
            {error && <div className="ds-error">{error}</div>}
            <button type="submit" disabled={sending} className="btn btn-primary btn-lg w-full justify-center mt-2">
              {sending ? 'Sending…' : 'Send data sheet'}
            </button>
          </form>
        )}
      </div>

      <div className={`ds-toast${toast ? ' on' : ''}`} role="status" aria-live="polite">{toast}</div>
    </>
  )
}
