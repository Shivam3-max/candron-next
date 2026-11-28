// End-to-end checks for online ordering, without real Stripe keys.
// Runs against a SCRATCH database and a dev server started with placeholder Stripe keys:
//
//   DB_NAME=candron_e2e STRIPE_SECRET_KEY=sk_test_placeholder STRIPE_WEBHOOK_SECRET=whsec_local_e2e_test_secret \
//   CRON_SECRET=local-e2e-cron-secret-0123456789 ADMIN_EMAIL=owner@example.test NEXT_DIST_DIR=.next-e2e npx next dev -p 3100
//   E2E_ADMIN_PASSWORD=... node tests/shop-e2e.mjs
//
// Stripe calls fail with the placeholder key (or, with the stand-in, for the stripe-down@ email), so card checkout is covered up to "payment page
// could not open"; Stripe's side is simulated with signed webhook events. Real Stripe is the
// test-mode run in docs/stripe-test-plan.md.
import Stripe from 'stripe'
import mysql from 'mysql2/promise'

const DB = process.env.E2E_DB || 'candron_e2e'
if (!/_e2e$/.test(DB)) throw new Error('Refusing to run: E2E_DB must end with _e2e (this script rewrites products and orders).')
const BASE = process.env.E2E_BASE || 'http://localhost:3100'
const WHSEC = process.env.E2E_WHSEC || 'whsec_local_e2e_test_secret'
const CRON = process.env.E2E_CRON || 'local-e2e-cron-secret-0123456789'
const ADMIN = { email: process.env.E2E_ADMIN_EMAIL || 'owner@example.test', password: process.env.E2E_ADMIN_PASSWORD || '' }

const stripe = new Stripe('sk_test_placeholder')
const db = await mysql.createConnection({ host: process.env.DB_HOST || '127.0.0.1', user: process.env.DB_USER || 'root', password: process.env.DB_PASSWORD || '', database: DB, timezone: 'Z' })

const results = []
const check = (name, ok, detail = '') => { results.push({ name, ok: Boolean(ok), detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`) }
let ipSeq = 1
const call = async (path, { method = 'POST', body, cookie, ip, headers = {} } = {}) => {
  const r = await fetch(BASE + path, {
    method, redirect: 'manual',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip ?? `198.51.100.${ipSeq++ % 250}`, ...(cookie && { cookie }), ...headers },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  })
  const text = await r.text()
  let json = null
  try { json = JSON.parse(text) } catch { /* html */ }
  return { status: r.status, json, text, setCookie: r.headers.get('set-cookie') }
}
const q = async (sql, args = []) => (await db.query(sql, args))[0]
const one = async (sql, args = []) => (await q(sql, args))[0]
const webhook = async (type, object, id = `evt_${Math.random().toString(36).slice(2)}`) => {
  const payload = JSON.stringify({ id, object: 'event', type, api_version: '2026-10-28', created: Math.floor(Date.now() / 1000), data: { object } })
  const header = stripe.webhooks.generateTestHeaderString({ payload, secret: WHSEC })
  return call('/api/stripe/webhook', { body: payload, headers: { 'stripe-signature': header } })
}
const address = { line1: '1 Test St', line2: '', city: 'Toronto', region: 'ON', postal: 'M5V 2T6', country: 'CA' }
const buyer = (extra = {}) => ({ name: 'Test Buyer', company: 'Test Co', email: 'buyer@example.test', phone: '416-555-0100', poNumber: 'PO-1', notes: '', acceptTerms: true, fulfilment: 'delivery', yard: '', address, ...extra })

// ── Fixtures ──────────────────────────────────────────────────────────────
await q('DELETE FROM stock_holds'); await q('DELETE FROM order_events'); await q('DELETE FROM order_items'); await q('DELETE FROM orders'); await q('DELETE FROM stripe_events')
await q("UPDATE products SET purchase_mode='quote'")
// 2,3,4 = Mississauga LV; 5 = Buffalo; 6 = 5 in stock; 7 = quote-only; 8 = custom build
await q("UPDATE products SET purchase_mode='buy', show_price=1, is_active=1, status='Available', custom_build=0, stock_quantity=1, pickup_yard='mississauga' WHERE id IN (2,3,4)")
await q("UPDATE products SET purchase_mode='buy', show_price=1, is_active=1, status='Available', custom_build=0, stock_quantity=1, pickup_yard='buffalo' WHERE id=5")
await q("UPDATE products SET purchase_mode='buy', show_price=1, is_active=1, status='Available', custom_build=0, stock_quantity=5, pickup_yard='mississauga', price_min=6280.56, price_max=NULL WHERE id=6")
await q("UPDATE products SET purchase_mode='buy', show_price=1, is_active=1, status='Available', custom_build=1, stock_quantity=1, price_min=1000, price_max=NULL WHERE id=8")
await q("UPDATE products SET price_max=NULL WHERE id IN (2,3,4,5)")
const settings = await one("SELECT value_json FROM shop_settings WHERE setting_key='shop'")
const cur = settings ? (typeof settings.value_json === 'string' ? JSON.parse(settings.value_json) : settings.value_json) : {}
await q("INSERT INTO shop_settings (setting_key, value_json) VALUES ('shop', ?) ON DUPLICATE KEY UPDATE value_json=VALUES(value_json)", [JSON.stringify({ ...cur, enabled: true })])
const avail = async id => Number((await one('SELECT stock_quantity - (SELECT COALESCE(SUM(quantity),0) FROM stock_holds h WHERE h.product_id=p.id AND h.expires_at > UTC_TIMESTAMP()) a FROM products p WHERE id=?', [id])).a)

// ── 1. Cart pricing is server-side ────────────────────────────────────────
{
  const r = await call('/api/shop/cart', { body: { items: [{ id: 2, quantity: 1, price: 0.01, unitPrice: 0.01 }], address: { country: 'CA', region: 'ON', postal: 'M5V 2T6' } } })
  check('1a cart ignores a price sent by the browser', r.json?.subtotal === 1973.89, `subtotal ${r.json?.subtotal}`)
  const dup = await call('/api/shop/cart', { body: { items: [{ id: 6, quantity: 3 }, { id: 6, quantity: 3 }] } })
  check('1b duplicate cart lines are combined and capped at the online maximum (4)', /limited to 4/.test(dup.json?.lines?.[0]?.error ?? ''), dup.json?.lines?.[0]?.error)
  const neg = await call('/api/shop/cart', { body: { items: [{ id: 2, quantity: -5 }, { id: 3, quantity: 1.9 }, { id: 'x', quantity: 1 }] } })
  check('1c negative, fractional and junk quantities are dropped/rounded', neg.json?.lines?.length === 1 && neg.json.lines[0].quantity === 1, JSON.stringify(neg.json?.lines?.map(l => [l.id, l.quantity])))
  const quote = await call('/api/shop/cart', { body: { items: [{ id: 7, quantity: 1 }, { id: 8, quantity: 1 }] } })
  check('1d quote-only and custom-build listings cannot be bought', quote.json?.lines?.every(l => /quote-only/.test(l.error ?? '')), quote.json?.lines?.map(l => l.error).join(' | '))
  const us = await call('/api/shop/cart', { body: { items: [{ id: 2, quantity: 1 }], address: { country: 'US', region: 'NY', postal: '14202' } } })
  check('1e US address is priced in USD', us.json?.currency === 'USD' && us.json?.subtotal < 1973.89, `${us.json?.currency} ${us.json?.subtotal} fx ${JSON.stringify(us.json?.fx)}`)
  const mixed = await call('/api/shop/cart', { body: { items: [{ id: 2, quantity: 1 }, { id: 5, quantity: 1 }], fulfilment: 'pickup', yard: 'mississauga' } })
  check('1f pickup refused when items are at different yards', mixed.json?.errors?.some(e => /same yard/.test(e)), mixed.json?.errors?.[0])
  const over = await call('/api/shop/cart', { body: { items: [{ id: 6, quantity: 2 }], address: { country: 'CA', region: 'ON', postal: 'M5V 2T6' } } })
  check('1g cart over $10,000 shows no online payment methods', over.json?.offline === true && over.json?.methods?.length === 0, `offline ${over.json?.offline}`)
}

// ── 2. Checkout validation ────────────────────────────────────────────────
{
  const noTerms = await call('/api/shop/checkout', { body: { ...buyer({ acceptTerms: false }), items: [{ id: 2, quantity: 1 }] } })
  check('2a terms must be accepted', noTerms.status === 400 && /terms/.test(noTerms.json?.error), noTerms.json?.error)
  const badPostal = await call('/api/shop/checkout', { body: { ...buyer({ address: { ...address, postal: '12345' } }), items: [{ id: 2, quantity: 1 }] } })
  check('2b Canadian postal code is validated', badPostal.status === 400, badPostal.json?.error)
  const honeypot = await call('/api/shop/checkout', { body: { ...buyer(), website: 'spam', items: [{ id: 2, quantity: 1 }] } })
  check('2c honeypot field rejects bots', honeypot.status === 400, honeypot.json?.error)
  const quoteOnly = await call('/api/shop/checkout', { body: { ...buyer(), items: [{ id: 7, quantity: 1 }] } })
  check('2d checkout refuses a quote-only item', quoteOnly.status === 400 && /quote-only/.test(quoteOnly.json?.error), quoteOnly.json?.error)
}

// ── 3. Card checkout when Stripe can't be reached (placeholder key) ───────
{
  const before = await avail(2)
  const r = await call('/api/shop/checkout', { body: { ...buyer({ email: 'stripe-down@example.test' }), items: [{ id: 2, quantity: 1 }] } })
  const o = await one('SELECT id, status FROM orders ORDER BY id DESC LIMIT 1')
  check('3a Stripe failure: buyer gets a clear error', r.status === 400 && /payment page/.test(r.json?.error ?? ''), r.json?.error)
  check('3b Stripe failure: order cancelled and stock released', o?.status === 'cancelled' && (await avail(2)) === before, `status ${o?.status}, available ${await avail(2)}`)
}

// ── 4. Over the online limit: offline order + stock hold ──────────────────
let offlineId, offlineToken, offlineNumber
{
  const r = await call('/api/shop/checkout', { body: { ...buyer(), items: [{ id: 6, quantity: 2 }] } })
  const o = await one('SELECT * FROM orders ORDER BY id DESC LIMIT 1')
  offlineId = o.id; offlineToken = o.access_token; offlineNumber = o.order_number
  check('4a over $10k: order submitted without Stripe', r.status === 200 && r.json?.offline === true && o.status === 'awaiting_offline', `${r.status} ${o.status} ${o.order_number}`)
  check('4b order number format CEI-YY-000000', /^CEI-\d{2}-\d{6}$/.test(o.order_number), o.order_number)
  const days = Math.round((new Date(o.hold_until) - Date.now()) / 86400000)
  check('4c stock held about 5 business days', days >= 5 && days <= 9 && (await avail(6)) === 3, `hold ${days} days, available ${await avail(6)}`)
  check('4d CANDRON freight marked to invoice later', o.freight_status === 'pending', o.freight_status)
}

// ── 5. Order page access needs the private token ─────────────────────────
{
  const none = await call(`/order/${offlineNumber}`, { method: 'GET' })
  const wrong = await call(`/order/${offlineNumber}?t=${'A'.repeat(43)}`, { method: 'GET' })
  const right = await call(`/order/${offlineNumber}?t=${offlineToken}`, { method: 'GET' })
  check('5a order page without token is not shown', none.status === 404 || !none.text.includes('Test Buyer'), `status ${none.status}`)
  check('5b order page with a wrong token is not shown', wrong.status === 404 || !wrong.text.includes('Test Buyer'), `status ${wrong.status}`)
  check('5c order page with the right token works', right.status === 200 && right.text.includes(offlineNumber), `status ${right.status}`)
}

// ── 6. Admin API needs a session ─────────────────────────────────────────
{
  const paths = [['GET', '/api/admin/orders'], ['PATCH', `/api/admin/orders/${offlineId}`], ['POST', `/api/admin/orders/${offlineId}/invoice`], ['POST', `/api/admin/orders/${offlineId}/refund`], ['GET', '/api/admin/shop-settings'], ['PUT', '/api/admin/shop-settings'], ['GET', '/api/admin/users'], ['GET', '/api/admin/customers'], ['POST', '/api/admin/products']]
  const codes = []
  for (const [method, path] of paths) codes.push((await call(path, { method, body: method === 'GET' ? undefined : {} })).status)
  check('6a every admin endpoint returns 401 without a session', codes.every(c => c === 401), codes.join(','))
  const forged = await call('/api/admin/orders', { method: 'GET', cookie: 'candron_admin=1.9999999999.abc.forged' })
  check('6b forged admin cookie is rejected', forged.status === 401, `status ${forged.status}`)
}

// ── 7. Admin: offline payment, hold, freight, shipping rules ──────────────
let cookie = ''
if (ADMIN.password) {
  const login = await call('/api/admin/login', { body: ADMIN })
  cookie = (login.setCookie ?? '').split(';')[0]
  check('7a admin sign-in', login.status === 200 && cookie.startsWith('candron_admin='), `status ${login.status}`)
  const act = (id, body) => call(`/api/admin/orders/${id}/invoice`, { body, cookie })
  const ext = await act(offlineId, { action: 'extend_hold', days: 3 })
  check('7b extend hold', ext.status === 200, ext.json?.until ?? ext.json?.error)
  const ship = await call(`/api/admin/orders/${offlineId}`, { method: 'PATCH', body: { status: 'shipped' }, cookie })
  check('7c cannot ship before the offline payment is recorded', ship.status === 400, ship.json?.error)
  const paid = await act(offlineId, { action: 'offline_paid', amount: 14194.07, reference: 'EFT 123' })
  const o = await one('SELECT status, tax, amount_paid FROM orders WHERE id=?', [offlineId])
  check('7d mark paid (offline) converts the hold into a sale', paid.status === 200 && o.status === 'paid' && Number(o.amount_paid) === 14194.07, `${o.status} tax ${o.tax}`)
  check('7e stock taken once paid', Number((await one('SELECT stock_quantity s FROM products WHERE id=6')).s) === 3)
  const ship2 = await call(`/api/admin/orders/${offlineId}`, { method: 'PATCH', body: { status: 'shipped' }, cookie })
  check('7f cannot ship before freight is invoiced and paid', ship2.status === 400 && /freight/i.test(ship2.json?.error ?? ''), ship2.json?.error)
  const fr = await act(offlineId, { action: 'freight', freight: 850, offloading: 300, brokerage: 0 })
  check('7g freight on an offline order is recorded for accounting', fr.status === 200 && fr.json?.offline === true, JSON.stringify(fr.json))
  const frPaid = await act(offlineId, { action: 'freight_paid', note: 'cheque 55' })
  const ship3 = await call(`/api/admin/orders/${offlineId}`, { method: 'PATCH', body: { status: 'shipped', trackingCarrier: 'Day & Ross', trackingNumber: 'T1' }, cookie })
  check('7h once freight is paid the order ships', frPaid.status === 200 && ship3.status === 200, ship3.json?.error ?? '')
  const neg = await call(`/api/admin/orders/${offlineId}/refund`, { body: { amount: -5 }, cookie })
  check('7i refund of an offline order is refused (no Stripe payment)', neg.status === 400, neg.json?.error)
} else {
  console.log('SKIP  7 admin actions (set E2E_ADMIN_PASSWORD)')
}

// ── 8. Webhooks ───────────────────────────────────────────────────────────
const pendingOrder = async (sessionId, productId, extra = {}) => {
  const [res] = await db.execute(`INSERT INTO orders (access_token, status, currency, subtotal, freight, freight_note, total, customer_name, email, phone, fulfilment,
    ship_line1, ship_city, ship_region, ship_postal, ship_country, payment_terms, stripe_session_id, created_at)
    VALUES (?, ?, 'CAD', 1973.89, 0, 'Freight quoted separately', 1973.89, 'Hook Buyer', 'hook@example.test', '416-555-0100', 'delivery', '1 Test St', 'Toronto', 'ON', 'M5V 2T6', 'CA', 'pay_now', ?, UTC_TIMESTAMP())`,
  [Math.random().toString(36).slice(2).padEnd(43, 'x').slice(0, 43), extra.status ?? 'pending_payment', sessionId])
  await db.execute('UPDATE orders SET order_number=? WHERE id=?', [`CEI-26-${String(res.insertId).padStart(6, '0')}`, res.insertId])
  await db.execute("INSERT INTO order_items (order_id, product_id, sku, name, slug, unit_price, quantity, line_total) VALUES (?, ?, 'SKU', 'Item', '', 1973.89, 1, 1973.89)", [res.insertId, productId])
  await db.execute('INSERT INTO stock_holds (order_id, product_id, quantity, expires_at) VALUES (?, ?, 1, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 35 MINUTE))', [res.insertId, productId])
  return res.insertId
}
const session = (id, orderId, extra = {}) => ({ id, object: 'checkout.session', client_reference_id: String(orderId), metadata: { order_id: String(orderId), kind: 'order' }, payment_status: 'paid', payment_intent: null, invoice: null, amount_subtotal: 197389, amount_total: 223050, total_details: { amount_tax: 25661 }, shipping_cost: null, ...extra })
{
  const bad = await call('/api/stripe/webhook', { body: '{"id":"evt_x"}', headers: { 'stripe-signature': 't=1,v1=deadbeef' } })
  check('8a webhook with a bad signature is rejected', bad.status === 400, `status ${bad.status}`)
  const id = await pendingOrder('cs_test_paid', 2)
  const ev = await webhook('checkout.session.completed', session('cs_test_paid', id), 'evt_paid_1')
  const o = await one('SELECT status, total, tax, amount_paid FROM orders WHERE id=?', [id])
  check('8b checkout.session.completed marks the order paid with Stripe’s totals', ev.status === 200 && o.status === 'paid' && Number(o.total) === 2230.5 && Number(o.tax) === 256.61, `${o.status} ${o.total}`)
  check('8c paid one-off unit shows Sold', (await one('SELECT status, stock_quantity FROM products WHERE id=2')).status === 'Sold')
  const dup = await webhook('checkout.session.completed', session('cs_test_paid', id), 'evt_paid_1')
  check('8d the same event twice is processed once', dup.json?.result === 'duplicate', dup.json?.result)
  const wrongSession = await pendingOrder('cs_test_real', 3)
  const spoof = await webhook('checkout.session.completed', session('cs_test_other', wrongSession))
  check('8e a session id that does not match the order is ignored', (await one('SELECT status FROM orders WHERE id=?', [wrongSession])).status === 'pending_payment', spoof.json?.result)
  const exp = await webhook('checkout.session.expired', session('cs_test_real', wrongSession, { payment_status: 'unpaid' }))
  check('8f expired payment page releases the held stock', exp.status === 200 && (await one('SELECT status FROM orders WHERE id=?', [wrongSession])).status === 'expired' && (await avail(3)) === 1)
  // Bank debit: completed but unpaid, then fails
  const bank = await pendingOrder('cs_test_bank', 4)
  await webhook('checkout.session.completed', session('cs_test_bank', bank, { payment_status: 'unpaid' }))
  const mid = await one('SELECT status FROM orders WHERE id=?', [bank])
  await webhook('checkout.session.async_payment_failed', session('cs_test_bank', bank, { payment_status: 'unpaid' }))
  const end = await one('SELECT status FROM orders WHERE id=?', [bank])
  check('8g bank debit: processing, then failed returns the stock', mid.status === 'payment_processing' && end.status === 'payment_failed' && (await one('SELECT stock_quantity s FROM products WHERE id=4')).s === 1, `${mid.status} → ${end.status}`)
  // Refund webhook
  await q("UPDATE orders SET stripe_payment_intent='pi_test_1' WHERE id=?", [id])
  await webhook('charge.refunded', { id: 'ch_1', object: 'charge', payment_intent: 'pi_test_1', amount_refunded: 223050 })
  check('8h full refund recorded from the webhook', (await one('SELECT status FROM orders WHERE id=?', [id])).status === 'refunded')
}

// ── 9. Paid after the order was retired (quote re-accept / cancelled) ─────
{
  const id = await pendingOrder('cs_test_late', 5, { status: 'cancelled' })
  const r = await webhook('checkout.session.completed', session('cs_test_late', id))
  const o = await one('SELECT status FROM orders WHERE id=?', [id])
  const ev = await q("SELECT event FROM order_events WHERE order_id=?", [id])
  check('9a payment on a cancelled order is flagged for the team (not silently dropped)', ev.some(e => /paid|alert|review/.test(e.event)), `order ${o.status}, events: ${ev.map(e => e.event).join(',') || 'none'}, webhook ${r.json?.result}`)
}

// ── 10. Daily job ─────────────────────────────────────────────────────────
{
  const noAuth = await call('/api/cron/daily', { method: 'GET' })
  check('10a cron needs the secret', noAuth.status === 401)
  await q("DELETE FROM shop_settings WHERE setting_key='daily_run'")
  const a = await call('/api/cron/daily', { method: 'GET', headers: { authorization: `Bearer ${CRON}` } })
  const b = await call('/api/cron/daily', { method: 'GET', headers: { authorization: `Bearer ${CRON}` } })
  check('10b cron runs once a day', a.json?.skipped === false && b.json?.skipped === true, `${JSON.stringify(a.json)} / ${JSON.stringify(b.json)}`)
}

// ── 11. Last unit: two buyers at the same moment ──────────────────────────
{
  await q("UPDATE products SET stock_quantity=2, status='Available' WHERE id=6")
  await q('DELETE FROM stock_holds WHERE product_id=6')
  const both = await Promise.all([1, 2].map(() => call('/api/shop/checkout', { body: { ...buyer(), items: [{ id: 6, quantity: 2 }] } })))
  const ok = both.filter(r => r.status === 200).length
  check('11a two simultaneous orders for the last units: only one succeeds', ok === 1, both.map(r => `${r.status} ${r.json?.error ?? ''}`).join(' | '))
}

// ── 12. Offline-order abuse: anyone can hold stock for days ───────────────
{
  await q("UPDATE products SET stock_quantity=8, status='Available' WHERE id=6"); await q('DELETE FROM stock_holds WHERE product_id=6')
  const codes = []
  // Same visitor (one IP), four throwaway emails
  for (let i = 0; i < 4; i++) codes.push((await call('/api/shop/checkout', { ip: '203.0.113.9', body: { ...buyer({ email: `bot${i}@example.test` }), items: [{ id: 6, quantity: 2 }] } })).status)
  check('12a one visitor cannot lock all stock with unpaid over-limit orders', (await avail(6)) > 0, `responses ${codes.join(',')}, available afterwards ${await avail(6)} of 8`)
}

// ── 13. Hold lapses on an unpaid offline order ─────────────────────────────
{
  const [last] = await q("SELECT id FROM orders WHERE status='awaiting_offline' ORDER BY id DESC LIMIT 1")
  await q("UPDATE orders SET hold_until=DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY) WHERE id=?", [last.id])
  await q("UPDATE stock_holds SET expires_at=DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY) WHERE order_id=?", [last.id])
  await q("DELETE FROM shop_settings WHERE setting_key='daily_run'")
  await call('/api/cron/daily', { method: 'GET', headers: { authorization: `Bearer ${CRON}` } })
  const ev = await q('SELECT event FROM order_events WHERE order_id=?', [last.id])
  const o = await one('SELECT status FROM orders WHERE id=?', [last.id])
  check('13a lapsed hold is flagged to the team or the order expires', o.status !== 'awaiting_offline' || ev.some(e => /hold/.test(e.event) && e.event !== 'hold_extended'), `status ${o.status}, events ${ev.map(e => e.event).join(',')}`)
}

const failed = results.filter(r => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} passed${failed.length ? `; failed: ${failed.map(f => f.name.split(' ')[0]).join(', ')}` : ''}`)
await db.end()
process.exit(failed.length ? 1 : 0)
