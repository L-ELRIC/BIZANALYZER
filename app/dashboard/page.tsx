'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { BarChart3, Plus, Globe, Clock, TrendingUp, ArrowRight, LogOut } from 'lucide-react'
import { scoreColor, scoreLabel, timeAgo } from '@/lib/utils'

interface ReportSummary {
  id: string
  created_at: string
  status: string
  input_data: { companyUrl: string; productDescription: string }
  overall_score: number
  executive_summary: string
}

export default function DashboardPage() {
  const [reports, setReports] = useState<ReportSummary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // In production, fetch from /api/user/reports with auth
    // For demo, show empty state
    setLoading(false)
  }, [])

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Nav */}
      <nav className="border-b border-white/10 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-purple-400" />
            <span className="text-lg font-semibold">BizAnalyzer</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded-full">Free</span>
              <span className="text-sm text-slate-400">1 report used</span>
            </div>
            <a href="/auth/login" className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors">
              <LogOut className="w-4 h-4" /> Sign out
            </a>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold mb-1">Your Reports</h1>
            <p className="text-slate-400 text-sm">AI business audits you've run</p>
          </div>
          <Link
            href="/"
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" /> New Analysis
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-4">
            {[1,2,3].map(i => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-2xl h-24 animate-pulse" />
            ))}
          </div>
        ) : reports.length === 0 ? (
          <div className="text-center py-24 border border-dashed border-white/10 rounded-2xl">
            <Globe className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No reports yet</h3>
            <p className="text-slate-400 mb-6 text-sm">Analyze your first business to get started</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" /> Analyze a business
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {reports.map(report => (
              <Link key={report.id} href={`/report/${report.id}`}>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/8 transition-colors group">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
                        <Globe className="w-5 h-5 text-purple-400" />
                      </div>
                      <div>
                        <div className="font-medium">{report.input_data?.companyUrl}</div>
                        <div className="text-sm text-slate-400 flex items-center gap-2 mt-0.5">
                          <Clock className="w-3 h-3" />
                          {timeAgo(report.created_at)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {report.overall_score != null && (
                        <div className="text-right">
                          <div className={`text-xl font-bold ${scoreColor(report.overall_score)}`}>
                            {report.overall_score}
                          </div>
                          <div className="text-xs text-slate-500">{scoreLabel(report.overall_score)}</div>
                        </div>
                      )}
                      <ArrowRight className="w-5 h-5 text-slate-600 group-hover:text-slate-300 transition-colors" />
                    </div>
                  </div>
                  {report.executive_summary && (
                    <p className="text-sm text-slate-400 mt-3 line-clamp-1">{report.executive_summary}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Upgrade prompt for free users */}
        <div className="mt-8 bg-purple-500/10 border border-purple-500/20 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-purple-200 mb-1">Upgrade to Pro</h3>
              <p className="text-sm text-purple-300/70">Get unlimited reports, all 5 modules, PDF export, and social media analysis.</p>
            </div>
            <a
              href="/pricing"
              className="flex-shrink-0 bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2"
            >
              Upgrade <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
