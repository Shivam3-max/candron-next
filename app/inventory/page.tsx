import JsonLd from '@/components/JsonLd'
import StockIndex from '@/components/inventory/StockIndex'
import { getStockLinks, queryCatalog } from '@/lib/catalog'
import { SITE, breadcrumbLd, pageMeta } from '@/lib/seo'
import InventoryClient from './InventoryClient'

// Stock changes in /admin, so the list is rendered per request
export const dynamic = 'force-dynamic'

export const metadata = pageMeta({
  title: 'Transformers & Switchgear in Stock, with Prices',
  description: 'CANDRON stock in Toronto: dry-type transformers by size and price, MV transformers, switchgear, switchboards and panelboards. New and used, tested before shipping.',
  path: '/inventory',
})

export default async function InventoryPage() {
  const [first, stock] = await Promise.all([
    queryCatalog(new URLSearchParams({ page: '1', limit: '12', sort: 'featured' })),
    getStockLinks(),
  ])
  return (
    <>
      <JsonLd data={[
        breadcrumbLd([{ name: 'Inventory', href: '/inventory' }]),
        ...(stock.length ? [{
          '@context': 'https://schema.org', '@type': 'ItemList', name: 'CANDRON inventory', numberOfItems: stock.length,
          itemListElement: stock.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: `${SITE}/inventory/${s.slug}` })),
        }] : []),
      ]} />
      <InventoryClient initial={first.databaseAvailable ? { products: first.products, filters: first.filters, total: first.total } : null} />
      <StockIndex items={stock} />
    </>
  )
}
