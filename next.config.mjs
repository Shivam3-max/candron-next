/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || '.next',
  devIndicators: false,
  async redirects() {
    return [
      // One address for search engines: www → the main domain. /api is left alone so webhooks and form posts never redirect.
      { source: '/:path((?!api/).*)', has: [{ type: 'host', value: 'www.candron.com' }], destination: 'https://candron.com/:path', permanent: true },
      { source: '/products/transformers/substation/polemount', destination: '/products/transformers/polemount/single-phase', permanent: true },
      { source: '/products/switchgear/low-voltage', destination: '/products/lv-switchgear', permanent: true },
      { source: '/products/junction-box-splitters', destination: '/products', permanent: true },
      { source: '/manufacturing', destination: '/about#facility', permanent: true },
    ]
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ]
  },
}

export default nextConfig
