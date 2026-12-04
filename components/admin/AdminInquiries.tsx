'use client'
import { useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import AdminNav from '@/components/admin/AdminNav'

export interface InquiryItem {
  id: number; source: string; name: string; company: string; email: string; phone: string
  message: string | null; details: string | null; attachments: string; status: string
  email_status: string; email_error: string; created_at: string
}
export interface MailItem { id: number; created_at: string; kind: string; recipient: string; subject: string; status: string; error: string; response: string; duration_ms: number }
export interface MailInfo { configured: boolean; host: string; port: number; user: string; from: string; team: string; sendsToItself: boolean }
type Filter = 'open' | 'unsent' | 'all' | 'spam'
type Counts = { open: number; unsent: number; spam: number }

const SOURCES: Record<string, string> = {
  contact: 'Contact form', inventory_quote: 'Inventory quote', oil_readout: 'Oil-test read-out', radar: 'Projects radar sign-up', datasheet: 'Data sheet', configurator: 'Configurator', newsletter: 'Inventory list sign-up',
}
const EMAIL_LABEL: Record<string, [string, string]> = {
  sent: ['Emailed', 'ok'], failed: ['Email failed', 'bad'], not_configured: ['Not emailed (SMTP off)', 'bad'],
  pending: ['Not emailed', 'wait'], skipped: ['Not emailed (spam)', 'off'],
}
const when = (d: string) => new Date(d).toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' })

export default function AdminInquiries(props: {
  initialInquiries: InquiryItem[]; counts: Counts; mail: MailInfo; log: MailItem[]; week: { sent: number; failed: number }; adminEmail: string
}) {
  const router = useRouter()
  const [filter, setFilter] = useState<Filter>('open')
  const [rows, setRows] = useState(props.initialInquiries)
  const [counts, setCounts] = useState(props.counts)
  const [selected, setSelected] = useState<number | null>(props.initialInquiries[0]?.id ?? null)
  const [view, setView] = useState<'inquiry' | 'email'>(props.initialInquiries.length ? 'inquiry' : 'email')
  const [msg, setMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [log, setLog] = useState(props.log)
  const [week, setWeek] = useState(props.week)
  const [check, setCheck] = useState<string | null>(null)
  const [testTo, setTestTo] = useState(props.adminEmail)

  const load = useCallback(async (f: Filter, keep?: number | null) => {
    const r = await fetch(`/api/admin/inquiries?filter=${f}`)
    if (!r.ok) return
    const d = await r.json() as { inquiries: InquiryItem[]; counts: Counts }
    setRows(d.inquiries); setCounts(d.counts)
    setSelected(keep && d.inquiries.some(i => i.id === keep) ? keep : d.inquiries[0]?.id ?? null)
  }, [])

  const loadMail = useCallback(async (verify = false) => {
    const r = await fetch(`/api/admin/email${verify ? '?verify=1' : ''}`)
    if (!r.ok) return null
    const d = await r.json() as { log: MailItem[]; week: { sent: number; failed: number }; verify: { ok: boolean; error?: string; ms: number } | null }
    setLog(d.log); setWeek(d.week)
    return d.verify
  }, [])

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.replace('/admin/login')
  }

  async function setStatus(id: number, status: 'new' | 'handled' | 'spam') {
    setBusy(true); setMsg(null)
    const r = await fetch(`/api/admin/inquiries/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
    setBusy(false)
    if (!r.ok) { setMsg({ tone: 'err', text: 'Could not update the inquiry.' }); return }
    setMsg({ tone: 'ok', text: status === 'handled' ? 'Marked as handled.' : status === 'spam' ? 'Moved to suspected spam.' : 'Moved back to open.' })
    // Restored inquiries are shown in the open list, ready to be emailed
    const next = status === 'new' ? 'open' : filter
    setFilter(next)
    await load(next, id)
  }

  async function resend(id: number) {
    setBusy(true); setMsg(null)
    const r = await fetch(`/api/admin/inquiries/${id}`, { method: 'POST' })
    const d = await r.json().catch(() => ({})) as { error?: string }
    setBusy(false)
    setMsg(r.ok ? { tone: 'ok', text: `Emailed to ${props.mail.team}.` } : { tone: 'err', text: d.error || 'Email failed.' })
    await Promise.all([load(filter, id), loadMail()])
  }

  async function verify() {
    setBusy(true); setCheck('Connecting…')
    const v = await loadMail(true)
    setBusy(false)
    setCheck(!v ? 'Could not reach the server.' : v.ok ? `Connected and signed in to ${props.mail.host} (${v.ms} ms).` : `Failed: ${v.error}`)
  }

  async function sendTest() {
    setBusy(true); setCheck('Sending…')
    const r = await fetch('/api/admin/email', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ to: testTo }) })
    const d = await r.json().catch(() => ({})) as { error?: string; response?: string }
    setBusy(false)
    setCheck(r.ok ? `Accepted by the mail server for ${testTo}. Check that inbox (and its spam folder). Server said: ${d.response ?? 'OK'}` : `Failed: ${d.error ?? 'unknown error'}`)
    await loadMail()
  }

  const item = rows.find(i => i.id === selected) ?? null
  const tabs: [Filter, string][] = [['open', `Open (${counts.open})`], ['unsent', `Not emailed (${counts.unsent})`], ['all', 'All'], ['spam', `Spam (${counts.spam})`]]

  return (
    <div className="ia">
      <div className="ia-top">
        <div><div className="ia-kicker">CANDRON · Admin</div><h1>Inquiries</h1></div>
        <div className="ia-top-actions">
          <span className="ia-who">{props.adminEmail}</span>
          <AdminNav current="inquiries" />
          <button type="button" onClick={logout} className="ia-btn ia-ghost">Sign out</button>
        </div>
      </div>
      {!props.mail.configured && <p className="ia-banner ia-banner-bad">Email is not set up on the server (SMTP_USER / SMTP_PASSWORD), so website forms are saved here but nobody is emailed.</p>}
      {props.mail.configured && counts.unsent > 0 && (
        <p className="ia-banner ia-banner-bad">{counts.unsent} inquir{counts.unsent === 1 ? 'y was' : 'ies were'} saved but not emailed. Open “Not emailed” to read and resend them, and see Email delivery for the error.</p>
      )}

      <div className="ia-shell">
        <aside className="ia-list">
          <button type="button" className={`ia-btn ${view === 'email' ? 'ia-primary' : 'ia-ghost'} ia-new`} onClick={() => setView(view === 'email' ? 'inquiry' : 'email')}>
            {view === 'email' ? '← Back to inquiries' : `Email delivery · ${week.sent} sent${week.failed ? `, ${week.failed} failed` : ''} this week`}
          </button>
          <div className="ia-tabs ia-tabs-4" role="tablist">
            {tabs.map(([f, label]) => (
              <button key={f} type="button" role="tab" aria-selected={filter === f} className={filter === f ? 'on' : ''} onClick={() => { setFilter(f); setMsg(null); setView('inquiry'); void load(f) }}>{label}</button>
            ))}
          </div>
          <ul>
            {rows.map(i => {
              const [label, tone] = EMAIL_LABEL[i.email_status] ?? [i.email_status, 'off']
              return (
                <li key={i.id}>
                  <button type="button" className={`ia-order-row${selected === i.id && view === 'inquiry' ? ' on' : ''}`} onClick={() => { setSelected(i.id); setView('inquiry'); setMsg(null) }}>
                    <span className="ia-row-text"><strong>{i.company || i.name}</strong><small>{SOURCES[i.source] ?? i.source} · {when(i.created_at)}</small></span>
                    <span className={`ia-pill ia-tone-${i.status === 'handled' ? 'off' : tone}`}>{i.status === 'handled' ? 'handled' : label}</span>
                  </button>
                </li>
              )
            })}
            {!rows.length && <li className="ia-empty">{filter === 'open' ? 'No open inquiries. Every website form submission lands here.' : 'Nothing here.'}</li>}
          </ul>
        </aside>

        <div className="ia-editor">
          {view === 'email' ? (
            <>
              <div className="ia-editor-head"><div><div className="ia-kicker">Website email</div><h2>Email delivery</h2></div></div>
              <section className="ia-card">
                <h3>Settings on the server</h3>
                <table className="ia-table">
                  <tbody>
                    <tr><td>Mail server</td><td>{props.mail.configured ? `${props.mail.host}:${props.mail.port}` : 'Not configured'}</td></tr>
                    <tr><td>Signs in as (SMTP_USER)</td><td>{props.mail.user || '—'}</td></tr>
                    <tr><td>Sent from</td><td>{props.mail.from}</td></tr>
                    <tr><td>Inquiries go to (CONTACT_TO_EMAIL)</td><td>{props.mail.team}</td></tr>
                  </tbody>
                </table>
                {props.mail.sendsToItself && (
                  <p className="ia-banner ia-mt">The website signs in as {props.mail.user} and also sends inquiries to that same mailbox. Gmail often files mail a mailbox sends to itself under “Sent”, not the inbox, so inquiries can look missing. Set CONTACT_TO_EMAIL to a different address (or a Google group), or check the Sent folder of {props.mail.user}.</p>
                )}
                <div className="ia-inline ia-mt">
                  <button type="button" className="ia-btn ia-ghost" onClick={verify} disabled={busy}>Check connection</button>
                  <input type="email" value={testTo} onChange={e => setTestTo(e.target.value)} aria-label="Send a test email to" />
                  <button type="button" className="ia-btn ia-primary" onClick={sendTest} disabled={busy || !props.mail.configured}>Send test email</button>
                </div>
                {check && <p className="ia-hint ia-mt" role="status">{check}</p>}
              </section>
              <section className="ia-card">
                <h3>Recent emails sent by the website</h3>
                <p className="ia-hint">“Sent” means the mail server accepted it. If a sent email never arrived, check the recipient’s spam folder and which mail service the address really uses.</p>
                <div className="ia-table-wrap">
                  <table className="ia-table ia-mt">
                    <thead><tr><th>When</th><th>Type</th><th>To</th><th>Subject</th><th>Result</th></tr></thead>
                    <tbody>
                      {log.map(m => (
                        <tr key={m.id}>
                          <td>{when(m.created_at)}</td>
                          <td>{m.kind || '—'}</td>
                          <td>{m.recipient}</td>
                          <td>{m.subject}</td>
                          <td><span className={`ia-pill ia-tone-${m.status === 'sent' ? 'ok' : 'bad'}`}>{m.status}</span>{m.error && <small className="ia-hint ia-error-text">{m.error}</small>}</td>
                        </tr>
                      ))}
                      {!log.length && <tr><td colSpan={5} className="ia-empty">No emails logged yet.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : item ? (
            <>
              <div className="ia-editor-head">
                <div>
                  <div className="ia-kicker">INQ-{item.id} · {SOURCES[item.source] ?? item.source} · {when(item.created_at)}</div>
                  <h2>{item.name}{item.company ? ` · ${item.company}` : ''}</h2>
                </div>
                <div className="ia-top-actions">
                  <a className="ia-btn ia-ghost" href={`mailto:${item.email}?subject=${encodeURIComponent('Your inquiry to CANDRON')}`}>Reply by email</a>
                </div>
              </div>
              {item.status === 'spam' && <p className="ia-banner">Held as suspected spam: the hidden anti-bot field was filled in. It was not emailed. If it is a real inquiry, choose “Not spam”, then “Email to team”.</p>}
              {item.email_status !== 'sent' && item.status !== 'spam' && (
                <p className="ia-banner ia-banner-bad">Not emailed to the team{item.email_error ? `: ${item.email_error}` : '.'}</p>
              )}
              <section className="ia-card">
                <h3>Contact</h3>
                <table className="ia-table">
                  <tbody>
                    <tr><td>Name</td><td>{item.name}</td></tr>
                    {item.company && <tr><td>Company</td><td>{item.company}</td></tr>}
                    <tr><td>Email</td><td><a href={`mailto:${item.email}`}>{item.email}</a></td></tr>
                    {item.phone && <tr><td>Phone</td><td><a href={`tel:${item.phone}`}>{item.phone}</a></td></tr>}
                    {item.attachments && <tr><td>Attachments</td><td>{item.attachments} <small className="ia-hint">(files are only in the original email, not stored here)</small></td></tr>}
                  </tbody>
                </table>
              </section>
              {item.message && <section className="ia-card"><h3>Message</h3><p className="ia-prewrap">{item.message}</p></section>}
              {item.details && <section className="ia-card"><h3>Details</h3><pre className="ia-prewrap">{item.details}</pre></section>}
              <div className="ia-savebar">
                {msg && <span className={`ia-msg ia-${msg.tone}`} role="status">{msg.text}</span>}
                {item.status === 'spam'
                  ? <button type="button" className="ia-btn ia-ghost" onClick={() => setStatus(item.id, 'new')} disabled={busy}>Not spam</button>
                  : <button type="button" className="ia-btn ia-danger" onClick={() => setStatus(item.id, 'spam')} disabled={busy}>Spam</button>}
                {item.status === 'handled'
                  ? <button type="button" className="ia-btn ia-ghost" onClick={() => setStatus(item.id, 'new')} disabled={busy}>Reopen</button>
                  : item.status === 'new' && <button type="button" className="ia-btn ia-ghost" onClick={() => setStatus(item.id, 'handled')} disabled={busy}>Mark handled</button>}
                {item.status !== 'spam' && <button type="button" className="ia-btn ia-primary" onClick={() => resend(item.id)} disabled={busy || !props.mail.configured}>{item.email_status === 'sent' ? 'Email to team again' : 'Email to team'}</button>}
              </div>
            </>
          ) : (
            <p className="ia-empty">Select an inquiry.</p>
          )}
        </div>
      </div>
    </div>
  )
}
