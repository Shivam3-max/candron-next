import nodemailer, { type Transporter } from 'nodemailer'
import type Mail from 'nodemailer/lib/mailer'
import { getDb, isDatabaseConfigured } from '@/lib/db'

// Website email goes out through the company's Google Workspace mailbox (candron.com
// mail is hosted by Google, so SPF/DKIM already authorize it). SMTP_USER is the
// mailbox address and SMTP_PASSWORD a Google "app password" for it.
// Every send is recorded in mail_log (Admin → Inquiries → Email delivery), so a failure
// is visible to the team instead of only in the server log.

declare global {
  var __candronMailer: Transporter | undefined
}

export function isMailConfigured() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASSWORD)
}

function smtpHost() { return process.env.SMTP_HOST || 'smtp.gmail.com' }
function smtpPort() { return Number(process.env.SMTP_PORT || 465) }

function transporter(): Transporter {
  if (!global.__candronMailer) {
    const port = smtpPort()
    global.__candronMailer = nodemailer.createTransport({
      host: smtpHost(),
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    })
  }
  return global.__candronMailer
}

// Gmail only sends as the authenticated mailbox or one of its verified aliases
export function fromAddress() {
  return { name: 'CANDRON Energy Inc.', address: process.env.SMTP_FROM || process.env.SMTP_USER || '' }
}

export function teamAddress() {
  return process.env.CONTACT_TO_EMAIL || 'sales@candron.com'
}

/** Plain-text form of a nodemailer address field, for the log */
function addressText(a: Mail.Options['to']): string {
  if (!a) return ''
  if (Array.isArray(a)) return a.map(x => addressText(x)).join(', ')
  return typeof a === 'string' ? a : a.address || ''
}

/** A short, readable reason for an SMTP failure (no credentials are ever part of it). */
export function mailErrorText(error: unknown) {
  const e = error as { code?: string; responseCode?: number; response?: string; message?: string }
  const raw = [e?.code, e?.responseCode, e?.response || e?.message].filter(Boolean).join(' · ') || String(error)
  return raw.replace(/\s+/g, ' ').slice(0, 480)
}

async function logMail(row: { kind: string; to: string; subject: string; status: 'sent' | 'failed'; error?: string; response?: string; ms: number }) {
  if (!isDatabaseConfigured()) return
  try {
    await getDb().execute(
      'INSERT INTO mail_log (created_at, kind, recipient, subject, status, error, response, duration_ms) VALUES (UTC_TIMESTAMP(),?,?,?,?,?,?,?)',
      [row.kind.slice(0, 40), row.to.slice(0, 500), row.subject.slice(0, 255), row.status, (row.error ?? '').slice(0, 500), (row.response ?? '').slice(0, 255), Math.min(row.ms, 4_000_000_000)],
    )
    // Keep about three months
    if (Math.random() < 0.02) await getDb().execute('DELETE FROM mail_log WHERE created_at < UTC_TIMESTAMP() - INTERVAL 90 DAY')
  } catch (error) {
    console.warn('[mail] could not write mail_log:', error instanceof Error ? error.message : error)
  }
}

/**
 * Sends one email from the website mailbox and records the result. Throws on failure, like
 * nodemailer, so callers keep their own handling; `kind` labels the log row (e.g. "contact").
 * Addresses the server rejected are treated as a failure, since that mail never left.
 */
export async function sendMail(message: Omit<Mail.Options, 'from'>, kind = '') {
  const started = Date.now()
  const to = addressText(message.to)
  const subject = String(message.subject ?? '')
  try {
    const info = await transporter().sendMail({ from: fromAddress(), ...message })
    const rejected = ((info.rejected ?? []) as (string | { address?: string })[]).map(r => (typeof r === 'string' ? r : r.address ?? ''))
    if (rejected.length) throw Object.assign(new Error(`Recipient rejected: ${rejected.join(', ')}`), { response: info.response })
    await logMail({ kind, to, subject, status: 'sent', response: info.response, ms: Date.now() - started })
    return info
  } catch (error) {
    console.error(`[mail] ${kind || 'email'} to ${to} failed:`, mailErrorText(error))
    await logMail({ kind, to, subject, status: 'failed', error: mailErrorText(error), ms: Date.now() - started })
    throw error
  }
}

/** Settings shown on the admin email page. Never includes the password. */
export function mailSettings() {
  const user = (process.env.SMTP_USER || '').trim()
  const team = teamAddress().split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
  return {
    configured: isMailConfigured(),
    host: smtpHost(),
    port: smtpPort(),
    user,
    from: fromAddress().address,
    team: teamAddress(),
    // Gmail can file mail a mailbox sends to itself under Sent instead of the inbox
    sendsToItself: Boolean(user) && team.includes(user.toLowerCase()),
  }
}

/** Logs in to the SMTP server without sending anything. */
export async function verifyMail(): Promise<{ ok: true; ms: number } | { ok: false; error: string; ms: number }> {
  const started = Date.now()
  if (!isMailConfigured()) return { ok: false, error: 'SMTP_USER and SMTP_PASSWORD are not set on the server.', ms: 0 }
  try {
    await transporter().verify()
    return { ok: true, ms: Date.now() - started }
  } catch (error) {
    return { ok: false, error: mailErrorText(error), ms: Date.now() - started }
  }
}
