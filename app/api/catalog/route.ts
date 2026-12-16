import { NextRequest, NextResponse } from 'next/server'
import { queryCatalog } from '@/lib/catalog'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  return NextResponse.json(await queryCatalog(request.nextUrl.searchParams))
}
