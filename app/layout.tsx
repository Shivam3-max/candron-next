import type { Metadata } from 'next'
import { Archivo, DM_Sans, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import './site-refresh.css'
import './lineart.css'
import './project-highlights.css'
import './featured-products.css'
import './inventory.css'
import './inventory-admin.css'
import './shop.css'
import './dry-type.css'
import './design-gallery.css'
import './resources-tools.css'
import './blog.css'
import './datasheet.css'
import './configurator.css'
import 'flag-icons/css/flag-icons.min.css'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ClientEffects from '@/components/ClientEffects'
import BackToTop from '@/components/BackToTop'
import Script from 'next/script'
import { GoogleAnalytics } from '@next/third-parties/google'
import { GA_MEASUREMENT_ID, analyticsEnabled } from '@/lib/analytics'

// Headings and UI titles: Archivo (variable width) reads far better than the
// previous Orbitron/Chakra Petch pairing at every size.
const archivo = Archivo({
  subsets: ['latin'],
  variable: '--fd',
  display: 'swap',
  axes: ['wdth'],
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--fb',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--fm',
  display: 'swap',
  weight: ['400', '600'],
})

const fontVars = [archivo.variable, dmSans.variable, jetbrainsMono.variable].join(' ')

export const metadata: Metadata = {
  metadataBase: new URL('https://candron.com'),
  title: {
    default: 'Canadian-Made Transformers & Switchgear Provider | CANDRON',
    template: '%s | CANDRON',
  },
  description: 'CANDRON Energy is a Toronto-based provider of Canadian-made electrical equipment: switchgear, switchboards, transformers and power distribution equipment.',
  keywords: ['Canadian-made electrical equipment', 'Canadian-made switchgear', 'Canadian-made transformers', 'electrical equipment supplier Toronto', 'switchgear supplier Canada', 'dry-type transformer supplier', 'power distribution equipment', 'switchboards', 'Toronto Ontario'],
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.png', type: 'image/png', sizes: '96x96' },
    ],
    shortcut: ['/favicon.ico'],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/site.webmanifest',
  alternates: { types: { 'application/rss+xml': [{ url: '/blog/rss.xml', title: 'CANDRON Engineering Blog' }] } },
  openGraph: {
    type: 'website',
    locale: 'en_CA',
    siteName: 'CANDRON Energy Inc.',
    title: 'Canadian-Made Transformers & Switchgear Provider | CANDRON',
    description: 'Toronto-based providers of Canadian-made switchgear, switchboards and transformers for power distribution projects across North America.',
    images: [{ url: '/images/switchgear.jpg', width: 1200, height: 630, alt: 'CANDRON Energy Inc. — Power Distribution Equipment' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Canadian-Made Transformers & Switchgear Provider | CANDRON',
    description: 'Toronto-based providers of Canadian-made switchgear, switchboards and transformers for power distribution projects across North America.',
    images: ['/images/switchgear.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'LocalBusiness'],
        '@id': 'https://candron.com/#organization',
        name: 'CANDRON Energy Inc.',
        alternateName: 'CANDRON',
        url: 'https://candron.com',
        logo: 'https://candron.com/images/candronpng.png',
        image: 'https://candron.com/images/switchgear.jpg',
        description: 'A Toronto-based provider of Canadian-made electrical equipment: switchgear, switchboards, transformers and engineered power distribution equipment.',
        slogan: 'Providers of Canadian-made electrical equipment',
        knowsAbout: ['Dry-type transformers', 'Padmount transformers', 'Liquid-filled transformers', 'Switchgear', 'Switchboards', 'Load banks', 'E-houses', 'Transformer testing', 'Electrical commissioning', 'CSA standards'],
        telephone: '+1-647-616-2595',
        email: 'sales@candron.com',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Toronto',
          addressRegion: 'Ontario',
          addressCountry: 'CA',
        },
        areaServed: [
          { '@type': 'Country', name: 'Canada' },
          { '@type': 'Country', name: 'United States' },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': 'https://candron.com/#website',
        url: 'https://candron.com',
        name: 'CANDRON Energy Inc.',
        alternateName: 'CANDRON',
        publisher: { '@id': 'https://candron.com/#organization' },
        inLanguage: 'en-CA',
      },
    ],
  }

  return (
    <html lang="en" className={fontVars}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <Navbar />
        <main>{children}</main>
        <Footer />
        <BackToTop />
        <ClientEffects />
        {/* Apollo website visitor tracking (company-level identification for outreach) */}
        <Script id="apollo-tracker" strategy="afterInteractive">
          {`function initApollo(){var n=Math.random().toString(36).substring(7),o=document.createElement("script");
o.src="https://assets.apollo.io/micro/website-tracker/tracker.iife.js?nocache="+n,o.async=!0,o.defer=!0,
o.onload=function(){window.trackingFunctions.onLoad({appId:"6ae059ee1559bb000c0bf4d8"})},
document.head.appendChild(o)}initApollo();`}
        </Script>
      </body>
      {/* Google Analytics 4: loads gtag.js after hydration; GA4 enhanced measurement records client-side page changes */}
      {analyticsEnabled && <GoogleAnalytics gaId={GA_MEASUREMENT_ID} />}
    </html>
  )
}
