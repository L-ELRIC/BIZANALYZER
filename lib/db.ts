import { createClient } from '@supabase/supabase-js'

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  'https://placeholder.supabase.co'

const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  'placeholder-key'

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
)

export const createBrowserClient = () => supabase
export const createServerClient = () => supabase

// Admin client (for API routes needing service role)
export const adminClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

// ─── Database helpers ─────────────────────────────────────────────────────────

export async function createReport(data: {
  userId: string
  inputData: object
  scrapedData: object
}) {
  const { data: report, error } = await adminClient
    .from('reports')
    .insert({
      user_id: data.userId,
      input_data: data.inputData,
      scraped_data: data.scrapedData,
      status: 'processing',
    })
    .select()
    .single()
  if (error) throw error
  return report
}

export async function updateReport(reportId: string, updates: object) {
  const { data, error } = await adminClient
    .from('reports')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', reportId)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function getReport(reportId: string) {
  const { data, error } = await adminClient
    .from('reports')
    .select('*')
    .eq('id', reportId)
    .single()
  if (error) throw error
  return data
}

export async function getUserReports(userId: string) {
  const { data, error } = await adminClient
    .from('reports')
    .select('id, created_at, status, input_data, overall_score, executive_summary')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50)
  if (error) throw error
  return data || []
}

export async function getUserProfile(userId: string) {
  const { data, error } = await adminClient
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  if (error) return null
  return data
}

export async function incrementReportCount(userId: string) {
  const { error } = await adminClient.rpc('increment_report_count', { user_id: userId })
  if (error) throw error
}

export async function canCreateReport(userId: string): Promise<{ allowed: boolean; reason?: string }> {
  const profile = await getUserProfile(userId)
  if (!profile) return { allowed: false, reason: 'User not found' }

  const limits = { free: 1, pro: 999, agency: 9999 }
  const limit = limits[profile.plan as keyof typeof limits] ?? 1
  if (profile.reports_used >= limit) {
    return { allowed: false, reason: `Free plan limit reached. Upgrade to Pro for unlimited reports.` }
  }
  return { allowed: true }
}
