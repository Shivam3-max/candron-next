import { NextResponse } from 'next/server'
import { clientIp, rateLimited, siteOrigin } from '@/lib/rate-limit'
import { createCheckout, isShopError, parseCheckoutInput } from '@/lib/shop/orders'
import { getCurrentCustomer, parseAddress, saveAddress } from '@/lib/shop/customers'

export const dynamic = 'force-dynamic'

/** Creates the order and returns the Stripe payment page URL (or, over the online limit, the order page). */
export async function POST(req: Request) {
  if (rateLimited(`checkout:${clientIp(req)}`, 10, 10 * 60_000)) {
    return NextResponse.json({ error: 'Too many checkout attempts. Please wait a few minutes or call us.' }, { status: 429 })
  }
  try {
    const body = await req.json().catch(() => ({})) as Record<string, unknown>
    if (body.leave_this_empty || body.website) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }) // hidden anti-spam field
    const input = parseCheckoutInput(body)
    const customer = await getCurrentCustomer()
    if (customer && input.saveAddress) {
      await saveAddress(customer.id, parseAddress({ ...input.address, label: input.company || '' })).catch(() => {})
    }
    const { url, orderNumber, offline } = await createCheckout(input, siteOrigin(req), customer?.id ?? null, clientIp(req))
    return NextResponse.json({ url, orderNumber, offline })
  } catch (error) {
    if (isShopError(error)) return NextResponse.json({ error: error.message }, { status: 400 })
    console.error('[shop] checkout failed', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'Something went wrong starting checkout. Please try again or call us.' }, { status: 500 })
  }
}
