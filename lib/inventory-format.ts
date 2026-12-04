// Display helpers shared by the inventory list, product page and cards (client-safe).

export interface PriceFields {
  price_min: number | null
  price_max: number | null
  show_price: boolean
  currency: string
  /** Lowest per-unit price, for volume orders by quote (see volumePrice); absent = no range */
  volume_price?: number | null
  /** Units from which volume_price applies */
  volume_qty?: number
}

/** Shop setting (Admin → Shop settings): which listings show a price range, and its low end. */
export interface VolumeRule { percent: number | null; categories: string[]; minQty: number }

/**
 * Low end of a listing's price range: `percent` of its fixed price, for orders of minQty+ units
 * through the sales team. Rounded up to the dollar so the advertised low price is always one the
 * customer can actually get (Competition Act). null when the listing has no single shown price
 * or isn't in a covered category.
 */
export function volumePrice(p: PriceFields & { category: string }, rule: VolumeRule): number | null {
  if (!rule.percent || rule.percent >= 100 || !p.show_price || p.price_min === null) return null
  if (p.price_max !== null && p.price_max !== p.price_min) return null
  if (!rule.categories.includes(p.category)) return null
  return Math.ceil((p.price_min * rule.percent) / 100)
}

/** Adds volume_price / volume_qty to listings for the price label. */
export function withVolumePrice<T extends PriceFields & { category: string }>(p: T, rule: VolumeRule): T {
  const low = volumePrice(p, rule)
  return low === null ? p : { ...p, volume_price: low, volume_qty: rule.minQty }
}

export const money = (value: number, currency: string) =>
  new Intl.NumberFormat('en-CA', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value)

export function priceLabel(p: PriceFields, opts: { online?: boolean } = {}): { kicker: string; value: string; note: string } {
  if (!p.show_price || p.price_min === null) {
    return { kicker: 'Price', value: 'Request a quote', note: 'Same-day pricing from our team' }
  }
  if (p.volume_price) {
    return {
      kicker: 'Price range',
      value: `${money(p.volume_price, p.currency)} – ${money(p.price_min, p.currency)}`,
      note: `${money(p.price_min, p.currency)} per unit${opts.online ? ' online' : ''} · from ${money(p.volume_price, p.currency)} with volume pricing (${p.volume_qty ?? 5}+ units) · ${p.currency}, taxes and freight extra`,
    }
  }
  const ranged = p.price_max !== null && p.price_max !== p.price_min
  return {
    kicker: ranged ? 'Starting at' : 'Price',
    value: money(p.price_min, p.currency),
    note: ranged ? `Up to ${money(p.price_max as number, p.currency)} · ${p.currency}` : `${p.currency} · taxes and freight extra`,
  }
}

export const ratingText = (kva: number | null, unit: string) =>
  kva === null ? '' : `${Number(kva).toLocaleString('en-CA', { maximumFractionDigits: 2 })} ${unit || 'kVA'}`

export function voltageText(primary: string, secondary: string) {
  if (primary && secondary) return `${primary} → ${secondary} V`
  // Switchgear and panelboards have a single rated voltage (stored as primary)
  return primary ? `${primary} V` : secondary ? `${secondary} V secondary` : ''
}

export function availability(p: { status: string; stock_quantity: number; location: string }) {
  if (p.status === 'Sold') return { tone: 'sold', text: 'Sold' }
  if (p.status === 'Reserved') return { tone: 'reserved', text: 'Reserved' }
  if (p.status === 'Incoming') return { tone: 'incoming', text: 'Incoming stock' }
  if (p.stock_quantity > 0) return { tone: 'stock', text: `In stock${p.stock_quantity > 1 ? ` · ${p.stock_quantity} units` : ''}` }
  return { tone: 'order', text: 'Built to order' }
}

export const paragraphs = (value: string) =>
  value.replace(/\r/g, '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
