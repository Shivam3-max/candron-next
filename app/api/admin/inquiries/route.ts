import { NextResponse } from 'next/server'
import { getCurrentAdmin } from '@/lib/admin-auth'
import { inquiryCounts, listInquiries } from '@/lib/inquiries'

export const dynamic = 'force-dynamic'

const FILTERS = ['open', 'all', 'unsent', 'spam'] as const

/** ?filter=open|all|unsent|spam */
export async function GET(req: Request) {
  if (!(await getCurrentAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const f = new URL(req.url).searchParams.get('filter') ?? 'open'
  const filter = (FILTERS as readonly string[]).includes(f) ? f as (typeof FILTERS)[number] : 'open'
  const [inquiries, counts] = await Promise.all([listInquiries(filter), inquiryCounts()])
  return NextResponse.json({ inquiries, counts })
}
