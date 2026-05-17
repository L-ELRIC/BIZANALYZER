import { NextRequest, NextResponse } from 'next/server'
import { scrapeWebsite } from '@/lib/scraper'
import { runAnalysis } from '@/lib/ai'
import { z } from 'zod'

const AnalyzeSchema = z.object({
  companyUrl: z.string().min(3),
  productDescription: z.string().min(10).max(2000),
  socials: z.object({
    twitter: z.string().optional(),
    linkedin: z.string().optional(),
    instagram: z.string().optional(),
    tiktok: z.string().optional(),
  }).optional(),
})

// In-memory store for demo (replace with Supabase in production)
declare global {
  var reportStore: Map<string, object> | undefined
}

export const reportStore =
  global.reportStore || new Map<string, object>()

if (!global.reportStore) {
  global.reportStore = reportStore
}

function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const input = AnalyzeSchema.parse(body)

    // Normalize URL
    const url = input.companyUrl.startsWith('http') ? input.companyUrl : `https://${input.companyUrl}`

    // Create a report ID immediately
    const reportId = generateId()

    // Store initial state
    reportStore.set(reportId, {
      id: reportId,
      status: 'processing',
      input,
      createdAt: new Date().toISOString(),
    })

    // Run analysis async (don't await - client will poll)
    // For simplicity in demo, we run synchronously with a timeout
    // In production, use a job queue (BullMQ, Inngest, etc.)
    const analysisPromise = (async () => {
      try {
        // Step 1: Scrape
        const scraped = await scrapeWebsite(url)

        reportStore.set(reportId, {
          ...reportStore.get(reportId),
          status: 'analyzing',
          scraped,
        })

        // Step 2: Analyze
        const analysis = await runAnalysis(scraped, { ...input, companyUrl: url })

        // Step 3: Store complete report
        reportStore.set(reportId, {
          id: reportId,
          status: 'complete',
          createdAt: new Date().toISOString(),
          input: { ...input, companyUrl: url },
          scraped,
          ...analysis,
        })
      } catch (err) {
        reportStore.set(reportId, {
          ...reportStore.get(reportId),
          status: 'error',
          error: err instanceof Error ? err.message : 'Analysis failed',
        })
      }
    })()

    // Don't wait for analysis to complete - return immediately
    // The client will poll /api/reports/[id] for status
    void analysisPromise

    return NextResponse.json({ reportId, status: 'processing' })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors[0].message }, { status: 400 })
    }
    console.error('Analyze error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Analysis failed' },
      { status: 500 }
    )
  }
}
