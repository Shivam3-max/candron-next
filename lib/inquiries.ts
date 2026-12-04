import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { getDb, isDatabaseConfigured } from '@/lib/db'
import { isMailConfigured, mailErrorText, sendMail, teamAddress } from '@/lib/mailer'

/**
 * Website form submissions. Every one is stored before any email goes out, so an inquiry is
 * never lost when email fails or lands somewhere unexpected; the team sees them all in
 * Admin → Inquiries, with the email result and a resend button.
 */

export const INQUIRY_SOURCES = {
  contact: 'Contact form',
  inventory_quote: 'Inventory quote',
  oil_readout: 'Oil-test read-out',
  radar: 'Projects radar sign-up',
  datasheet: 'Data sheet',
  configurator: 'Configurator',
  newsletter: 'Inventory list sign-up',
} as const
export type InquirySource = keyof typeof INQUIRY_SOURCES

export interface InquiryInput {
  source: InquirySource
  name: string
  company: string
  email: string
  phone: string
  message: string
  details: string
  attachments: string[]
}

export type InquiryRow = RowDataPacket & {
  id: number; source: InquirySource; name: string; company: string; email: string; phone: string
  message: string | null; details: string | null; attachments: string; status: string
  email_status: string; email_error: string; created_at: Date
}

/** Stores a submission; returns its id, or null when there is no database (the email still goes). */
export async function recordInquiry(i: InquiryInput, status: 'new' | 'spam' = 'new'): Promise<number | null> {
  if (!isDatabaseConfigured()) return null
  try {
    const [res] = await getDb().execute<ResultSetHeader>(
      `INSERT INTO inquiries (source, name, company, email, phone, message, details, attachments, status, email_status, created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,UTC_TIMESTAMP())`,
      [i.source, i.name.slice(0, 200), i.company.slice(0, 200), i.email.slice(0, 254), i.phone.slice(0, 50),
        i.message.slice(0, 5000), i.details.slice(0, 20000) || null, i.attachments.join(', ').slice(0, 600),
        status, status === 'spam' ? 'skipped' : 'pending'],
    )
    return res.insertId
  } catch (error) {
    console.error('[inquiries] could not store a submission:', error instanceof Error ? error.message : error)
    return null
  }
}

async function setEmailResult(id: number | null, status: 'sent' | 'failed' | 'not_configured', error = '') {
  if (!id) return
  await getDb().execute('UPDATE inquiries SET email_status=?, email_error=? WHERE id=?', [status, error.slice(0, 500), id])
    .catch(e => console.warn('[inquiries] could not update email status:', e instanceof Error ? e.message : e))
}

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[c]!)

function teamEmail(i: InquiryInput, opts: { id: number | null; submittedAt: string; resend: boolean }) {
  const s = { name: esc(i.name), company: esc(i.company), email: esc(i.email), phone: esc(i.phone), message: esc(i.message), details: esc(i.details) }
  const row = (label: string, value: string, color = '#05091F') =>
    `<tr><td style="padding:10px 0;border-bottom:1px solid #f0f2f8;font-size:12px;color:#6b7a99;width:130px">${label}</td><td style="padding:10px 0;border-bottom:1px solid #f0f2f8;font-size:14px;color:${color}">${value}</td></tr>`
  const kind = i.source === 'configurator' ? 'Configurator Request' : i.details ? 'Data Sheet' : i.source === 'contact' ? 'New Inquiry' : INQUIRY_SOURCES[i.source]
  const html = `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#111">
        <div style="background:#05091F;padding:24px 32px;border-radius:8px 8px 0 0">
          <p style="margin:0;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.5)">CANDRON Energy Inc.</p>
          <h1 style="margin:8px 0 0;font-size:20px;color:#fff">${opts.resend ? 'Resent: ' : ''}${esc(INQUIRY_SOURCES[i.source])}</h1>
        </div>
        <div style="padding:32px;background:#fff;border:1px solid #e8ecf5;border-top:none;border-radius:0 0 8px 8px">
          <table style="width:100%;border-collapse:collapse">
            ${row('Name', `<strong>${s.name}</strong>`)}
            ${s.company ? row('Company', s.company) : ''}
            ${row('Email', `<a href="mailto:${s.email}" style="color:#0047FF">${s.email}</a>`, '#0047FF')}
            ${s.phone ? row('Phone', s.phone) : ''}
            ${row('Submitted', opts.submittedAt)}
            ${opts.id ? row('Reference', `INQ-${opts.id}`) : ''}
          </table>
          <div style="margin-top:24px">
            <p style="font-size:12px;color:#6b7a99;margin:0 0 8px;letter-spacing:.1em;text-transform:uppercase">Message</p>
            <div style="background:#f4f6fa;border-radius:6px;padding:16px 20px;font-size:14px;line-height:1.7;color:#05091F;white-space:pre-wrap">${s.message}</div>
          </div>
          ${s.details ? `<div style="margin-top:24px">
            <p style="font-size:12px;color:#6b7a99;margin:0 0 8px;letter-spacing:.1em;text-transform:uppercase">Data sheet</p>
            <div style="background:#f4f6fa;border-radius:6px;padding:16px 20px;font-family:Menlo,Consolas,monospace;font-size:13px;line-height:1.6;color:#05091F;white-space:pre-wrap">${s.details}</div>
          </div>` : ''}
          ${i.attachments.length ? `<div style="margin-top:16px;font-size:12px;color:#6b7a99">Attachments: ${i.attachments.map(esc).join(', ')}${opts.resend ? ' (not included in a resend; ask the sender for them)' : ''}</div>` : ''}
          <div style="margin-top:24px;padding-top:16px;border-top:1px solid #f0f2f8">
            <a href="mailto:${s.email}" style="display:inline-block;background:#0047FF;color:#fff;text-decoration:none;padding:10px 24px;border-radius:6px;font-size:13px;font-weight:700">Reply to ${s.name}</a>
          </div>
        </div>
      </div>`
  const text = `${opts.resend ? 'Resent: ' : ''}${INQUIRY_SOURCES[i.source]} from ${i.name}${i.company ? ` (${i.company})` : ''}
Email: ${i.email}${i.phone ? `\nPhone: ${i.phone}` : ''}
Submitted: ${opts.submittedAt}${opts.id ? `\nReference: INQ-${opts.id}` : ''}

${i.message}${i.details ? `\n\n${i.details}` : ''}${i.attachments.length ? `\n\nAttachments: ${i.attachments.join(', ')}` : ''}`
  return { subject: `${opts.resend ? 'Resent: ' : ''}${kind} from ${i.name}${i.company ? ` — ${i.company}` : ''}`, html, text }
}

/** The fixed reply a visitor gets. A footer sign-up has no name and asked for updates, not a reply. */
function confirmationMail(i: InquiryInput) {
  const signUp = i.source === 'newsletter'
  const heading = signUp ? 'You’re on our inventory list' : 'We received your request'
  const greeting = signUp ? 'Hi there,' : `Hi ${i.name},`
  const body = signUp
    ? 'Thank you for subscribing to the CANDRON Energy Inc. inventory list. We will email you product availability updates, industry insights and company news. To stop them at any time, reply to this email with “unsubscribe”.'
    : 'Thank you for contacting CANDRON Energy Inc. We have received your request and a member of our team will get back to you shortly.'
  const contact = signUp ? 'Looking for something specific? Call us 24/7 at' : 'For urgent needs, call us 24/7 at'
  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#111">
      <div style="background:#05091F;padding:24px 32px;border-radius:8px 8px 0 0">
        <p style="margin:0;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.5)">CANDRON Energy Inc.</p>
        <h1 style="margin:8px 0 0;font-size:20px;color:#fff">${heading}</h1>
      </div>
      <div style="padding:32px;background:#fff;border:1px solid #e8ecf5;border-top:none;border-radius:0 0 8px 8px;font-size:14px;line-height:1.7;color:#05091F">
        <p style="margin:0 0 16px">${esc(greeting)}</p>
        <p style="margin:0 0 16px">${body}</p>
        <p style="margin:0 0 24px">${contact} <a href="tel:+16476162595" style="color:#0047FF">+1 (647) 616-2595</a> or simply reply to this email.</p>
        <p style="margin:0;font-size:12px;color:#6b7a99">CANDRON Energy Inc. · Toronto, Ontario, Canada · <a href="https://candron.com" style="color:#6b7a99">candron.com</a></p>
      </div>
    </div>
  `
  const text = `${greeting}

${body}

${contact} +1 (647) 616-2595 or reply to this email.

CANDRON Energy Inc.
Toronto, Ontario, Canada
https://candron.com`
  return { subject: `${heading} — CANDRON Energy Inc.`, html, text }
}

/**
 * Emails a stored inquiry to the team (with any attachments) and, on first send, a fixed
 * confirmation to the visitor. Records the result on the inquiry. Returns whether the team got it.
 */
export async function emailInquiry(
  i: InquiryInput,
  opts: { id: number | null; files?: { filename: string; content: Buffer }[]; resend?: boolean },
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!isMailConfigured()) {
    console.error('[inquiries] SMTP_USER / SMTP_PASSWORD are not set; the inquiry was not emailed.')
    await setEmailResult(opts.id, 'not_configured', 'SMTP_USER and SMTP_PASSWORD are not set on the server.')
    return { ok: false, error: 'not configured' }
  }
  const resend = Boolean(opts.resend)
  const mail = teamEmail(i, { id: opts.id, submittedAt: new Date().toISOString(), resend })
  try {
    await sendMail({ to: teamAddress(), replyTo: { name: i.name, address: i.email }, ...mail, attachments: resend ? [] : opts.files ?? [] }, `inquiry:${i.source}`)
  } catch (error) {
    await setEmailResult(opts.id, 'failed', mailErrorText(error))
    return { ok: false, error: mailErrorText(error) }
  }
  await setEmailResult(opts.id, 'sent')
  if (resend) return { ok: true }
  // Confirmation to the visitor. Fixed text only: echoing their message would let
  // anyone use the form to send arbitrary content from candron.com.
  await sendMail({
    to: i.source === 'newsletter' ? i.email : { name: i.name, address: i.email },
    replyTo: teamAddress(),
    ...confirmationMail(i),
  }, 'inquiry:confirmation').catch(() => { /* logged in mail_log; the team already has the inquiry */ })
  return { ok: true }
}

// ── Admin ───────────────────────────────────────────────────────────────

export async function listInquiries(filter: 'open' | 'all' | 'unsent' | 'spam' = 'open') {
  const where = {
    open: "status='new'",
    all: "status<>'spam'",
    unsent: "status<>'spam' AND email_status IN ('failed','not_configured','pending')",
    spam: "status='spam'",
  }[filter]
  const [rows] = await getDb().query<InquiryRow[]>(`SELECT * FROM inquiries WHERE ${where} ORDER BY id DESC LIMIT 300`)
  return rows
}

export async function inquiryCounts() {
  const [rows] = await getDb().query<(RowDataPacket & { open: number; unsent: number; spam: number })[]>(
    `SELECT SUM(status='new') open, SUM(status<>'spam' AND email_status IN ('failed','not_configured','pending')) unsent, SUM(status='spam') spam FROM inquiries`,
  )
  return { open: Number(rows[0]?.open ?? 0), unsent: Number(rows[0]?.unsent ?? 0), spam: Number(rows[0]?.spam ?? 0) }
}

export async function getInquiry(id: number) {
  const [rows] = await getDb().execute<InquiryRow[]>('SELECT * FROM inquiries WHERE id=? LIMIT 1', [id])
  return rows[0] ?? null
}

export async function setInquiryStatus(id: number, status: 'new' | 'handled' | 'spam') {
  // One rescued from spam was never emailed: list it under "Not emailed" until it is
  await getDb().execute(
    "UPDATE inquiries SET email_status=IF(status='spam' AND ?<>'spam' AND email_status='skipped','pending',email_status), status=? WHERE id=?",
    [status, status, id],
  )
}

/** Sends a stored inquiry to the team again (without attachments, which are not stored). */
export async function resendInquiry(id: number) {
  const row = await getInquiry(id)
  if (!row) return { ok: false as const, error: 'Inquiry not found.' }
  return emailInquiry({
    source: row.source, name: row.name, company: row.company, email: row.email, phone: row.phone,
    message: row.message ?? '', details: row.details ?? '', attachments: row.attachments ? row.attachments.split(', ') : [],
  }, { id, resend: true })
}

export type MailLogRow = RowDataPacket & { id: number; created_at: Date; kind: string; recipient: string; subject: string; status: string; error: string; response: string; duration_ms: number }

export async function recentMail(limit = 60) {
  const [rows] = await getDb().query<MailLogRow[]>('SELECT * FROM mail_log ORDER BY id DESC LIMIT ?', [limit])
  const [[stats]] = await getDb().query<(RowDataPacket & { sent: number; failed: number })[]>(
    "SELECT SUM(status='sent') sent, SUM(status='failed') failed FROM mail_log WHERE created_at > UTC_TIMESTAMP() - INTERVAL 7 DAY",
  )
  return { rows, week: { sent: Number(stats?.sent ?? 0), failed: Number(stats?.failed ?? 0) } }
}
