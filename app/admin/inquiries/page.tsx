import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentAdmin } from '@/lib/admin-auth'
import { inquiryCounts, listInquiries, recentMail } from '@/lib/inquiries'
import { mailSettings } from '@/lib/mailer'
import AdminInquiries from '@/components/admin/AdminInquiries'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Inquiries Admin', robots: { index: false, follow: false } }

export default async function AdminInquiriesPage() {
  const admin = await getCurrentAdmin()
  if (!admin) redirect('/admin/login')
  const [inquiries, counts, mail] = await Promise.all([listInquiries('open'), inquiryCounts(), recentMail()])
  return (
    <AdminInquiries
      initialInquiries={JSON.parse(JSON.stringify(inquiries))}
      counts={counts}
      mail={mailSettings()}
      log={JSON.parse(JSON.stringify(mail.rows))}
      week={mail.week}
      adminEmail={admin.email}
    />
  )
}
