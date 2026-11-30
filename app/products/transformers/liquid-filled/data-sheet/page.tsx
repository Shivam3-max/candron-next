import Link from 'next/link'
import { HeroArt } from '@/components/LineArt'
import JsonLd from '@/components/JsonLd'
import DataSheet from '@/components/datasheet/DataSheet'
import { breadcrumbLd, pageMeta } from '@/lib/seo'

const PATH = '/products/transformers/liquid-filled/data-sheet'

export const metadata = pageMeta({
  title: 'Liquid-Filled Transformer Data Sheet',
  description: 'Configure a three-phase liquid-filled transformer online: ratings, vector group with live diagram, taps, bushings, protection, accessories, tank and testing. Print it or send it to CANDRON for a quotation.',
  path: PATH,
})

export default function LiquidFilledDataSheetPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([
        { name: 'Products', href: '/products' },
        { name: 'Transformers', href: '/products/transformers' },
        { name: 'Liquid-Filled', href: '/products/transformers/liquid-filled' },
        { name: 'Data Sheet', href: PATH },
      ])} />
      <div className="page-hero dt-hero">
        <div className="page-hero-bg dt-hero-bg" />
        <HeroArt kind="lq-pm3" figure="FIG. 01 · 3D" />
        <div className="container page-hero-content">
          <div className="breadcrumb">
            <Link href="/">Home</Link> / <Link href="/products">Products</Link> / <Link href="/products/transformers">Transformers</Link> / <Link href="/products/transformers/liquid-filled">Liquid-Filled</Link> / <span>Data Sheet</span>
          </div>
          <div className="label label-white">Configure Online</div>
          <h1>Liquid-Filled Transformer<br /><em>Data Sheet</em></h1>
          <p className="lead mt-4">Specify a three-phase liquid-filled transformer the way our engineers do: ratings, vector group, taps, bushings, protection, accessories, tank and testing. Print it, save it as a PDF, or send it to us for a quotation.</p>
          <ul className="dt-hero-points">
            <li>Live vector-group diagram as you choose the windings</li>
            <li>Your selections stay saved in this browser</li>
            <li>Not sure about a line? Leave it blank and we will recommend</li>
          </ul>
          <div className="dt-hero-cta">
            <a href="#sheet" className="btn btn-primary">Start the data sheet</a>
            <Link href="/products/transformers/liquid-filled" className="btn btn-outline">Browse liquid-filled transformers</Link>
          </div>
        </div>
      </div>

      <section className="section bg-off" id="sheet">
        <div className="container ds-wrap">
          <DataSheet sheetId="liquid-filled" pageUrl={`candron.com${PATH}`} />
        </div>
      </section>
    </>
  )
}
