import { NextResponse } from 'next/server'
import { emailInquiry, INQUIRY_SOURCES, recordInquiry, type InquiryInput, type InquirySource } from '@/lib/inquiries'
import { clientIp, rateLimited, visitorKey } from '@/lib/rate-limit'
import { recordQuoteRequest } from '@/lib/shop/quotes'

// Every website form posts here: contact page, inventory quotes, oil-test read-outs, the projects
// radar sign-up, the data sheet, the configurator and the footer inventory-list sign-up. Each submission is stored (Admin → Inquiries) before it is
// emailed, so it is never lost when email fails.

const RATE_LIMIT_MAX = 10
const RATE_LIMIT_EDGE_MAX = 60
const RATE_LIMIT_WINDOW = 60 * 60 * 1000 // 1 hour
const MAX_ATTACHMENTS = 3
const MAX_ATTACHMENT_BYTES = 4 * 1024 * 1024
const ALLOWED_EXTENSIONS = new Set(['pdf', 'doc', 'docx', 'xls', 'xlsx', 'dwg', 'dxf', 'jpg', 'jpeg', 'png'])

// Basic email format validation
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const field = (k: string) => String(formData.get(k) ?? '').trim()
    const company = field('company')
    const email = field('email')
    const phone = field('phone')
    // The footer inventory-list sign-up asks only for an email address
    const signUp = field('form') === 'newsletter'
    const name = field('name') || (signUp ? email : '')
    const message = field('message') || (signUp ? 'Please add me to the inventory list (product availability updates, industry insights and company news).' : '')
    // Hidden anti-spam field. "leave_this_empty" is the current name; "website" is still read
    // from pages cached before the rename. Form fillers can type into a field called "website",
    // so a hit is stored as suspected spam for review instead of being thrown away.
    const trap = field('leave_this_empty') || field('website') || field('url')
    // Product-page quote requests carry the item code; they're also stored for /admin/quotes
    const sku = field('sku')
    const quantity = Number(formData.get('quantity') ?? 1)
    const productName = field('product_name')
    const requestNotes = field('notes')
    // Completed customer data sheet (configure-your-product pages), as plain text
    const details = field('details')
    const attachments = formData.getAll('attachments').filter((item): item is File => item instanceof File && item.size > 0)
    const declared = field('form')
    const source: InquirySource = sku ? 'inventory_quote'
      : declared in INQUIRY_SOURCES ? declared as InquirySource : details ? 'datasheet' : 'contact'

    // Validate required fields
    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Name, email, and message are required.' }, { status: 400 })
    }

    // Validate email format
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 })
    }

    // Validate field lengths
    if (name.length > 200 || message.length > 5000 || (company && company.length > 200) ||
        (phone && phone.length > 50) || details.length > 20000) {
      return NextResponse.json({ error: 'One or more fields exceed the maximum length.' }, { status: 400 })
    }

    if (attachments.length > MAX_ATTACHMENTS) {
      return NextResponse.json({ error: `Please attach no more than ${MAX_ATTACHMENTS} files.` }, { status: 400 })
    }

    const totalAttachmentBytes = attachments.reduce((sum, file) => sum + file.size, 0)
    if (totalAttachmentBytes > MAX_ATTACHMENT_BYTES) {
      return NextResponse.json({ error: 'Attachments must be 4 MB or less in total.' }, { status: 400 })
    }

    for (const file of attachments) {
      const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
      if (!ALLOWED_EXTENSIONS.has(extension)) {
        return NextResponse.json({ error: `File type not allowed: ${file.name}` }, { status: 400 })
      }
    }

    const fileNames = attachments.map(file => file.name.replace(/[^a-zA-Z0-9._ -]/g, '_').slice(0, 180) || 'attachment')
    const inquiry: InquiryInput = { source, name, company, email, phone, message, details, attachments: fileNames }

    if (trap) {
      await recordInquiry(inquiry, 'spam')
      return NextResponse.json({ success: true })
    }

    // Counted only for real submissions: per visitor, plus a higher cap per proxy address (which
    // may be a CDN edge shared by many visitors) so faked forwarding headers can't send unlimited mail
    if (rateLimited(`contact:${visitorKey(req)}`, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW) ||
        rateLimited(`contact-edge:${clientIp(req)}`, RATE_LIMIT_EDGE_MAX, RATE_LIMIT_WINDOW)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later or call us directly.' },
        { status: 429 }
      )
    }

    if (sku) await recordQuoteRequest({ sku, productName, quantity, name, company, email, phone, message: requestNotes })
    const id = await recordInquiry(inquiry)

    const files = await Promise.all(attachments.map(async (file, n) => ({
      filename: fileNames[n],
      content: Buffer.from(await file.arrayBuffer()),
    })))
    const sent = await emailInquiry(inquiry, { id, files })

    // Stored but not emailed: the team sees it in Admin → Inquiries (flagged as not emailed)
    if (!sent.ok && !id) {
      return sent.error === 'not configured'
        ? NextResponse.json({ error: 'Email service is unavailable. Please call us directly at +1 (647) 616-2595.' }, { status: 503 })
        : NextResponse.json({ error: 'Failed to send email. Please try again or call us directly.' }, { status: 500 })
    }
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[Contact Form] Unexpected error:', err)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
