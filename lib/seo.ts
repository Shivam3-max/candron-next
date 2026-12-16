/**
 * SEO helpers: page metadata with canonical URLs and snippet-length descriptions, and
 * schema.org JSON-LD builders. Rendered with components/JsonLd.tsx.
 */
import type { Metadata } from 'next'

export const SITE = 'https://candron.com'
export const ORG_ID = `${SITE}/#organization`

/** Shortens a description to fit a search snippet, ending on a sentence or clause where possible. */
export function snippet(text: string, max = 158) {
  const t = text.replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max)
  const sentence = cut.lastIndexOf('. ')
  if (sentence > max * 0.55) return cut.slice(0, sentence + 1)
  const clause = Math.max(cut.lastIndexOf(', '), cut.lastIndexOf(': '), cut.lastIndexOf(' — '), cut.lastIndexOf('; '))
  if (clause > max * 0.6) return `${cut.slice(0, clause).replace(/[,:;—\s]+$/, '')}.`
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,:;—\s]+$/, '')}…`
}

/** Shown when a page is shared and has no picture of its own. */
const DEFAULT_IMAGE = '/images/switchgear.jpg'
const TITLE_MAX = 65
const SUFFIX = ' | CANDRON'

/** Adds the brand suffix (from the root layout's template) only when the whole title still fits in a search result. */
export const pageTitle = (title: string): Metadata['title'] =>
  title.length + SUFFIX.length > TITLE_MAX ? { absolute: title } : title

/** Standard page metadata: title, trimmed description, canonical and social cards. */
export function pageMeta({ title, description, path, image = DEFAULT_IMAGE }: { title: string; description: string; path: string; image?: string }): Metadata {
  const desc = snippet(description)
  return {
    title: pageTitle(title),
    description: desc,
    alternates: { canonical: path },
    // A page's openGraph replaces the layout's, so the shared fields are repeated here
    openGraph: { type: 'website', locale: 'en_CA', siteName: 'CANDRON Energy Inc.', title: `${title}${SUFFIX}`, description: desc, url: path, images: [{ url: image }] },
    twitter: { card: 'summary_large_image', title: `${title}${SUFFIX}`, description: desc, images: [image] },
  }
}

export type Crumb = { name: string; href: string }

export const breadcrumbLd = (items: Crumb[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Home', href: '/' }, ...items].map((c, i) => ({
    '@type': 'ListItem', position: i + 1, name: c.name, item: `${SITE}${c.href === '/' ? '' : c.href}`,
  })),
})

export const faqLd = (items: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
})

/**
 * Engineered-to-order range pages have no fixed price, and Google rejects a Product without an offer,
 * review or rating. They are described as a page about the product; priced stock items use Product.
 */
export const productPageLd = ({ name, description, path, category, image }: { name: string; description: string; path: string; category: string; image?: string }) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemPage',
  name,
  description: snippet(description, 300),
  url: `${SITE}${path}`,
  inLanguage: 'en-CA',
  ...(image && { primaryImageOfPage: `${SITE}${image}` }),
  about: { '@type': 'Thing', name, description: category },
  publisher: { '@id': ORG_ID },
})

export const articleLd = ({ title, description, path, published, updated, image, keywords }: {
  title: string; description: string; path: string; published: string; updated?: string; image?: string; keywords?: string[]
}) => ({
  '@context': 'https://schema.org',
  '@type': 'TechArticle',
  headline: title,
  description,
  url: `${SITE}${path}`,
  mainEntityOfPage: `${SITE}${path}`,
  datePublished: published,
  dateModified: updated ?? published,
  inLanguage: 'en-CA',
  ...(image && { image: `${SITE}${image}` }),
  ...(keywords && { keywords: keywords.join(', ') }),
  author: { '@type': 'Organization', name: 'CANDRON Engineering Team', url: `${SITE}/about` },
  publisher: { '@id': ORG_ID },
})
