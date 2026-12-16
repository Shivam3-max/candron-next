import { ImageResponse } from 'next/og'
import { categoryOf, getPost } from '@/lib/blog'

// Share image for each blog post: drawn on first request, then cached until the next deploy
export const dynamic = 'force-static'

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug)
  if (!post) return new Response('Not found', { status: 404 })
  const size = post.title.length > 80 ? 52 : post.title.length > 50 ? 60 : 70
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: 'linear-gradient(120deg, #05091F 0%, #0A1550 100%)', color: '#fff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 28, color: '#8FB3FF' }}>
          <div style={{ width: 56, height: 6, background: '#0047FF' }} />
          {categoryOf(post.category).name}
        </div>
        <div style={{ display: 'flex', fontSize: size, lineHeight: 1.15, letterSpacing: -1 }}>{post.title}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28 }}>
          <span>CANDRON ENERGY INC.</span>
          <span style={{ color: '#8FB3FF' }}>candron.com</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  )
}
