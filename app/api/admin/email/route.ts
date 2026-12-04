import { NextResponse } from 'next/server'
import { getCurrentAdmin } from '@/lib/admin-auth'
import { recentMail } from '@/lib/inquiries'
import { mailErrorText, mailSettings, sendMail, verifyMail } from '@/lib/mailer'

export const dynamic = 'force-dynamic'

/** Email delivery status: settings (no password), the last sends, and ?verify=1 to log in to SMTP. */
export async function GET(req: Request) {
  if (!(await getCurrentAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const verify = new URL(req.url).searchParams.get('verify') === '1' ? await verifyMail() : null
  const log = await recentMail()
  return NextResponse.json({
    settings: mailSettings(), verify, log: log.rows, week: log.week,
    // How this request reached the site (to see whether visitors are told apart behind the CDN)
    network: { forwardedFor: req.headers.get('x-forwarded-for') ?? '', realIp: req.headers.get('x-real-ip') ?? '' },
  })
}

/** { to } Sends a test email and reports the SMTP server's answer. */
export async function POST(req: Request) {
  const admin = await getCurrentAdmin()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { to } = await req.json().catch(() => ({})) as { to?: string }
  const address = String(to ?? admin.email).trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) || address.length > 254) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
  if (!mailSettings().configured) return NextResponse.json({ error: 'SMTP_USER and SMTP_PASSWORD are not set on the server.' }, { status: 503 })
  const when = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC'
  try {
    const info = await sendMail({
      to: address,
      subject: `CANDRON website test email (${when})`,
      text: `This is a test email from the CANDRON website, sent by ${admin.email} at ${when}.\n\nIf it reached the inbox, website email (contact forms, orders, quotes and sign-in links) is being delivered. If it is in spam, see the email notes in the project docs.`,
    }, 'test')
    return NextResponse.json({ ok: true, response: info.response })
  } catch (error) {
    return NextResponse.json({ error: mailErrorText(error) }, { status: 502 })
  }
}
