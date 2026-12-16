import type { Metadata } from 'next'
import JsonLd from '@/components/JsonLd'
import RelatedArticles from '@/components/blog/RelatedArticles'
import { SITE, breadcrumbLd, pageMeta } from '@/lib/seo'

const PATH = '/resources/kw-kva-calculator'

// The page is a client component, so its metadata, structured data and related articles live here
export const metadata: Metadata = pageMeta({
  title: 'kW to kVA Calculator & Conversion Chart',
  description: 'kVA = kW ÷ power factor: 100 kW at 0.8 PF is 125 kVA. Free kW to kVA and kVA to kW calculator, with a chart from 1 to 2,000 kW and the next transformer size.',
  path: PATH,
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={[
        breadcrumbLd([{ name: 'Resources', href: '/resources' }, { name: 'kW to kVA Converter', href: PATH }]),
        { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'kW to kVA Converter', url: `${SITE}${PATH}`, applicationCategory: 'EngineeringApplication', operatingSystem: 'Any', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'CAD' } },
      ]} />
      {children}
      <RelatedArticles path={PATH} title="Related guides" count={6} />
    </>
  )
}
