import Stripe from 'stripe'

declare global {
  var __candronStripe: Stripe | undefined
}

/** Server-only Stripe client. The API version is the one this SDK release is pinned to. */
export function stripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new Error('STRIPE_SECRET_KEY is not set')
  if (!global.__candronStripe) {
    global.__candronStripe = new Stripe(key, { maxNetworkRetries: 2, timeout: 20_000, appInfo: { name: 'candron.com' }, ...mockServer(key) })
  }
  return global.__candronStripe
}

/**
 * Local end-to-end testing only: STRIPE_MOCK_URL (e.g. http://localhost:12111) sends API calls to the
 * Stripe stand-in in tests/fake-services.mjs instead of api.stripe.com. Ignored in production builds and
 * for live keys, so it can never redirect real payments.
 */
function mockServer(key: string): { host?: string; port?: number; protocol?: 'http' | 'https' } {
  const url = process.env.STRIPE_MOCK_URL
  if (!url || process.env.NODE_ENV === 'production' || !key.startsWith('sk_test_')) return {}
  const u = new URL(url)
  return { host: u.hostname, port: Number(u.port || 80), protocol: u.protocol === 'https:' ? 'https' : 'http' }
}

export const toCents =(amount: number) => Math.round(amount * 100)
export const fromCents = (cents: number | null | undefined) => Math.round(cents ?? 0) / 100

/** Dashboard link for a payment (test or live). */
export const dashboardPaymentUrl = (paymentIntent: string, live: boolean) =>
  `https://dashboard.stripe.com/${live ? '' : 'test/'}payments/${paymentIntent}`
