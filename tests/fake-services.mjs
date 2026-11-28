/* eslint-disable @typescript-eslint/no-unused-vars -- destructuring drops internal fields from API responses */
// Local stand-ins for Stripe and the mail server, for end-to-end testing before real Stripe keys exist.
//
//   node tests/fake-services.mjs
//
// • Fake Stripe API on http://localhost:12111. Point the app at it with STRIPE_MOCK_URL=http://localhost:12111
//   and any sk_test_ key (lib/shop/stripe.ts; ignored in production and for live keys). It implements the
//   calls the shop makes: customers, Checkout Sessions, Invoices, invoice items, PaymentIntents, refunds.
// • Hosted pages: /pay/<session> (the "Stripe Checkout" page: card, declined card, bank debit, cancel) and
//   /invoice/<id> (pay or fail an invoice). Each outcome sends a signed webhook to the app, like Stripe does.
// • Mail catcher (SMTP) on localhost:2525: point the app at it with SMTP_HOST=127.0.0.1 SMTP_PORT=2525
//   SMTP_USER=shop@example.test SMTP_PASSWORD=x. Every email is kept and shown on the dashboard.
// • Dashboard: http://localhost:12111/ lists sessions, invoices, webhooks and emails.
//   JSON for scripts: /__state, /__mail, /__webhooks; POST /__reset clears everything.
//
// Tax here is a simple stand-in for Stripe Tax (HST/GST/QST by province, nothing for the US, nothing for
// exempt customers), so totals can be checked. Real Stripe Tax is verified in the Stripe test-mode run.
import http from 'node:http'
import net from 'node:net'
import { randomBytes } from 'node:crypto'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const Stripe = require('stripe')

const PORT = Number(process.env.MOCK_PORT || 12111)
const SMTP_PORT = Number(process.env.MOCK_SMTP_PORT || 2525)
const BASE = `http://localhost:${PORT}`
const WEBHOOK_URL = process.env.MOCK_WEBHOOK_URL || 'http://localhost:3100/api/stripe/webhook'
const WEBHOOK_SECRET = process.env.MOCK_WEBHOOK_SECRET || 'whsec_local_e2e_test_secret'
const signer = new Stripe('sk_test_mock')

// ── State ────────────────────────────────────────────────────────────────
let S
const reset = () => { S = { customers: {}, sessions: {}, invoices: {}, intents: {}, charges: {}, refunds: {}, webhooks: [], mail: [], stripeEmails: [], idem: {}, seq: 1 } }
reset()
const id = prefix => `${prefix}_mock${String(S.seq++).padStart(5, '0')}${randomBytes(3).toString('hex')}`
const now = () => Math.floor(Date.now() / 1000)

// ── Stripe-style form parsing: a[b][0][c]=x ──────────────────────────────
function parseForm(body) {
  const out = {}
  for (const pair of body.split('&').filter(Boolean)) {
    const [rawK, rawV = ''] = pair.split('=')
    const key = decodeURIComponent(rawK.replace(/\+/g, ' ')), value = decodeURIComponent(rawV.replace(/\+/g, ' '))
    const parts = key.match(/^[^[]+|\[[^\]]*\]/g).map(p => p.replace(/^\[|\]$/g, ''))
    let node = out
    parts.forEach((p, i) => {
      if (i === parts.length - 1) node[p] = value
      else node = node[p] ??= {}
    })
  }
  const arrays = v => {
    if (v && typeof v === 'object') {
      for (const k of Object.keys(v)) v[k] = arrays(v[k])
      const keys = Object.keys(v)
      if (keys.length && keys.every(k => /^\d+$/.test(k))) return keys.sort((a, b) => a - b).map(k => v[k])
    }
    return v
  }
  return arrays(out)
}
const num = v => Number(v ?? 0)
const bool = v => v === true || v === 'true'

// ── Tax stand-in ─────────────────────────────────────────────────────────
const HST = { ON: 13, NB: 15, NS: 14, NL: 15, PE: 15 }
function taxRate(customer, automatic) {
  if (!bool(automatic)) return 0
  if (!customer || customer.tax_exempt === 'exempt') return 0
  const a = customer.shipping?.address ?? customer.address ?? {}
  if (a.country !== 'CA') return 0
  if (HST[a.state]) return HST[a.state]
  if (a.state === 'QC') return 14.975
  return 5
}
const taxOf = (cents, rate) => Math.round(cents * rate / 100)

// ── Webhooks ─────────────────────────────────────────────────────────────
async function sendEvent(type, object, eventId = id('evt')) {
  const payload = JSON.stringify({ id: eventId, object: 'event', type, api_version: '2026-10-28', created: now(), livemode: false, data: { object } })
  const header = signer.webhooks.generateTestHeaderString({ payload, secret: WEBHOOK_SECRET })
  const entry = { id: eventId, type, object: object.id, at: new Date().toISOString(), status: 0, response: '' }
  S.webhooks.push(entry)
  try {
    const r = await fetch(WEBHOOK_URL, { method: 'POST', headers: { 'content-type': 'application/json', 'stripe-signature': header }, body: payload })
    entry.status = r.status; entry.response = (await r.text()).slice(0, 300)
  } catch (error) { entry.status = -1; entry.response = String(error?.message ?? error) }
  entry.payload = payload
  return entry
}
async function resendEvent(eventId) {
  const old = S.webhooks.find(w => w.id === eventId)
  if (!old) return null
  const ev = JSON.parse(old.payload)
  return sendEvent(ev.type, ev.data.object, ev.id)
}

// ── Payments ─────────────────────────────────────────────────────────────
function createPayment(amount, currency, method, metadata = {}) {
  const ch = { id: id('ch'), object: 'charge', amount, amount_refunded: 0, currency, refunded: false, payment_intent: null }
  const pm = method === 'card'
    ? { id: id('pm'), object: 'payment_method', type: 'card', card: { brand: 'visa', last4: '4242' } }
    : method === 'us_bank_account'
      ? { id: id('pm'), object: 'payment_method', type: 'us_bank_account', us_bank_account: { last4: '6789' } }
      : { id: id('pm'), object: 'payment_method', type: 'acss_debit', acss_debit: { last4: '6789' } }
  const pi = { id: id('pi'), object: 'payment_intent', amount, amount_received: 0, currency, status: 'processing', payment_method: pm, latest_charge: ch, metadata }
  ch.payment_intent = pi.id
  S.intents[pi.id] = pi; S.charges[ch.id] = ch
  return pi
}
const succeed = pi => { pi.status = 'succeeded'; pi.amount_received = pi.amount }

// ── Checkout Sessions ────────────────────────────────────────────────────
function createSession(p) {
  const customer = S.customers[p.customer]
  const rate = taxRate(customer, p.automatic_tax?.enabled)
  const lines = (p.line_items ?? []).map(l => ({ name: l.price_data?.product_data?.name, quantity: num(l.quantity), unit: num(l.price_data?.unit_amount) }))
  const subtotal = lines.reduce((s, l) => s + l.unit * l.quantity, 0)
  const ship = num(p.shipping_options?.[0]?.shipping_rate_data?.fixed_amount?.amount)
  const tax = taxOf(subtotal, rate) + taxOf(ship, rate)
  const currency = (p.line_items?.[0]?.price_data?.currency ?? 'cad').toLowerCase()
  const s = {
    id: id('cs_test'), object: 'checkout.session', status: 'open', payment_status: 'unpaid', mode: p.mode, customer: p.customer,
    client_reference_id: p.client_reference_id, metadata: p.metadata ?? {}, currency,
    amount_subtotal: subtotal, amount_total: subtotal + ship + tax,
    total_details: { amount_tax: tax, amount_shipping: ship, amount_discount: 0 },
    shipping_cost: ship ? { amount_subtotal: ship, amount_total: ship + taxOf(ship, rate) } : null,
    payment_method_types: p.allowed_payment_method_types ?? ['card'], payment_intent: null, invoice: null,
    invoice_creation: p.invoice_creation, success_url: p.success_url, cancel_url: p.cancel_url,
    expires_at: num(p.expires_at) || now() + 86400, created: now(), lines, taxRate: rate, submit_message: p.custom_text?.submit?.message ?? '',
  }
  s.url = `${BASE}/pay/${s.id}`
  S.sessions[s.id] = s
  return s
}
const publicSession = s => { const { lines, taxRate: _r, submit_message: _m, invoice_creation: _i, ...rest } = s; return rest }

async function completeSession(s, method) {
  if (s.status !== 'open') throw new Error(`Session is ${s.status}`)
  const pi = createPayment(s.amount_total, s.currency, method, s.metadata)
  s.payment_intent = pi.id
  s.status = 'complete'
  if (method === 'card') { succeed(pi); s.payment_status = 'paid' }
  if (bool(s.invoice_creation?.enabled)) {
    const d = s.invoice_creation.invoice_data ?? {}
    const inv = makeInvoice({ customer: s.customer, currency: s.currency, metadata: d.metadata ?? {}, description: d.description, custom_fields: d.custom_fields, footer: d.footer })
    inv.lines = s.lines.map(l => ({ description: `${l.name} × ${l.quantity}`, amount: l.unit * l.quantity }))
    inv.subtotal = s.amount_subtotal + (s.shipping_cost?.amount_subtotal ?? 0); inv.tax = s.total_details.amount_tax
    inv.total = s.amount_total; inv.total_excluding_tax = inv.subtotal
    inv.status = s.payment_status === 'paid' ? 'paid' : 'open'; inv.amount_paid = s.payment_status === 'paid' ? inv.total : 0
    inv.number = `MOCK-${String(Object.keys(S.invoices).length).padStart(4, '0')}`; inv.hosted_invoice_url = `${BASE}/invoice/${inv.id}`
    s.invoice = inv.id
  }
  await sendEvent('checkout.session.completed', publicSession(s))
}

async function settleBank(s, ok) {
  if (s.status !== 'complete' || s.payment_status !== 'unpaid') throw new Error('No bank payment is processing for this session')
  const pi = S.intents[s.payment_intent]
  if (ok) { succeed(pi); s.payment_status = 'paid'; if (s.invoice) { S.invoices[s.invoice].status = 'paid'; S.invoices[s.invoice].amount_paid = S.invoices[s.invoice].total } }
  else pi.status = 'requires_payment_method'
  await sendEvent(ok ? 'checkout.session.async_payment_succeeded' : 'checkout.session.async_payment_failed', publicSession(s))
}

async function expireSession(s) {
  if (s.status !== 'open') throw new Error(`Session is ${s.status}`)
  s.status = 'expired'
  await sendEvent('checkout.session.expired', publicSession(s))
}

// ── Invoices ─────────────────────────────────────────────────────────────
function makeInvoice(p) {
  const inv = {
    id: id('in'), object: 'invoice', status: 'draft', customer: p.customer, currency: (p.currency ?? 'cad').toLowerCase(), metadata: p.metadata ?? {},
    description: p.description ?? '', collection_method: p.collection_method ?? 'charge_automatically', days_until_due: num(p.days_until_due) || null,
    automatic_tax: { enabled: bool(p.automatic_tax?.enabled) }, custom_fields: p.custom_fields ?? [], footer: p.footer ?? '',
    payment_settings: p.payment_settings ?? {}, lines: [], subtotal: 0, tax: 0, total: 0, total_excluding_tax: 0, amount_paid: 0,
    number: null, hosted_invoice_url: null, due_date: null, payment_intent: null, paid_out_of_band: false, created: now(),
  }
  S.invoices[inv.id] = inv
  return inv
}
function finalize(inv) {
  if (inv.status !== 'draft') throw new Error(`Invoice is ${inv.status}`)
  const rate = taxRate(S.customers[inv.customer], inv.automatic_tax.enabled)
  inv.subtotal = inv.lines.reduce((s, l) => s + l.amount, 0)
  inv.tax = inv.lines.reduce((s, l) => s + taxOf(l.amount, rate), 0)
  inv.total = inv.subtotal + inv.tax; inv.total_excluding_tax = inv.subtotal
  inv.status = 'open'; inv.number = `MOCK-${String(Object.keys(S.invoices).length).padStart(4, '0')}`
  inv.hosted_invoice_url = `${BASE}/invoice/${inv.id}`
  inv.due_date = inv.days_until_due ? now() + inv.days_until_due * 86400 : null
  return inv
}
async function payInvoice(inv, { outOfBand = false, fail = false } = {}) {
  if (inv.status !== 'open') throw new Error(`Invoice is ${inv.status}`)
  if (fail) return sendEvent('invoice.payment_failed', inv)
  if (!outOfBand) { const pi = createPayment(inv.total, inv.currency, 'card', inv.metadata); succeed(pi); inv.payment_intent = pi.id }
  inv.status = 'paid'; inv.amount_paid = inv.total; inv.paid_out_of_band = outOfBand
  await sendEvent('invoice.paid', inv)
  return inv
}

// ── Stripe API ───────────────────────────────────────────────────────────
const fail = (res, status, message, type = 'invalid_request_error') => json(res, status, { error: { type, message } })
const json = (res, status, body) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)) }
const html = (res, body, status = 200) => { res.writeHead(status, { 'content-type': 'text/html; charset=utf-8' }); res.end(body) }
const redirect = (res, url) => { res.writeHead(303, { location: url }); res.end() }

async function api(method, path, p) {
  let m
  // Any email starting "stripe-down" simulates a Stripe outage
  if (method === 'POST' && /^stripe-down/.test(p.email ?? '')) throw Object.assign(new Error('Simulated Stripe outage'), { status: 500 })
  if (method === 'POST' && path === '/v1/customers') {
    const c = { id: id('cus'), object: 'customer', email: p.email, name: p.name, phone: p.phone, address: p.address, shipping: p.shipping, tax_exempt: p.tax_exempt ?? 'none', metadata: p.metadata ?? {} }
    S.customers[c.id] = c
    return c
  }
  if (method === 'POST' && path === '/v1/checkout/sessions') {
    if (!S.customers[p.customer]) throw Object.assign(new Error(`No such customer: '${p.customer}'`), { status: 400 })
    if (!(p.allowed_payment_method_types ?? []).length) throw Object.assign(new Error('allowed_payment_method_types is empty'), { status: 400 })
    if (num(p.expires_at) && num(p.expires_at) < now() + 30 * 60 - 5) throw Object.assign(new Error('expires_at must be at least 30 minutes from now'), { status: 400 })
    return publicSession(createSession(p))
  }
  if ((m = path.match(/^\/v1\/checkout\/sessions\/([^/]+)$/)) && method === 'GET') {
    const s = S.sessions[m[1]]; if (!s) throw Object.assign(new Error('No such checkout.session'), { status: 404 })
    return publicSession(s)
  }
  if ((m = path.match(/^\/v1\/checkout\/sessions\/([^/]+)\/expire$/)) && method === 'POST') {
    const s = S.sessions[m[1]]; if (!s) throw Object.assign(new Error('No such checkout.session'), { status: 404 })
    await expireSession(s)
    return publicSession(s)
  }
  if (method === 'POST' && path === '/v1/invoices') return makeInvoice(p)
  if (method === 'POST' && path === '/v1/invoiceitems') {
    const inv = S.invoices[p.invoice]
    if (!inv || inv.status !== 'draft') throw Object.assign(new Error('Invoice is not a draft'), { status: 400 })
    const item = { id: id('ii'), object: 'invoiceitem', amount: num(p.amount), description: p.description, tax_code: p.tax_code }
    inv.lines.push(item)
    return item
  }
  if ((m = path.match(/^\/v1\/invoices\/([^/]+)(?:\/(finalize|send|pay|void))?$/))) {
    const inv = S.invoices[m[1]]; if (!inv) throw Object.assign(new Error('No such invoice'), { status: 404 })
    if (method === 'GET' && !m[2]) return inv
    if (m[2] === 'finalize') return finalize(inv)
    if (m[2] === 'send') {
      if (inv.status !== 'open') throw Object.assign(new Error('Only open invoices can be sent'), { status: 400 })
      S.stripeEmails.push({ at: new Date().toISOString(), to: S.customers[inv.customer]?.email, what: `Invoice ${inv.number} (${(inv.total / 100).toFixed(2)} ${inv.currency.toUpperCase()})`, url: inv.hosted_invoice_url })
      return inv
    }
    if (m[2] === 'pay') return payInvoice(inv, { outOfBand: bool(p.paid_out_of_band) })
    if (m[2] === 'void') {
      if (inv.status !== 'open') throw Object.assign(new Error(`Invoice is ${inv.status}`), { status: 400 })
      inv.status = 'void'
      return inv
    }
  }
  if ((m = path.match(/^\/v1\/payment_intents\/([^/]+)$/)) && method === 'GET') {
    const pi = S.intents[m[1]]; if (!pi) throw Object.assign(new Error('No such payment_intent'), { status: 404 })
    return pi
  }
  if (method === 'POST' && path === '/v1/refunds') {
    const pi = S.intents[p.payment_intent]; if (!pi) throw Object.assign(new Error('No such payment_intent'), { status: 404 })
    const ch = pi.latest_charge
    const amount = p.amount ? num(p.amount) : ch.amount - ch.amount_refunded
    if (pi.status !== 'succeeded') throw Object.assign(new Error('PaymentIntent has not succeeded'), { status: 400 })
    if (amount <= 0 || amount > ch.amount - ch.amount_refunded) throw Object.assign(new Error(`Refund amount (${amount}) is greater than unrefunded amount on charge (${ch.amount - ch.amount_refunded})`), { status: 400 })
    ch.amount_refunded += amount; ch.refunded = ch.amount_refunded === ch.amount
    const r = { id: id('re'), object: 'refund', amount, payment_intent: pi.id, status: 'succeeded', metadata: p.metadata ?? {} }
    S.refunds[r.id] = r
    setTimeout(() => sendEvent('charge.refunded', { ...ch }), 50)
    return r
  }
  throw Object.assign(new Error(`The stand-in doesn't implement ${method} ${path}`), { status: 404 })
}

// ── Hosted pages and dashboard ───────────────────────────────────────────
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const money = (c, cur) => `${(c / 100).toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${String(cur).toUpperCase()}`
const page = (title, body) => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<style>body{font:15px/1.5 system-ui,sans-serif;max-width:720px;margin:24px auto;padding:0 16px;color:#1a1f36;background:#f6f8fa}
.card{background:#fff;border:1px solid #e3e8ee;border-radius:10px;padding:20px;margin:0 0 16px}.banner{background:#fff4d6;border:1px solid #f0d58a;border-radius:8px;padding:8px 12px;font-size:13px;margin-bottom:16px}
table{width:100%;border-collapse:collapse}td,th{padding:6px 4px;border-bottom:1px solid #eef1f5;text-align:left;font-size:13px;vertical-align:top}td.r{text-align:right}
button{font:inherit;padding:10px 14px;border-radius:8px;border:1px solid #c9d1db;background:#fff;cursor:pointer;margin:4px 6px 4px 0}button.pay{background:#635bff;color:#fff;border-color:#635bff}
h1{font-size:20px}h2{font-size:16px;margin:0 0 8px}.muted{color:#6b7385;font-size:13px}code{font-size:12px}</style></head><body>
<div class="banner"><strong>Local Stripe stand-in</strong> — no real money. <a href="/">Dashboard</a></div>${body}</body></html>`

function payPage(s, note = '') {
  const lines = s.lines.map(l => `<tr><td>${esc(l.name)} × ${l.quantity}</td><td class="r">${money(l.unit * l.quantity, s.currency)}</td></tr>`).join('')
  const ship = s.shipping_cost ? `<tr><td>Freight</td><td class="r">${money(s.shipping_cost.amount_subtotal, s.currency)}</td></tr>` : ''
  const bank = s.payment_method_types.find(t => t === 'acss_debit' || t === 'us_bank_account')
  const actions = s.status === 'open'
    ? `<form method="post" action="/pay/${s.id}">
        ${s.payment_method_types.includes('card') ? '<button class="pay" name="action" value="card">Pay by card (4242, succeeds)</button><button name="action" value="declined">Card declined (4000 0000 0000 0002)</button>' : ''}
        ${bank ? `<button name="action" value="bank">${bank === 'acss_debit' ? 'Canadian bank debit (PAD)' : 'US bank account (ACH)'}: processing</button>` : ''}
        <button name="action" value="cancel">← Back to the shop</button></form>`
    : `<p>This payment page is <strong>${esc(s.status)}</strong>.</p>`
  return page('Pay CANDRON', `<div class="card"><h1>Pay CANDRON Energy Inc.</h1>${note ? `<p style="color:#c0123c">${esc(note)}</p>` : ''}
    <table>${lines}${ship}<tr><td>Tax (${s.taxRate}% stand-in)</td><td class="r">${money(s.total_details.amount_tax, s.currency)}</td></tr>
    <tr><th>Total</th><th class="r">${money(s.amount_total, s.currency)}</th></tr></table>
    ${s.submit_message ? `<p class="muted">${esc(s.submit_message)}</p>` : ''}
    <p class="muted">Methods offered: ${esc(s.payment_method_types.join(', '))} · expires ${new Date(s.expires_at * 1000).toLocaleTimeString()}</p>${actions}</div>`)
}

function invoicePage(inv) {
  const lines = inv.lines.map(l => `<tr><td>${esc(l.description)}</td><td class="r">${money(l.amount, inv.currency)}</td></tr>`).join('')
  const fields = (inv.custom_fields ?? []).map(f => `${esc(f.name)}: ${esc(f.value)}`).join(' · ')
  return page(`Invoice ${inv.number}`, `<div class="card"><h1>Invoice ${esc(inv.number)} — ${esc(inv.status)}</h1><p class="muted">${esc(inv.description)}</p>
    <table>${lines}<tr><td>Tax</td><td class="r">${money(inv.tax, inv.currency)}</td></tr><tr><th>Total</th><th class="r">${money(inv.total, inv.currency)}</th></tr></table>
    ${fields ? `<p class="muted">${fields}</p>` : ''}${inv.footer ? `<p class="muted">${esc(inv.footer)}</p>` : ''}
    ${inv.status === 'open' ? `<form method="post" action="/invoice/${inv.id}"><button class="pay" name="action" value="pay">Pay invoice by card</button><button name="action" value="fail">Payment fails</button></form>` : ''}</div>`)
}

function dashboard() {
  const sessions = Object.values(S.sessions).reverse().map(s => `<tr><td><a href="/pay/${s.id}">${s.id.slice(0, 22)}</a><br><span class="muted">order ${esc(s.metadata.order_number ?? '')} ${esc(s.metadata.kind ?? '')}</span></td><td>${s.status} / ${s.payment_status}</td><td class="r">${money(s.amount_total, s.currency)}</td>
    <td>${s.status === 'open' ? `<form method="post" action="/__expire/${s.id}"><button>Expire</button></form>` : ''}${s.status === 'complete' && s.payment_status === 'unpaid' ? `<form method="post" action="/__settle/${s.id}"><button name="ok" value="1">Bank clears</button><button name="ok" value="0">Bank fails</button></form>` : ''}</td></tr>`).join('')
  const invoices = Object.values(S.invoices).reverse().map(i => `<tr><td><a href="/invoice/${i.id}">${esc(i.number ?? i.id)}</a><br><span class="muted">order ${esc(i.metadata.order_number ?? '')} ${esc(i.metadata.kind ?? '')}</span></td><td>${i.status}${i.paid_out_of_band ? ' (offline)' : ''}</td><td class="r">${money(i.total, i.currency)}</td></tr>`).join('')
  const hooks = S.webhooks.slice().reverse().map(w => `<tr><td>${esc(w.type)}<br><span class="muted">${esc(w.at)}</span></td><td>${w.status}</td><td><code>${esc(w.response)}</code></td><td><form method="post" action="/__resend/${w.id}"><button>Resend</button></form></td></tr>`).join('')
  const mail = S.mail.slice().reverse().map((m, i) => `<tr><td>${esc(m.subject)}<br><span class="muted">to ${esc(m.to.join(', '))} · ${esc(m.at)}</span></td><td><a href="/__mail/${S.mail.length - 1 - i}">view</a></td></tr>`).join('')
  const stripeMail = S.stripeEmails.slice().reverse().map(m => `<tr><td>${esc(m.what)}</td><td>${esc(m.to)}</td><td><a href="${esc(m.url)}">open</a></td></tr>`).join('')
  return page('Stand-in dashboard', `<h1>Stripe stand-in + mail catcher</h1><p class="muted">Webhooks go to ${esc(WEBHOOK_URL)}. <form method="post" action="/__reset" style="display:inline"><button>Clear all</button></form></p>
    <div class="card"><h2>Checkout sessions</h2><table>${sessions || '<tr><td class="muted">None yet</td></tr>'}</table></div>
    <div class="card"><h2>Invoices</h2><table>${invoices || '<tr><td class="muted">None yet</td></tr>'}</table></div>
    <div class="card"><h2>Emails Stripe would send (invoices)</h2><table>${stripeMail || '<tr><td class="muted">None yet</td></tr>'}</table></div>
    <div class="card"><h2>Webhooks sent to the site</h2><table>${hooks || '<tr><td class="muted">None yet</td></tr>'}</table></div>
    <div class="card"><h2>Emails sent by the site (SMTP)</h2><table>${mail || '<tr><td class="muted">None yet</td></tr>'}</table></div>`)
}

const readBody = req => new Promise(resolve => { let b = ''; req.on('data', c => { b += c }); req.on('end', () => resolve(b)) })

http.createServer(async (req, res) => {
  const url = new URL(req.url, BASE)
  const path = url.pathname
  try {
    if (path.startsWith('/v1/')) {
      const raw = req.method === 'GET' ? url.search.slice(1) : await readBody(req)
      const params = parseForm(raw)
      const key = req.headers['idempotency-key']
      if (req.method === 'POST' && key && S.idem[key]) return json(res, 200, S.idem[key])
      try {
        const result = await api(req.method, path, params)
        if (req.method === 'POST' && key) S.idem[key] = result
        return json(res, 200, result)
      } catch (error) {
        return fail(res, error.status ?? 400, error.message)
      }
    }
    let m
    if ((m = path.match(/^\/pay\/([^/]+)$/))) {
      const s = S.sessions[m[1]]
      if (!s) return html(res, page('Not found', '<p>No such payment page.</p>'), 404)
      if (req.method === 'GET') return html(res, payPage(s))
      const action = new URLSearchParams(await readBody(req)).get('action')
      if (action === 'cancel') return redirect(res, s.cancel_url)
      if (action === 'declined') return html(res, payPage(s, 'Your card was declined. Try another payment method.'))
      if (s.status !== 'open') return html(res, payPage(s, `This page is ${s.status}.`))
      await completeSession(s, action === 'card' ? 'card' : s.payment_method_types.includes('acss_debit') ? 'acss_debit' : 'us_bank_account')
      return redirect(res, s.success_url)
    }
    if ((m = path.match(/^\/invoice\/([^/]+)$/))) {
      const inv = S.invoices[m[1]]
      if (!inv) return html(res, page('Not found', '<p>No such invoice.</p>'), 404)
      if (req.method === 'POST') {
        const action = new URLSearchParams(await readBody(req)).get('action')
        if (inv.status === 'open') await payInvoice(inv, { fail: action === 'fail' })
      }
      return html(res, invoicePage(inv))
    }
    if (path === '/' ) return html(res, dashboard())
    if (path === '/__state') return json(res, 200, { sessions: Object.values(S.sessions).map(publicSession), invoices: Object.values(S.invoices), customers: Object.values(S.customers), stripeEmails: S.stripeEmails })
    if (path === '/__webhooks') return json(res, 200, S.webhooks.map(({ payload: _p, ...w }) => w))
    if (path === '/__mail') return json(res, 200, S.mail.map(({ raw: _r, ...mm }) => mm))
    if ((m = path.match(/^\/__mail\/(\d+)$/))) {
      const mm = S.mail[Number(m[1])]
      return html(res, page(mm?.subject ?? 'Email', mm ? `<div class="card"><h2>${esc(mm.subject)}</h2><p class="muted">From ${esc(mm.from)} to ${esc(mm.to.join(', '))}</p>${mm.html || `<pre>${esc(mm.text)}</pre>`}</div>` : 'Not found'))
    }
    if (req.method === 'POST' && path === '/__reset') { reset(); return req.headers.accept?.includes('json') ? json(res, 200, { ok: true }) : redirect(res, '/') }
    if (req.method === 'POST' && (m = path.match(/^\/__expire\/(.+)$/))) { await expireSession(S.sessions[m[1]]); return redirect(res, '/') }
    if (req.method === 'POST' && (m = path.match(/^\/__settle\/(.+)$/))) { await settleBank(S.sessions[m[1]], new URLSearchParams(await readBody(req)).get('ok') === '1'); return redirect(res, '/') }
    if (req.method === 'POST' && (m = path.match(/^\/__resend\/(.+)$/))) { await resendEvent(m[1]); return redirect(res, '/') }
    return html(res, page('Not found', '<p>Not found.</p>'), 404)
  } catch (error) {
    return html(res, page('Error', `<p style="color:#c0123c">${esc(error.message)}</p>`), 400)
  }
}).listen(PORT, () => console.log(`Stripe stand-in: ${BASE}  (webhooks → ${WEBHOOK_URL})`))

// Payment pages expire on time, like Stripe
setInterval(() => {
  for (const s of Object.values(S.sessions)) if (s.status === 'open' && s.expires_at < now()) expireSession(s).catch(() => {})
}, 15_000)

// ── Mail catcher (minimal SMTP) ──────────────────────────────────────────
function decodeMime(raw) {
  const [head, ...rest] = raw.split(/\r?\n\r?\n/)
  const body = rest.join('\n\n')
  const header = name => (head.replace(/\r?\n[ \t]+/g, ' ').match(new RegExp(`^${name}:\\s*(.*)$`, 'im')) ?? [])[1] ?? ''
  const decodeWords = v => v.replace(/=\?utf-8\?([bq])\?([^?]*)\?=/gi, (_, enc, txt) => enc.toLowerCase() === 'b' ? Buffer.from(txt, 'base64').toString('utf8') : Buffer.from(txt.replace(/_/g, ' ').replace(/=([0-9A-F]{2})/gi, (_m, h) => String.fromCharCode(parseInt(h, 16))), 'latin1').toString('utf8'))
  const type = header('Content-Type')
  const boundary = (type.match(/boundary="?([^";]+)"?/) ?? [])[1]
  const decodePart = (h, b) => {
    const enc = ((h.match(/Content-Transfer-Encoding:\s*(\S+)/i) ?? [])[1] ?? '').toLowerCase()
    if (enc === 'base64') return Buffer.from(b.replace(/\s+/g, ''), 'base64').toString('utf8')
    if (enc === 'quoted-printable') return Buffer.from(b.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (_m, x) => String.fromCharCode(parseInt(x, 16))), 'latin1').toString('utf8')
    return b
  }
  let text = '', htmlBody = ''
  if (boundary) {
    const walk = (chunk, bnd) => {
      for (const part of chunk.split(`--${bnd}`).slice(1)) {
        const [ph, ...pb] = part.split(/\r?\n\r?\n/)
        const pbody = pb.join('\n\n')
        const inner = (ph.match(/boundary="?([^";\r\n]+)"?/) ?? [])[1]
        if (inner) walk(pbody, inner)
        else if (/text\/plain/i.test(ph)) text += decodePart(ph, pbody)
        else if (/text\/html/i.test(ph)) htmlBody += decodePart(ph, pbody)
      }
    }
    walk(body, boundary)
  } else if (/text\/html/i.test(type)) htmlBody = decodePart(head, body)
  else text = decodePart(head, body)
  return { subject: decodeWords(header('Subject')), text, html: htmlBody }
}

net.createServer(socket => {
  let state = 'cmd', data = '', mail = { from: '', to: [] }, buf = ''
  const say = line => socket.write(`${line}\r\n`)
  say('220 mock-smtp ready')
  socket.on('data', chunk => {
    buf += chunk.toString('utf8')
    while (true) {
      if (state === 'data') {
        const end = buf.indexOf('\r\n.\r\n')
        if (end === -1) return
        data += buf.slice(0, end); buf = buf.slice(end + 5)
        const raw = data.replace(/^\.\./gm, '.')
        S.mail.push({ at: new Date().toISOString(), from: mail.from, to: mail.to, raw, ...decodeMime(raw) })
        data = ''; mail = { from: '', to: [] }; state = 'cmd'
        say('250 OK queued')
        continue
      }
      const nl = buf.indexOf('\r\n')
      if (nl === -1) return
      const line = buf.slice(0, nl); buf = buf.slice(nl + 2)
      if (state === 'auth-user') { state = 'auth-pass'; say('334 UGFzc3dvcmQ6'); continue }
      if (state === 'auth-pass') { state = 'cmd'; say('235 Authentication successful'); continue }
      const cmd = line.slice(0, 4).toUpperCase()
      if (cmd === 'EHLO') { say('250-mock-smtp'); say('250-AUTH PLAIN LOGIN'); say('250-8BITMIME'); say('250 SMTPUTF8') }
      else if (cmd === 'HELO') say('250 mock-smtp')
      else if (cmd === 'AUTH') { if (/LOGIN/i.test(line)) { state = 'auth-user'; say('334 VXNlcm5hbWU6') } else say('235 Authentication successful') }
      else if (cmd === 'MAIL') { mail.from = (line.match(/<([^>]*)>/) ?? [])[1] ?? ''; say('250 OK') }
      else if (cmd === 'RCPT') { mail.to.push((line.match(/<([^>]*)>/) ?? [])[1] ?? ''); say('250 OK') }
      else if (cmd === 'DATA') { state = 'data'; say('354 End data with <CR><LF>.<CR><LF>') }
      else if (cmd === 'RSET') { mail = { from: '', to: [] }; say('250 OK') }
      else if (cmd === 'QUIT') { say('221 Bye'); socket.end() }
      else say('250 OK')
    }
  })
  socket.on('error', () => {})
}).listen(SMTP_PORT, '127.0.0.1', () => console.log(`Mail catcher: smtp://127.0.0.1:${SMTP_PORT}  (view on ${BASE}/)`))
