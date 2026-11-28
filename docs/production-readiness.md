# Online ordering: production readiness audit and go-live plan

Audit date: Nov 28 2026. Code: `main` at `37c53be`, plus the fixes listed in section 3 (not yet committed).
Payments: Stripe (Checkout for card and bank debit, Stripe Invoices for balances and freight, Stripe Tax).

## 1. Verdict

The ordering code is ready for a Stripe test-mode run. The audit found 5 bugs, all fixed and re-tested (section 3).
Going live is now blocked by setup and content, not code:

1. **Client inputs:** the open answers, the tax registration numbers, and the T&Cs document.
2. **Stripe account setup:** activation, Stripe Tax registrations, payment methods and the webhook (phase 1).
3. **Hosting configuration:** environment variables, the daily cron job and backups (phase 2).
4. **A full Stripe test-mode run** with real emails (phase 3).

Two items need a decision before launch: the scope of tax exemptions (4.1) and returning stock after a refund (4.2).

## 2. What was tested

| Area | How | Result |
|---|---|---|
| Automated end-to-end checks | [`tests/shop-e2e.mjs`](../tests/shop-e2e.mjs): 45 checks against a scratch database and a test server | **45/45 pass** after the fixes (3 failed before) |
| Database migrations | Fresh install, plus an upgrade of a copy of the current catalog database, run twice | Pass. Safe to re-run. Hostinger runs them on every build |
| Type check, lint, production build | `tsc`, `eslint` on the shop code, `next build` | Pass. 11 lint errors remain on marketing pages (apostrophes), not in the shop |
| Checkout page | In the browser | Renders. Sign-in hint for tax-exempt buyers shows |

**What the 45 checks cover:**
- **Pricing:** prices are always computed by the server, and browser-sent prices are ignored.
- **Quantities:** duplicate cart lines are combined; junk and negative quantities are dropped; the 4-per-item maximum holds.
- **Listings that can't be bought online:** quote-only and custom-build listings are blocked.
- **Delivery and currency:** USD pricing for US addresses; the same-yard rule for pickup.
- **Checkout form:** the $10k online limit, required terms, postal codes, and the bot honeypot.
- **Stripe unreachable:** the order is cancelled and its stock released.
- **Over-limit orders:** submitted without payment, with a 5-business-day hold, CEI order numbers and freight marked "to invoice".
- **Access control:** order pages need their private link; every admin endpoint refuses requests without a valid session; forged cookies are rejected.
- **Admin flow:** extend the hold, mark paid offline, freight, the ship-only-after-freight rule, and refund refusal.
- **Webhooks:**
  - Bad signatures are rejected, and the same event twice is processed once.
  - A mismatched session is ignored.
  - Paid, expired, bank-debit-failed and refunded events each update the order.
- **Daily job and concurrency:** the daily job needs its secret and runs once a day; two buyers racing for the last units means only one succeeds.
- **Abuse and alerts:** caps on stock locking by one visitor; alerts for lapsed holds and late payments.

**Not tested yet** (needs real Stripe keys and SMTP; this is the phase 3 test-mode run):
- Stripe Checkout pages.
- Stripe Tax amounts by province.
- Invoice PDFs.
- Bank debit.
- USD charges.
- Delivery of every email.
- A walk-through on a phone.

## 3. Bugs found and fixed in this audit

| # | Severity | Problem | Fix |
|---|---|---|---|
| 3.1 | **High** | Anyone could get a **tax-free order** by typing an approved tax-exempt customer's email at checkout. CANDRON would owe the uncollected tax. | Exemption now applies only to a **signed-in** account with an approved certificate, or a quote the team prepared. The checkout page tells exempt buyers to sign in. |
| 3.2 | **High** | If a buyer re-accepted a quote while an earlier Stripe page was still open and then paid on the old page, **Stripe took the money but nothing recorded the sale**. | The old Stripe page is closed first; if it was already paid, the buyer is told the payment is processing. Any payment that still arrives for a cancelled, expired or failed order is logged on the order (`payment_needs_review`), and sales and accounting are emailed. |
| 3.3 | **High** | One visitor could **hold all stock for a week** with unpaid over-$10k orders under throwaway emails (the test held 8 of 8 units). | At most 2 open unpaid over-limit orders per email, and 2 new ones per visitor per day. Beyond that, the buyer is pointed to accounting. |
| 3.4 | Medium | When the hold on an unpaid over-limit order ran out, the units silently went back on sale and **nobody was told**. | The daily job logs `hold_lapsed` and emails sales and accounting once, so they can extend the hold, record the payment or cancel. |
| 3.5 | Medium | Retrying a balance or freight invoice after a Stripe error part-way through could **add the line items twice**. | Each line has its own idempotency key, the Stripe customer is saved before the invoice, and a finished invoice is reused instead of rebuilt. |

Files changed:
- [lib/shop/orders.ts](../lib/shop/orders.ts)
- [lib/shop/quotes.ts](../lib/shop/quotes.ts)
- [lib/shop/customers.ts](../lib/shop/customers.ts)
- [lib/shop/email.ts](../lib/shop/email.ts)
- [app/api/shop/checkout/route.ts](../app/api/shop/checkout/route.ts)
- [components/shop/CheckoutForm.tsx](../components/shop/CheckoutForm.tsx)
- New: [tests/shop-e2e.mjs](../tests/shop-e2e.mjs)

Reviewed and fine as built:
- **Admin security:** every admin route checks the session. Admin cookies are httpOnly, SameSite=strict and signed, and logging out invalidates them. Admin sign-in is rate-limited.
- **Customer sign-in:** emailed one-time links, hashed in the database, valid 20 minutes.
- **Order pages:** 43-character random tokens, compared in constant time.
- **Webhooks:** the signature is checked on the raw body; events are de-duplicated; each order is locked during an update.
- **Stock:** product rows are locked during checkout. Holds outlive the Stripe page (35 vs 31 minutes).
- **Money:** amounts come from Stripe after payment, never from the browser. "Paid" is set only by a verified webhook or an admin.
- **Card data:** card details never touch the site (Stripe-hosted pages), which keeps PCI scope to SAQ A.
- **Headers and rate limits:** security headers (HSTS, X-Frame-Options) are set, and public POST endpoints are rate-limited.

## 4. Open issues (decisions or later work)

| # | Priority | Issue | Recommendation |
|---|---|---|---|
| 4.1 | **Decide before launch** | Stripe's "tax exempt" removes **all** tax, GST/HST included. Most Canadian certificates exempt only PST (resale) or apply to specific buyers, such as First Nations. | Ask CANDRON's accountant which exemptions they accept. If they are PST-only, approve exemptions only for buyers exempt from all tax, and handle PST-only buyers by quote. |
| 4.2 | **Decide before launch** | A **refund doesn't put the units back in stock**, and a refunded order can't be cancelled. | Either restock by editing the listing, or add a "Return to stock" button (about half a day). |
| 4.3 | Medium | Refunds of **invoice** payments (deposit balance, freight, net terms) are made in the Stripe dashboard and are **not recorded on the order**. | Accounting records them with an order note for now. Later: match `charge.refunded` to invoices (about half a day). |
| 4.4 | Medium | Rate limits are kept in server memory and reset on a restart. | Fine on a single Hostinger Node process. If bots show up, add Cloudflare Turnstile to checkout (about half a day). |
| 4.5 | Low | A new Stripe customer is created for every order (duplicates in the Stripe dashboard). | Later: reuse the customer by email for signed-in accounts. |
| 4.6 | Low | Email links always point to `https://candron.com`, so test emails from staging link to production. | Use `SITE_URL` for email links if a staging site is used. |
| 4.7 | Low | 11 lint errors (unescaped apostrophes) on About, Commissioning, Industries and Testing. | Fix in a content pass. They don't affect the build. |

## 5. Go-live plan

### Phase 0: client inputs (CANDRON)
- [ ] Open answers: the quantity cut-off (4 or 5), whether the $10k limit applies to deposits on quotes, the hold days, and the order-number reset.
- [ ] GST/HST number, plus QST and PST numbers if registered. These go in Admin → Shop settings → Invoices.
- [ ] The T&Cs document, so we can build the Terms of Sale, Returns & Cancellation and Warranty pages.
- [ ] Decisions on 4.1 (exemption scope) and 4.2 (restocking after refunds).
- [ ] Listings to sell online: price, weight, pickup yard and stock for each LV dry-type unit.

### Phase 1: Stripe account (CANDRON signs in; we guide)
- [ ] **Activate the account:** legal business name, address, business number, director identity, and the bank account for payouts.
  - USD: payments can be received in USD; add a USD bank account to avoid conversion on payouts.
- [ ] **Public details:**
  - Statement descriptor `CANDRON` (what buyers see on card statements).
  - Support email and phone.
  - Branding: logo and colours, used on Checkout, receipts and invoices.
- [ ] **Payment methods:** turn on Cards (Apple Pay and Google Pay come with Checkout), Link, Canadian pre-authorized debit (ACSS) and ACH (US bank accounts).
- [ ] **Stripe Tax:**
  - Origin address: Mississauga.
  - Prices exclusive of tax.
  - Add registrations: GST/HST (Canada), and QST and PST provinces only where registered.
  - Check the preview for ON, QC, AB and BC.
- [ ] **Invoices and emails:**
  - Invoice settings: number prefix, footer and payment page.
  - Customer emails: turn on successful payments, refunds and invoices.
- [ ] **Radar** (fraud): keep the default rules; block when the CVC check or postal-code check fails.
- [ ] **Webhook:** endpoint `https://candron.com/api/stripe/webhook` with these 7 events:
  - `checkout.session.completed`
  - `checkout.session.async_payment_succeeded`
  - `checkout.session.async_payment_failed`
  - `checkout.session.expired`
  - `charge.refunded`
  - `invoice.paid`
  - `invoice.payment_failed`

  Do this once in test mode and once in live mode; each gives its own signing secret.
- [ ] **Alerts:** Stripe emails the account owner when webhook deliveries fail, so make sure that inbox is watched.

### Phase 2: hosting (Hostinger; keys typed in by CANDRON or you, never sent in chat)
Environment variables:

| Variable | Value |
|---|---|
| `STRIPE_SECRET_KEY` | `sk_test_…` for phase 3, `sk_live_…` at cutover |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` from the matching webhook |
| `SMTP_USER`, `SMTP_PASSWORD` | Google Workspace mailbox + app password |
| `SMTP_FROM` | Optional verified alias |
| `CONTACT_TO_EMAIL` | sales@candron.com |
| `CRON_SECRET` | 16+ random characters |
| `SITE_URL` | `https://candron.com` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` | Already set; `ADMIN_SESSION_SECRET` 32+ characters |
| `DB_*` | Already set |

- [ ] **Daily cron job:** `curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://candron.com/api/cron/daily`, once a day (for example 07:00).
- [ ] **Backups:** confirm Hostinger's daily database backups, and export the database manually right before cutover.
- [ ] **Redeploy:** this runs the database migrations automatically. Then check Admin → Shop settings: Stripe should show "configured (test)".

### Phase 3: Stripe test-mode run (about 1 day)
- [ ] Run every scenario in [stripe-test-plan.md](stripe-test-plan.md) with test cards and test bank accounts, including:
  - a 3-D Secure card;
  - a declined card;
  - bank debit success and failure;
  - USD to New York;
  - pickup at Buffalo with an Ontario billing address;
  - over $10k;
  - a freight invoice;
  - a deposit quote with its balance invoice;
  - a refund;
  - a tax-exempt signed-in buyer;
  - an exempt buyer's email typed as a guest (must be taxed).
- [ ] Check every email in real inboxes: buyer, sales@ and accounting@. Include the "Action needed" alerts.
- [ ] Walk through checkout on a phone: cart, checkout, Stripe, then the order page.
- [ ] In Stripe, check the invoice PDFs: company details, GST/HST number, PO and terms.
- [ ] Re-run `tests/shop-e2e.mjs` locally after any code change (see section 6).

### Phase 4: content and legal
- [ ] Terms of Sale, Returns & Cancellation and Warranty pages from the client's document. Link them from checkout and the footer.
- [ ] Privacy policy: add payment processing by Stripe, the order data kept, and the email notices. Make contact details visible (Stripe requires a refund policy and contact information on the site).
- [ ] Turn search indexing on for `/returns` once the terms are final.

### Phase 5: cutover (about 1 hour)
1. Back up the database.
2. Delete the test orders:
   ```sql
   UPDATE quotes SET order_id = NULL WHERE order_id IN (SELECT id FROM (SELECT id FROM orders WHERE live_mode = 0) t);
   DELETE FROM orders WHERE live_mode = 0;   -- items, events and stock holds go with them (ON DELETE CASCADE)
   DELETE FROM stripe_events;
   ```
   Then reset the stock and status of the listings used in testing, and delete the test quotes and customers.
3. In Hostinger, replace the keys with `sk_live_…` and the live `whsec_…`, then redeploy. Admin → Shop settings should show "live".
4. Turn on **Take orders online**.
5. Place one real low-value order with a company card, check the emails and invoice, then refund it from admin.
6. Announce it.

**Rollback:** turn off **Take orders online**. It takes effect immediately; quotes, the contact form and existing orders keep working.

### Phase 6: first two weeks
- **Daily:**
  - Admin → Orders: anything "Awaiting payment (accounting)", "Needs freight invoice" or flagged.
  - Stripe → Webhooks: no failed deliveries.
  - Hostinger logs: `[shop]` and `[stripe]` errors.
- **Weekly:** compare Stripe payouts with paid orders (accounting).
- **After two weeks:** review whether to add Turnstile (4.4), restocking (4.2) and invoice-refund tracking (4.3).

## 6. Running the automated checks

The script creates no data outside a database whose name ends in `_e2e`, and refuses to run otherwise.

```powershell
mysql -h 127.0.0.1 -u root -e "CREATE DATABASE candron_e2e"
$env:DB_NAME='candron_e2e'; $env:ADMIN_EMAIL='owner@example.test'; $env:ADMIN_PASSWORD='E2e-Owner-Pass-0123456789'; npm run db:init; npm run catalog:seed
```

Start the test server, keeping your own `next dev` free:

```powershell
$env:DB_NAME='candron_e2e'; $env:ADMIN_EMAIL='owner@example.test'; $env:ADMIN_PASSWORD='E2e-Owner-Pass-0123456789'; $env:STRIPE_SECRET_KEY='sk_test_placeholder'; $env:STRIPE_WEBHOOK_SECRET='whsec_local_e2e_test_secret'; $env:CRON_SECRET='local-e2e-cron-secret-0123456789'; $env:NEXT_DIST_DIR='.next-e2e'; npx next dev -p 3100
```

In a second terminal:

```powershell
$env:E2E_ADMIN_PASSWORD='E2e-Owner-Pass-0123456789'; node tests/shop-e2e.mjs
```

`next dev` may add `.next-e2e` paths to `tsconfig.json`. Revert that with `git checkout tsconfig.json`.
