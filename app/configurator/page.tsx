import type { Metadata } from 'next'
import Link from 'next/link'
import JsonLd from '@/components/JsonLd'
import Configurator from '@/components/configurator/ConfiguratorLoader'
import ResourceFaq from '@/components/resources/ResourceFaq'
import { SITE, breadcrumbLd, pageMeta } from '@/lib/seo'
import { DRY_HUB, FAMILIES as DRY_FAMILIES } from '@/lib/dry-type'
import { LIQUID } from '@/lib/ranges/liquid'
import { DIST } from '@/lib/ranges/dist'
import { LOADBANKS } from '@/lib/ranges/loadbanks'
import { bySlug, familyOf, productHref } from '@/lib/ranges/core'

const PATH = '/configurator'

export const metadata: Metadata = pageMeta({
  title: 'Product Configurator — Transformers, Switchgear & Load Banks',
  description: 'Configure Canadian-made dry-type, padmount and substation transformers, LV switchboards, MV switchgear, load banks and e-houses. Live spec, compatibility checks, printable spec sheet and quote request.',
  path: PATH,
})

const dryHref = (id: string) => DRY_FAMILIES.find(f => f.id === id)?.href ?? DRY_HUB
const ehouse = bySlug(DIST, 'e-house')

/** Range page per configurator family, read from the range data so links never drift */
const FAMILY_LINKS: Record<string, string> = {
  'dry-lv': dryHref('lv'),
  'dry-mv': dryHref('mv'),
  padmount: familyOf(LIQUID, 'padmount').href,
  substation: familyOf(LIQUID, 'substation').href,
  'lv-dist': familyOf(DIST, 'lv').href,
  'mv-sg': familyOf(DIST, 'mv').href,
  loadbank: LOADBANKS.hubHref,
  ...(ehouse ? { ehouse: productHref(DIST, ehouse) } : {}),
}

const STEPS = [
  { t: 'Pick the product', d: 'Eight families across transformers, distribution gear, load banks and e-houses.' },
  { t: 'Answer a few questions', d: 'Standard Canadian ratings and voltages as one-tap choices. Options that don’t fit your other answers are greyed out with the reason.' },
  { t: 'Watch the spec build', d: 'The one-line, full-load currents, BIL, cooling class and applicable standards update with every answer.' },
  { t: 'Send it or keep it', d: 'Print or save a branded spec sheet, copy a share link for your team, or send it to our engineers for a quotation.' },
]

const FAQS = [
  { q: 'Is the configurator a quotation?', a: 'No. It records the equipment you need in a form our engineers can quote quickly. Ratings, compliance and lead time are confirmed on CANDRON’s written quotation.' },
  { q: 'Why is there no lead time or price?', a: 'Both depend on the exact design and on current build slots, so a CANDRON engineer confirms them on the written quotation rather than the website guessing.' },
  { q: 'What if I need a rating that is not listed?', a: 'The choices are the standard ratings for each range. Pick the nearest one and describe the exact rating in the notes on the Project step; our engineers will quote it.' },
  { q: 'Can I share a configuration?', a: 'Yes. Every answer is kept in the page address, so “Copy share link” gives a link that opens the same configuration for a colleague or consultant. Your draft also stays in this browser.' },
  { q: 'Which standards are listed?', a: 'Each configuration lists the CSA, UL, ANSI/IEEE and NEMA standards that normally apply to that equipment. Utility and project specifications are confirmed during the quote.' },
]

export default function ConfiguratorPage() {
  return (
    <>
      <JsonLd data={[
        breadcrumbLd([{ name: 'Product Configurator', href: PATH }]),
        { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'CANDRON Product Configurator', url: `${SITE}${PATH}`, applicationCategory: 'EngineeringApplication', operatingSystem: 'Any', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'CAD' } },
      ]} />
      <div className="page-hero cf-hero">
        <div className="page-hero-bg cf-hero-bg" />
        <div className="container page-hero-content">
          <div className="breadcrumb"><Link href="/">Home</Link> / <span>Product Configurator</span></div>
          <div className="label label-white">Configure Online</div>
          <h1>Specify it once.<br /><em>Get it quoted right.</em></h1>
          <p className="lead mt-4">One configurator for Canadian-made transformers, switchgear, load banks and e-houses. Choices are checked against each other as you go, and the spec builds live beside you.</p>
          <div className="dt-hero-cta">
            <a href="#configure" className="btn btn-primary">Start configuring</a>
            <a href="#how" className="btn btn-outline">How it works</a>
          </div>
        </div>
      </div>

      <section id="configure" className="cf-section rt-anchor">
        <div className="container cf-container">
          <Configurator familyLinks={FAMILY_LINKS} />
        </div>
      </section>

      <section id="how" className="section bg-white rt-anchor">
        <div className="container rt-two-col">
          <div>
            <div className="label">How It Works</div>
            <h2>From blank page to a spec our engineers can quote</h2>
            <p className="body mt-4">CANDRON engineers each order, sources it from Canadian manufacturers, inspects it, witnesses the factory test and delivers it. The configurator captures what we need for that work up front, so the first reply you get is a quotation, not a list of questions.</p>
          </div>
          <ol className="rt-steps">
            {STEPS.map((s, i) => (
              <li key={s.t}><span>{String(i + 1).padStart(2, '0')}</span><div><strong>{s.t}</strong><p>{s.d}</p></div></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section bg-off">
        <div className="container rt-narrow">
          <div className="label">FAQ</div>
          <h2 className="mb-6">Common questions</h2>
          <ResourceFaq items={FAQS} />
        </div>
      </section>
    </>
  )
}
