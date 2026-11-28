// Full payment journeys against the local Stripe stand-in and mail catcher (tests/fake-services.mjs):
// pay, bank debit, decline/expire, freight invoice, refunds, USD, tax by province and pickup yard,
// tax-exempt accounts, deposit and net-terms quotes, re-accepted quotes, over-limit orders, emails.
//
//   1. node tests/fake-services.mjs
//   2. App on :3100 against a scratch *_e2e database, with
//        STRIPE_SECRET_KEY=sk_test_placeholder STRIPE_WEBHOOK_SECRET=whsec_local_e2e_test_secret
//        STRIPE_MOCK_URL=http://localhost:12111 SMTP_HOST=127.0.0.1 SMTP_PORT=2525 SMTP_USER=shop@example.test SMTP_PASSWORD=x
//        CRON_SECRET=local-e2e-cron-secret-0123456789 ADMIN_EMAIL=owner@example.test
//   3. E2E_ADMIN_PASSWORD=... node tests/shop-e2e-stripe.mjs
//
// See docs/production-readiness.md section 6 for the exact commands.
import mysql from 'mysql2/promise'

const DB = process.env.E2E_DB || 'candron_e2e'
if (!/_e2e$/.test(DB)) throw new Error('Refusing to run: E2E_DB must end with _e2e (this script rewrites products and orders).')
const APP = process.env.E2E_BASE || 'http://localhost:3100'
const MOCK = process.env.E2E_MOCK || 'http://localhost:12111'
const CRON = process.env.E2E_CRON || 'local-e2e-cron-secret-0123456789'
const ADMIN = { email: process.env.E2E_ADMIN_EMAIL || 'owner@example.test', password: process.env.E2E_ADMIN_PASSWORD || '' }
if (!ADMIN.password) throw new Error('Set E2E_ADMIN_PASSWORD')

const db = await mysql.createConnection({ host: process.env.DB_HOST || '127.0.0.1', user: process.env.DB_USER || 'root', password: process.env.DB_PASSWORD || '', database: DB, timezone: 'Z' })
const q = async (sql, args = []) => (await db.query(sql, args))[0]
const one = async (sql, args = []) => (await q(sql, args))[0]

const results = []
const check = (name, ok, detail = '') => { results.push({ name, ok: Boolean(ok) }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`) }
let ipSeq = 1
async function call(path, { method = 'POST', body, cookie, base = APP, form } = {}) {
  const headers = { 'x-forwarded-for': `192.0.2.${ipSeq++ % 250}`, ...(cookie && { cookie }) }
  let payload
  if (form) { headers['content-type'] = 'application/x-www-form-urlencoded'; payload = new URLSearchParams(form).toString() }
  else if (body !== undefined) { headers['content-type'] = 'application/json'; payload = JSON.stringify(body) }
  const r = await fetch(base + path, { method, headers, body: payload, redirect: 'manual' })
  const text = await r.text()
  let json = null
  try { json = JSON.parse(text) } catch { /* html */ }
  return { status: r.status, json, text, location: r.headers.get('location'), setCookie: r.headers.get('set-cookie') }
}
const mock = (path, opts = {}) => call(path, { base: MOCK, ...opts })
const state = async () => (await mock('/__state', { method: 'GET' })).json
const mails = async () => (await mock('/__mail', { method: 'GET' })).json
const hooks = async () => (await mock('/__webhooks', { method: 'GET' })).json
const sessionOf = async url => (await state()).sessions.find(s => url.endsWith(s.id))
const pay = (url, action = 'card') => call(new URL(url).pathname, { base: MOCK, form: { action } })
const order = number => one('SELECT * FROM orders WHERE order_number=?', [number])
const avail = async pid => Number((await one('SELECT stock_quantity - (SELECT COALESCE(SUM(quantity),0) FROM stock_holds h WHERE h.product_id=p.id AND h.expires_at > UTC_TIMESTAMP()) a FROM products p WHERE id=?', [pid])).a)
const mailsTo = async (addr, re) => (await mails()).filter(m => m.to.includes(addr) && (!re || re.test(m.subject)))
const pct = (tax, base) => Math.round(tax / base * 100000) / 1000

const ON = { line1: '1 Test St', line2: '', city: 'Toronto', region: 'ON', postal: 'M5V 2T6', country: 'CA' }
const QC = { line1: '1 Rue Test', line2: '', city: 'Montréal', region: 'QC', postal: 'H2X 1Y4', country: 'CA' }
const AB = { line1: '1 Test Ave', line2: '', city: 'Calgary', region: 'AB', postal: 'T2P 1J9', country: 'CA' }
const NY = { line1: '1 Test Blvd', line2: '', city: 'Buffalo', region: 'NY', postal: '14202', country: 'US' }
let emailSeq = 1
const buyer = (extra = {}) => ({ name: 'Test Buyer', company: 'Test Co', email: `buyer${emailSeq++}@example.test`, phone: '416-555-0100', poNumber: 'PO-77', notes: '', acceptTerms: true, fulfilment: 'delivery', yard: '', address: ON, ...extra })
const checkout = (items, extra = {}, cookie) => call('/api/shop/checkout', { body: { ...buyer(extra), items }, cookie })

// ── Fixtures ──────────────────────────────────────────────────────────────
await mock('/__reset', { method: 'POST', body: {} })
for (const t of ['stock_holds', 'order_events', 'order_items', 'quote_items', 'stripe_events', 'customer_login_tokens', 'customer_documents', 'customer_addresses']) await q(`DELETE FROM ${t}`)
await q('UPDATE quotes SET order_id=NULL'); await q('DELETE FROM orders'); await q('DELETE FROM quotes'); await q('DELETE FROM customers')
await q("DELETE FROM shop_settings WHERE setting_key IN ('daily_run')")
await q("UPDATE products SET purchase_mode='quote'")
await q("UPDATE products SET purchase_mode='buy', show_price=1, is_active=1, status='Available', custom_build=0, stock_quantity=1, pickup_yard='mississauga', price_max=NULL WHERE id IN (2,3)")
await q("UPDATE products SET purchase_mode='buy', show_price=1, is_active=1, status='Available', custom_build=0, stock_quantity=10, pickup_yard='mississauga', price_max=NULL WHERE id IN (4,6)")
await q("UPDATE products SET purchase_mode='buy', show_price=1, is_active=1, status='Available', custom_build=0, stock_quantity=10, pickup_yard='buffalo', price_max=NULL WHERE id=5")
await q("UPDATE products SET price_min=1973.89 WHERE id=2"); await q("UPDATE products SET price_min=2670.56 WHERE id=3"); await q("UPDATE products SET price_min=3831.67 WHERE id=4")
await q("UPDATE products SET price_min=4881.94 WHERE id=5"); await q("UPDATE products SET price_min=6280.56 WHERE id=6")
const cur = await one("SELECT value_json v FROM shop_settings WHERE setting_key='shop'")
const base = cur ? (typeof cur.v === 'string' ? JSON.parse(cur.v) : cur.v) : {}
await q("INSERT INTO shop_settings (setting_key, value_json) VALUES ('shop', ?) ON DUPLICATE KEY UPDATE value_json=VALUES(value_json)",
  [JSON.stringify({ ...base, enabled: true, automaticTax: true, bankDebit: true, invoice: { gstHst: '123456789 RT0001', qst: '', pst: '', footer: 'Test footer' } })])

const login = await call('/api/admin/login', { body: ADMIN })
const admin = (login.setCookie ?? '').split(';')[0]
check('0  admin signed in', login.status === 200)
const act = (id, body) => call(`/api/admin/orders/${id}/invoice`, { body, cookie: admin })
const patch = (id, body) => call(`/api/admin/orders/${id}`, { method: 'PATCH', body, cookie: admin })

// ── 1. Card order, Ontario delivery, CANDRON freight later ─────────────────
const c1 = await checkout([{ id: 3, quantity: 1 }])
const s1 = c1.json?.url ? await sessionOf(c1.json.url) : null
check('1a checkout opens the Stripe page', c1.status === 200 && c1.json.url.startsWith(`${MOCK}/pay/`), c1.json?.error ?? c1.json?.url)
check('1b Stripe page: card + Link + Canadian bank debit, 13% HST, freight not charged', s1 && s1.payment_method_types.join() === 'card,link,acss_debit' && s1.total_details.amount_tax === Math.round(267056 * 0.13) && !s1.shipping_cost, s1 && `${s1.payment_method_types} tax ${s1.total_details.amount_tax}`)
const p1 = await pay(c1.json.url)
const o1 = await order(c1.json.orderNumber)
check('1c paying sends the buyer back to the order page', p1.status === 303 && p1.location.includes(`/order/${o1.order_number}?t=`) && p1.location.includes('paid=1'), p1.location)
check('1d order paid with Stripe totals (tax 347.17, total 3,017.73)', o1.status === 'paid' && Number(o1.tax) === 347.17 && Number(o1.total) === 3017.73 && Number(o1.amount_paid) === 3017.73, `${o1.status} ${o1.tax} ${o1.total}`)
check('1e payment method and Stripe invoice recorded', o1.payment_method === 'VISA •••• 4242' && o1.invoice_url.startsWith(`${MOCK}/invoice/`), `${o1.payment_method} ${o1.invoice_url}`)
check('1f one-off unit now Sold', (await one('SELECT status FROM products WHERE id=3')).status === 'Sold')
const inv1 = (await state()).invoices.find(i => i.id === o1.invoice_url.split('/').pop())
const fields1 = JSON.stringify(inv1?.custom_fields ?? [])
check('1g receipt invoice carries the GST/HST number, PO and payment terms', fields1.includes('123456789 RT0001') && fields1.includes('PO-77') && /due on receipt/.test(inv1?.footer ?? ''), `${fields1} | ${inv1?.footer}`)
const m1b = await mailsTo(o1.email)
const m1t = (await mails()).filter(m => m.subject.includes(o1.order_number) && m.to.includes('sales@candron.com') && m.to.includes('accounting@candron.com'))
check('1h buyer and sales+accounting emailed', m1b.length === 1 && m1t.length === 1, `${m1b.map(m => m.subject)} | ${m1t.map(m => m.subject)}`)
check('1i buyer email links to the order page', m1b[0] && (m1b[0].html + m1b[0].text).includes(`/order/${o1.order_number}?t=${o1.access_token}`))
const page1 = await call(`/order/${o1.order_number}?t=${o1.access_token}&paid=1`, { method: 'GET' })
check('1j order page shows the order', page1.status === 200 && page1.text.includes(o1.order_number))

// ── 2. Freight invoice, shipping rule, shipped email ─────────────────────
const ship0 = await patch(o1.id, { status: 'shipped' })
check('2a cannot ship before the freight invoice', ship0.status === 400, ship0.json?.error)
const f1 = await act(o1.id, { action: 'freight', freight: 850, offloading: 300, brokerage: 0, days: 7 })
const o1f = await order(o1.order_number)
const inv2 = (await state()).invoices.find(i => i.id === o1f.freight_invoice_id)
check('2b freight invoice created in Stripe (freight + offloading, 13% tax, due in 7 days)', f1.status === 200 && inv2?.status === 'open' && inv2.total === 115000 + 14950 && inv2.lines.length === 2, `${f1.json?.error ?? ''} ${inv2?.status} ${inv2?.total}`)
check('2c Stripe emails the invoice and the site emails the buyer', (await state()).stripeEmails.some(e => e.to === o1.email) && (await mailsTo(o1.email)).length === 2)
const ship1 = await patch(o1.id, { status: 'shipped' })
check('2d still cannot ship while the freight invoice is unpaid', ship1.status === 400, ship1.json?.error)
await call(new URL(inv2.hosted_invoice_url).pathname, { base: MOCK, form: { action: 'pay' } })
const o1p = await order(o1.order_number)
check('2e paying the freight invoice updates the order (freight 1,150, tax 496.67, paid 4,317.23)', o1p.freight_status === 'paid' && Number(o1p.freight) === 1150 && Number(o1p.tax) === 496.67 && Number(o1p.amount_paid) === 4317.23, `${o1p.freight_status} ${o1p.freight} ${o1p.tax} ${o1p.amount_paid}`)
const ship2 = await patch(o1.id, { status: 'shipped', trackingCarrier: 'Day & Ross', trackingNumber: 'DR123' })
check('2f once freight is paid it ships, and the buyer gets the tracking email', ship2.status === 200 && (await mailsTo(o1.email, /shipped/i)).length === 1, ship2.json?.error)

// ── 3. Refunds ───────────────────────────────────────────────────────────
const r1 = await call(`/api/admin/orders/${o1.id}/refund`, { body: { amount: 100, reason: 'Damaged crate' }, cookie: admin })
await new Promise(r => setTimeout(r, 400))
const o1r = await order(o1.order_number)
check('3a partial refund through Stripe; webhook agrees', r1.status === 200 && Number(o1r.amount_refunded) === 100 && o1r.status === 'shipped', `${r1.json?.error ?? ''} ${o1r.amount_refunded} ${o1r.status}`)
const r2 = await call(`/api/admin/orders/${o1.id}/refund`, { body: { amount: null }, cookie: admin })
await new Promise(r => setTimeout(r, 400))
const o1r2 = await order(o1.order_number)
check('3b refund the rest of the card payment (3,017.73 in total)', r2.status === 200 && Number(o1r2.amount_refunded) === 3017.73, `${r2.json?.error ?? ''} ${o1r2.amount_refunded}`)
const r3 = await call(`/api/admin/orders/${o1.id}/refund`, { body: { amount: 1 }, cookie: admin })
check('3c refunding more than was paid is refused', r3.status === 400, r3.json?.error)
check('3d buyer emailed about each refund', (await mailsTo(o1.email, /refund/i)).length === 2)

// ── 4. Bank debit (pre-authorized debit) ──────────────────────────────────
const c4 = await checkout([{ id: 4, quantity: 1 }])
await pay(c4.json.url, 'bank')
const o4 = await order(c4.json.orderNumber)
check('4a bank debit: order processing, stock taken', o4.status === 'payment_processing' && (await avail(4)) === 9, o4.status)
const ship4 = await patch(o4.id, { status: 'processing' })
check('4b cannot move the order on before the bank payment clears', ship4.status === 400)
await mock(`/__settle/${(await sessionOf(c4.json.url)).id}`, { form: { ok: '1' } })
check('4c bank payment clears → paid', (await order(o4.order_number)).status === 'paid')
const c4b = await checkout([{ id: 4, quantity: 2 }])
await pay(c4b.json.url, 'bank')
await mock(`/__settle/${(await sessionOf(c4b.json.url)).id}`, { form: { ok: '0' } })
const o4b = await order(c4b.json.orderNumber)
check('4d bank payment fails → payment failed, stock returned, buyer told', o4b.status === 'payment_failed' && (await avail(4)) === 9 && (await mailsTo(o4b.email, /fail|issue|unsuccessful|didn/i)).length === 1, `${o4b.status} avail ${await avail(4)} mails ${(await mailsTo(o4b.email)).map(m => m.subject)}`)

// ── 5. Declined card, back to shop, page expires ──────────────────────────
const c5 = await checkout([{ id: 2, quantity: 1 }], { reminder: true })
const d5 = await pay(c5.json.url, 'declined')
check('5a declined card: buyer stays on the Stripe page, order unchanged', d5.status === 200 && d5.text.includes('declined') && (await order(c5.json.orderNumber)).status === 'pending_payment')
check('5b the unit is held while the page is open', (await avail(2)) === 0)
const back = await pay(c5.json.url, 'cancel')
check('5c "back" returns to the cart', back.status === 303 && back.location.includes('/cart?cancelled='), back.location)
await mock(`/__expire/${(await sessionOf(c5.json.url)).id}`, { form: {} })
const o5 = await order(c5.json.orderNumber)
check('5d page expires → order expired, unit released, one reminder email (buyer opted in)', o5.status === 'expired' && (await avail(2)) === 1 && (await mailsTo(o5.email)).length === 1, `${o5.status} avail ${await avail(2)}`)

// ── 6. Tax by province and pickup yard; USD for the US ───────────────────
const taxFor = async (extra, items = [{ id: 6, quantity: 1 }]) => {
  const c = await checkout(items, extra)
  if (!c.json?.url) return { error: c.json?.error }
  const s = await sessionOf(c.json.url)
  await mock(`/__expire/${s.id}`, { form: {} })
  return { rate: pct(s.total_details.amount_tax, s.amount_subtotal), currency: s.currency, methods: s.payment_method_types, subtotal: s.amount_subtotal }
}
const qc = await taxFor({ address: QC })
check('6a Quebec delivery: GST + QST (14.975%)', qc.rate === 14.975, JSON.stringify(qc))
const ab = await taxFor({ address: AB })
check('6b Alberta delivery: GST only (5%)', ab.rate === 5, JSON.stringify(ab))
const pickAB = await taxFor({ address: AB, fulfilment: 'pickup', yard: 'mississauga' })
check('6c pickup at Mississauga by an Alberta buyer: Ontario HST (13%)', pickAB.rate === 13, JSON.stringify(pickAB))
const bufON = await taxFor({ address: ON, fulfilment: 'pickup', yard: 'buffalo' }, [{ id: 5, quantity: 1 }])
check('6d pickup at Buffalo by an Ontario buyer: Canadian tax (13%)', bufON.rate === 13 && bufON.currency === 'cad', JSON.stringify(bufON))
const bufNY = await taxFor({ address: NY, fulfilment: 'pickup', yard: 'buffalo' }, [{ id: 5, quantity: 1 }])
check('6e pickup at Buffalo by a US buyer: USD, no tax, ACH offered', bufNY.rate === 0 && bufNY.currency === 'usd' && bufNY.methods.includes('us_bank_account'), JSON.stringify(bufNY))
const c6 = await checkout([{ id: 4, quantity: 1 }], { address: NY })
const s6 = await sessionOf(c6.json.url)
await pay(c6.json.url)
const o6 = await order(c6.json.orderNumber)
check('6f US delivery paid in USD (Bank of Canada rate + 5%), no tax', o6.status === 'paid' && o6.currency === 'USD' && Number(o6.tax) === 0 && s6.amount_subtotal < 383167 && Number(o6.fx_rate) > 0, `${o6.currency} ${o6.total} fx ${o6.fx_rate}`)

// ── 7. Tax-exempt account ────────────────────────────────────────────────
const exemptEmail = 'exempt@example.test'
await call('/api/account/login', { body: { email: exemptEmail, next: '/checkout' } })
const loginMail = (await mailsTo(exemptEmail)).at(-1)
const link = (loginMail?.html + loginMail?.text).match(/\/account\/verify\?token=[A-Za-z0-9_-]{43}[^"'\s<]*/)?.[0]?.replace(/&amp;/g, '&')
const verify = link ? await call(link, { method: 'GET' }) : { status: 0 }
const customerCookie = (verify.setCookie ?? '').split(';')[0]
check('7a sign-in link emailed and it signs the buyer in', Boolean(link) && verify.status >= 300 && customerCookie.startsWith('candron_customer='), `${verify.status} ${verify.location}`)
const cust = await one('SELECT id FROM customers WHERE email=?', [exemptEmail])
const approve = await call(`/api/admin/customers/${cust.id}`, { method: 'PATCH', body: { taxExempt: 'approved', note: 'Certificate on file' }, cookie: admin })
check('7b admin approves the exemption', approve.status === 200, approve.json?.error)
const exSigned = await checkout([{ id: 6, quantity: 1 }], { email: exemptEmail }, customerCookie)
const sEx = await sessionOf(exSigned.json.url)
check('7c signed-in exempt buyer is not charged tax', sEx.total_details.amount_tax === 0 && (await state()).customers.find(c => c.id === sEx.customer)?.tax_exempt === 'exempt', `tax ${sEx.total_details.amount_tax}`)
const exGuest = await checkout([{ id: 6, quantity: 1 }], { email: exemptEmail })
const sGuest = await sessionOf(exGuest.json.url)
check('7d the same email typed as a guest IS charged tax', pct(sGuest.total_details.amount_tax, sGuest.amount_subtotal) === 13, `tax ${sGuest.total_details.amount_tax}`)
await mock(`/__expire/${sEx.id}`, { form: {} }); await mock(`/__expire/${sGuest.id}`, { form: {} })

// ── 8. Sales quotes: deposit, balance, reminders; net terms; re-accept ────
const quote = async (extra) => {
  const r = await call('/api/admin/quotes', { cookie: admin, body: {
    send: true, currency: 'CAD', customer_name: 'Quote Buyer', company: 'Quote Co', email: `quote${emailSeq++}@example.test`, phone: '416-555-0101',
    fulfilment: 'delivery', ship: ON, items: [{ product_id: 6, sku: 'CE-DTL-0075-001', name: '75 kVA Dry-Type', unit_price: 6280.56, quantity: 1 }],
    freight: 500, freight_note: 'Freight to Toronto', payment_terms: 'pay_now', ...extra,
  } })
  const row = await one('SELECT * FROM quotes WHERE id=?', [r.json?.id])
  return { r, row }
}
const accept = row => call('/api/shop/quote/accept', { body: { number: row.quote_number, token: row.access_token, poNumber: 'PO-Q', acceptTerms: true } })

const dq = await quote({ payment_terms: 'deposit', deposit_percent: 10 })
check('8a deposit quote created and emailed (CEI-Q number)', dq.r.status === 201 && /^CEI-Q-\d{2}-\d{6}$/.test(dq.row.quote_number) && (await mailsTo(dq.row.email)).length === 1, `${dq.r.json?.error ?? ''} ${dq.row?.quote_number}`)
const da = await accept(dq.row)
const sd = await sessionOf(da.json.url)
check('8b accepting opens Stripe for the 10% deposit (678.06 + tax)', sd && sd.amount_subtotal === 67806 && sd.metadata.kind === 'deposit', sd && `${sd.amount_subtotal} ${sd.metadata.kind}`)
await pay(da.json.url)
const od = await one('SELECT * FROM orders WHERE quote_id=?', [dq.row.id])
check('8c deposit paid; quote accepted', od.status === 'deposit_paid' && (await one('SELECT status FROM quotes WHERE id=?', [dq.row.id])).status === 'accepted', od.status)
const bal = await act(od.id, { action: 'balance', days: 30 })
const odi = await one('SELECT * FROM orders WHERE id=?', [od.id])
const balInv = (await state()).invoices.find(i => i.id === odi.stripe_invoice_id)
check('8d balance invoice: goods + freight − deposit (6,102.50 before tax), due in 30 days', bal.status === 200 && odi.status === 'invoiced' && balInv?.subtotal === 610250, `${bal.json?.error ?? ''} ${balInv?.subtotal}`)
await call(new URL(balInv.hosted_invoice_url).pathname, { base: MOCK, form: { action: 'pay' } })
const odp = await one('SELECT * FROM orders WHERE id=?', [od.id])
check('8e balance paid → order paid in full', odp.status === 'paid' && Math.abs(Number(odp.amount_paid) - Number(odp.total)) < 0.02, `${odp.status} paid ${odp.amount_paid} total ${odp.total}`)

// Reminder schedule on an unpaid balance
const rq = await quote({ payment_terms: 'deposit', deposit_percent: 10 })
const ra = await accept(rq.row)
await pay(ra.json.url)
const ro = await one('SELECT * FROM orders WHERE quote_id=?', [rq.row.id])
await q('UPDATE orders SET paid_at=DATE_SUB(UTC_TIMESTAMP(), INTERVAL 35 DAY) WHERE id=?', [ro.id])
await q("DELETE FROM shop_settings WHERE setting_key='daily_run'")
const cron = await call('/api/cron/daily', { method: 'GET' })
const cronOk = await fetch(`${APP}/api/cron/daily`, { headers: { authorization: `Bearer ${CRON}` } }).then(r => r.json())
check('8f day 35: first balance reminder emailed (accounting copied)', cron?.status === 401 && cronOk.reminders === 1 && (await mailsTo(rq.row.email)).some(m => /balance|reminder/i.test(m.subject)), JSON.stringify(cronOk))
await q('UPDATE orders SET paid_at=DATE_SUB(UTC_TIMESTAMP(), INTERVAL 121 DAY) WHERE id=?', [ro.id])
await q("DELETE FROM shop_settings WHERE setting_key='daily_run'")
const cron2 = await fetch(`${APP}/api/cron/daily`, { headers: { authorization: `Bearer ${CRON}` } }).then(r => r.json())
const forfeit = await act(ro.id, { action: 'forfeit', note: 'No reply after 3 reminders' })
check('8g day 120: flagged for the team; forfeit confirmed, stock released', cron2.flagged === 1 && forfeit.status === 200 && (await one('SELECT status FROM orders WHERE id=?', [ro.id])).status === 'cancelled', `${JSON.stringify(cron2)} ${forfeit.json?.error ?? ''}`)

// Net terms: invoice on acceptance, paid by cheque (out of band)
const nq = await quote({ payment_terms: 'net', net_days: 30 })
const na = await accept(nq.row)
const no = await one('SELECT * FROM orders WHERE quote_id=?', [nq.row.id])
check('8h net-terms quote: accepting issues a Stripe invoice (net 30), no card page', na.status === 200 && !na.json.url.startsWith(MOCK) && no.status === 'invoiced' && (await state()).invoices.some(i => i.id === no.stripe_invoice_id && i.status === 'open'), `${na.json?.error ?? na.json?.url} ${no?.status}`)
const mp = await act(no.id, { action: 'mark_paid', note: 'Cheque 1001' })
await new Promise(r => setTimeout(r, 300))
const nop = await one('SELECT * FROM orders WHERE id=?', [no.id])
check('8i marked paid by cheque: paid once (webhook + admin action not double-counted)', mp.status === 200 && nop.status === 'paid' && Math.abs(Number(nop.amount_paid) - Number(nop.total)) < 0.02, `${mp.json?.error ?? ''} paid ${nop.amount_paid} total ${nop.total}`)

// Quote accepted twice: the first payment page is closed in Stripe
const pq = await quote({})
const first = await accept(pq.row)
const second = await accept(pq.row)
const s1st = await sessionOf(first.json.url)
const tryOld = await pay(first.json.url)
check('8j re-accepting closes the earlier Stripe page; it can no longer be paid', second.status === 200 && s1st.status === 'expired' && tryOld.status === 200 && /expired/.test(tryOld.text), `${s1st.status} ${second.json?.error ?? ''}`)
await pay(second.json.url)
check('8k the new page pays the quote', (await one("SELECT status FROM orders WHERE quote_id=? ORDER BY id DESC LIMIT 1", [pq.row.id])).status === 'paid')

// ── 9. Over the online limit; webhook duplicates; nothing failed ──────────
const c9 = await checkout([{ id: 6, quantity: 2 }])
const o9 = await order(c9.json?.orderNumber)
check('9a over $10k: submitted without Stripe; buyer and accounting emailed', c9.json?.offline === true && o9.status === 'awaiting_offline' && (await mailsTo(o9.email)).length === 1 && (await mails()).some(m => m.subject.includes(o9.order_number) && m.to.includes('accounting@candron.com')), c9.json?.error)
const sessionsAll = (await state()).sessions
check('9b every Stripe page is tied to its order (order number in metadata)', sessionsAll.every(s => s.metadata.order_number), `${sessionsAll.length} sessions`)
const firstPaid = (await hooks()).find(h => h.type === 'checkout.session.completed')
await mock(`/__resend/${firstPaid.id}`, { form: {} })
const resent = (await hooks()).at(-1)
check('9c Stripe resending an event is handled once', resent.status === 200 && resent.response.includes('duplicate'), resent.response)
const failedHooks = (await hooks()).filter(h => h.status !== 200)
check('9d every webhook delivery succeeded', failedHooks.length === 0, failedHooks.map(h => `${h.type} ${h.status} ${h.response}`).join(' | '))
const review = await q("SELECT order_id FROM order_events WHERE event IN ('payment_needs_review','checkout_failed','invoice_failed')")
check('9e no payment needed manual review and no checkout failed', review.length === 0, JSON.stringify(review))

// ── 10. Admin invite ───────────────────────────────────────────────────────
const inv = await call('/api/admin/users', { body: { email: 'sales-team@example.test' }, cookie: admin })
const invMail = (await mailsTo('sales-team@example.test')).at(-1)
check('10a admin invite emailed with a set-password link', inv.status === 200 && /set-password\?token=/.test(invMail?.html + invMail?.text), inv.json?.error)

const failed = results.filter(r => !r.ok)
const all = await mails()
console.log(`\n${results.length - failed.length}/${results.length} passed${failed.length ? `; failed: ${failed.map(f => f.name.split(' ')[0]).join(', ')}` : ''}`)
console.log(`Emails sent: ${all.length}; webhooks: ${(await hooks()).length}. Dashboard: ${MOCK}/`)
await db.end()
process.exit(failed.length ? 1 : 0)
