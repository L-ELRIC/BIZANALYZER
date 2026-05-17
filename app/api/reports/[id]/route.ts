import { NextRequest, NextResponse } from 'next/server'
import { reportStore } from '@/app/api/analyze/route'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const report = reportStore.get(params.id)

  if (!report) {
    return NextResponse.json({ error: 'Report not found' }, { status: 404 })
  }

  return NextResponse.json(report)
}
