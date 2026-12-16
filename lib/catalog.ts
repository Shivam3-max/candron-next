import type { RowDataPacket } from 'mysql2/promise'
import { getDb, isDatabaseConfigured, normalizeProduct, PRIMARY_IMAGE, type CatalogProduct } from '@/lib/db'
import { withVolumePrice } from '@/lib/inventory-format'
import { getShopSettings, volumeRule } from '@/lib/shop/settings'

// Inventory list queries, shared by /api/catalog and the server-rendered /inventory page

const SORTS: Record<string, string> = {
  featured: 'p.is_featured DESC, p.updated_at DESC',
  newest: 'p.created_at DESC',
  'rating-asc': 'p.kva IS NULL, p.kva ASC',
  'rating-desc': 'p.kva IS NULL, p.kva DESC',
  'price-asc': 'p.show_price=0, p.price_min IS NULL, p.price_min ASC',
  'price-desc': 'p.show_price=0, p.price_min IS NULL, p.price_min DESC',
  name: 'p.name ASC',
}

// query param → column; every filter is an exact match on one value
const FILTERS: Record<string, string> = {
  category: 'category', condition: 'condition_name', status: 'status', phase: 'phase',
  primary: 'input_voltage', secondary: 'output_voltage', rating: 'kva',
}

const EMPTY_FILTERS = Object.fromEntries(Object.values(FILTERS).map(c => [c, []])) as Record<string, FilterOption[]>

export type FilterOption = { value: string | number; count: number }

export async function queryCatalog(params: URLSearchParams) {
  const page = Math.max(1, Number(params.get('page')) || 1)
  const limit = Math.min(48, Math.max(6, Number(params.get('limit')) || 12))
  const empty = { products: [], total: 0, page, limit, filters: EMPTY_FILTERS, databaseAvailable: false }
  if (!isDatabaseConfigured()) return empty

  try {
    const where = ['p.is_active = 1']
    const values: Array<string | number> = []
    for (const [query, column] of Object.entries(FILTERS)) {
      const value = params.get(query)
      if (value) { where.push(`p.${column} = ?`); values.push(value) }
    }
    if (params.get('inStock') === '1') where.push("p.stock_quantity > 0 AND p.status = 'Available'")
    const search = params.get('q')?.trim().slice(0, 200)
    if (search) {
      // escape LIKE wildcards so "%" isn't match-all
      const like = `%${search.replace(/[\\%_]/g, '\\$&')}%`
      where.push('(p.name LIKE ? OR p.sku LIKE ? OR p.short_description LIKE ? OR p.category LIKE ? OR p.special_type LIKE ?)')
      values.push(...Array(5).fill(like))
    }
    const sqlWhere = `WHERE ${where.join(' AND ')}`
    const db = getDb()
    const [countRows] = await db.execute<(RowDataPacket & { total: number })[]>(`SELECT COUNT(*) total FROM products p ${sqlWhere}`, values)
    const [rows] = await db.query<CatalogProduct[]>(
      `SELECT p.*, ${PRIMARY_IMAGE} FROM products p ${sqlWhere} ORDER BY ${Object.hasOwn(SORTS, params.get('sort') || '') ? SORTS[params.get('sort') as string] : SORTS.featured} LIMIT ? OFFSET ?`,
      [...values, limit, (page - 1) * limit],
    )
    const filters: Record<string, FilterOption[]> = {}
    for (const column of Object.values(FILTERS)) {
      const [options] = await db.query<RowDataPacket[]>(
        `SELECT ${column} value, COUNT(*) count FROM products WHERE is_active=1 AND ${column} IS NOT NULL AND ${column}<>'' GROUP BY ${column} ORDER BY ${column}`,
      )
      filters[column] = options.map(o => ({ value: column === 'kva' ? Number(o.value) : o.value, count: Number(o.count) }))
    }
    const rule = volumeRule(await getShopSettings())
    return { products: rows.map(r => withVolumePrice(normalizeProduct(r), rule)), total: Number(countRows[0]?.total || 0), page, limit, filters, databaseAvailable: true }
  } catch (error) {
    console.warn('[catalog] Database unavailable; returning empty inventory.', error instanceof Error ? error.message : error)
    return empty
  }
}

export interface StockLink {
  slug: string
  name: string
  category: string
  condition_name: string
  kva: number | null
  input_voltage: string
  output_voltage: string
  price: number | null
  currency: string
}

/** Every active listing, with just enough to link to it. Empty when the database is unavailable. */
export async function getStockLinks(category?: string): Promise<StockLink[]> {
  if (!isDatabaseConfigured()) return []
  try {
    const [rows] = await getDb().execute<CatalogProduct[]>(
      `SELECT slug, name, category, condition_name, kva, input_voltage, output_voltage, show_price, price_min, price_max, currency FROM products WHERE is_active=1${category ? ' AND category=?' : ''} ORDER BY category, kva IS NULL, kva, name`,
      category ? [category] : [],
    )
    return rows.map(r => ({
      slug: r.slug, name: r.name, category: r.category, condition_name: r.condition_name,
      kva: r.kva === null ? null : Number(r.kva), input_voltage: r.input_voltage, output_voltage: r.output_voltage,
      price: Number(r.show_price) && r.price_min !== null ? Number(r.price_min) : null, currency: r.currency,
    }))
  } catch (error) {
    console.warn('[catalog] Database unavailable while listing stock.', error instanceof Error ? error.message : error)
    return []
  }
}

function groupBy<T>(list: T[], key: (item: T) => string) {
  const groups = new Map<string, T[]>()
  for (const item of list) groups.set(key(item), [...(groups.get(key(item)) ?? []), item])
  return groups
}

/** "600 Δ" → "600 V", "208Y/120" → "208Y/120 V" */
export const volts = (v: string) => `${v.replace(/\s*Δ/g, '').trim()} V`

export interface SizeTable { category: string; pairs: { from: string; to: string }[]; sizes: { kva: number; cells: (StockLink | null)[] }[] }

/**
 * Splits stock into size tables (one row per kVA, one column per voltage pair) for categories with
 * many sizes of the same thing, and plain lists for everything else.
 */
export function groupStock(items: StockLink[]): { tables: SizeTable[]; lists: { category: string; items: StockLink[] }[] } {
  const byCategory = groupBy(items, i => i.category)
  const tables: SizeTable[] = []
  const lists: { category: string; items: StockLink[] }[] = []
  for (const [category, group] of byCategory) {
    const pairKey = (i: StockLink) => `${i.input_voltage}|${i.output_voltage}`
    const pairs = [...groupBy(group.filter(i => i.kva !== null && i.output_voltage), pairKey)].filter(([, g]) => g.length >= 4)
    const tabled = new Set<string>()
    if (pairs.length) {
      const kvas = [...new Set(pairs.flatMap(([, g]) => g.map(i => i.kva as number)))].sort((a, b) => a - b)
      const sizes = kvas.map(kva => ({
        kva,
        cells: pairs.map(([, g]) => {
          const hit = g.find(i => i.kva === kva) ?? null
          if (hit) tabled.add(hit.slug)
          return hit
        }),
      }))
      tables.push({ category, pairs: pairs.map(([, g]) => ({ from: g[0].input_voltage, to: g[0].output_voltage })), sizes })
    }
    const rest = group.filter(i => !tabled.has(i.slug))
    if (rest.length) lists.push({ category, items: rest })
  }
  return { tables, lists }
}
