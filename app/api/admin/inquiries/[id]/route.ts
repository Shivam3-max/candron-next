import { NextResponse } from 'next/server'
import { getCurrentAdmin } from '@/lib/admin-auth'
import { getInquiry, resendInquiry, setInquiryStatus } from '@/lib/inquiries'

export const dynamic = 'force-dynamic'

const id = async (ctx: { params: Promise<{ id: string }> }) => Number((await ctx.params).id)

/** { status: "new" | "handled" | "spam" } */
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await getCurrentAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { status } = await req.json().catch(() => ({})) as { status?: string }
  if (status !== 'new' && status !== 'handled' && status !== 'spam') return NextResponse.json({ error: 'Invalid status.' }, { status: 400 })
  const n = await id(ctx)
  if (!Number.isInteger(n) || !(await getInquiry(n))) return NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 })
  await setInquiryStatus(n, status)
  return NextResponse.json({ ok: true })
}

/** Emails the inquiry to the team again. */
export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await getCurrentAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const n = await id(ctx)
  if (!Number.isInteger(n)) return NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 })
  const result = await resendInquiry(n)
  if (!result.ok) return NextResponse.json({ error: result.error === 'not configured' ? 'Email (SMTP) is not configured on the server.' : `Email failed: ${result.error}` }, { status: 502 })
  return NextResponse.json({ ok: true })
}
