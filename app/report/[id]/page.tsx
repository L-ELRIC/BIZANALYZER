'use client'
import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { ArrowLeft, Globe, TrendingUp, Bot, Workflow, Paintbrush, Zap, AlertCircle, CheckCircle, Download, Share2, BarChart3 } from 'lucide-react'
import Link from 'next/link'
import type { AnalysisReport } from '@/types'
import { scoreColor, scoreLabel } from '@/lib/utils'
import ConversionTab from '@/components/report/ConversionTab'
import AiOpportunitiesTab from '@/components/report/AiOpportunitiesTab'
import { WorkflowTab } from '@/components/report/WorkflowTab'
import RedesignTab from '@/components/report/RedesignTab'
import AutomationTab from '@/components/report/AutomationTab'

const TABS = [
  { id: 'conversion', label: 'Conversion Issues', icon: TrendingUp, color: 'text-red-400' },
  { id: 'ai', label: 'AI Opportunities', icon: Bot, color: 'text-purple-400' },
  { id: 'workflow', label: 'Workflow Gaps', icon: Workflow, color: 'text-orange-400' },
  { id: 'redesign', label: 'Redesign Concepts', icon: Paintbrush, color: 'text-green-400' },
  { id: 'automation', label: 'Automation Ideas', icon: Zap, color: 'text-blue-400' },
]

const STAGES = [
  'Scraping your website...',
  'Analyzing conversion funnel...',
  'Identifying AI opportunities...',
  'Mapping workflow inefficiencies...',
  'Generating redesign concepts...',
  'Building automation playbook...',
  'Compiling your report...',
]

function LoadingState({ url }: { url?: string }) {
  const [stageIdx, setStageIdx] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setStageIdx(i => Math.min(i + 1, STAGES.length - 1))
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
      <div className="max-w-md mx-auto text-center px-6">
        <div className="relative w-20 h-20 mx-auto mb-8">
          <div className="absolute inset-0 rounded-full border-2 border-purple-500/20" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-purple-500 animate-spin" />
          <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-purple-400/50 animate-spin" style={{ animationDuration: '1.5s', animationDirection: 'reverse' }} />
          <div className="absolute inset-0 flex items-center justify-center">
            <BarChart3 className="w-7 h-7 text-purple-400" />
          </div>
        </div>

        {url && (
          <div className="flex items-center justify-center gap-2 text-sm text-slate-400 mb-6">
            <Globe className="w-4 h-4" />
            <span>{url}</span>
          </div>
        )}

        <h2 className="text-2xl font-bold mb-3">Analyzing your business</h2>
        <p className="text-slate-400 text-sm mb-8">
          Running 5 AI modules in parallel. This takes about 30-60 seconds.
        </p>

        <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-left">
          {STAGES.map((stage, i) => (
            <div key={i} className={`flex items-center gap-3 py-1.5 text-sm transition-all ${i <= stageIdx ? 'text-white' : 'text-slate-600'}`}>
              {i < stageIdx ? (
                <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
              ) : i === stageIdx ? (
                <div className="w-4 h-4 rounded-full border-2 border-purple-400 border-t-transparent animate-spin flex-shrink-0" />
              ) : (
                <div className="w-4 h-4 rounded-full border border-slate-600 flex-shrink-0" />
              )}
              {stage}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
      <div className="max-w-md mx-auto text-center px-6">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-3">Analysis failed</h2>
        <p className="text-slate-400 mb-6">{message}</p>
        <Link href="/" className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2.5 rounded-xl transition-colors inline-flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Try again
        </Link>
      </div>
    </div>
  )
}

export default function ReportPage() {
  const params = useParams()
  const reportId = params.id as string
  const [report, setReport] = useState<AnalysisReport | null>(null)
  const [status, setStatus] = useState<'loading' | 'processing' | 'analyzing' | 'complete' | 'error'>('loading')
  const [errorMsg, setErrorMsg] = useState('')
  const [activeTab, setActiveTab] = useState('conversion')
  const [copied, setCopied] = useState(false)

  const pollReport = useCallback(async () => {
    try {
      const res = await fetch(`/api/reports/${reportId}`)
      if (!res.ok) {
        if (res.status === 404) { setErrorMsg('Report not found'); setStatus('error'); return }
        throw new Error('Fetch failed')
      }
      const data = await res.json()

      if (data.status === 'complete') {
        setReport(data as AnalysisReport)
        setStatus('complete')
      } else if (data.status === 'error') {
        setErrorMsg(data.error || 'Analysis failed')
        setStatus('error')
      } else {
        setStatus(data.status || 'processing')
      }
    } catch {
      // Keep polling
    }
  }, [reportId])

  useEffect(() => {
    pollReport()
    const interval = setInterval(() => {
      if (status === 'complete' || status === 'error') return
      pollReport()
    }, 2000)
    return () => clearInterval(interval)
  }, [pollReport, status])

  function handleShare() {
    navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (status === 'error') return <ErrorState message={errorMsg} />
  if (status !== 'complete' || !report) {
    return <LoadingState url={report?.input?.companyUrl} />
  }

  const totalIssues = (report.conversionIssues?.length || 0) +
    (report.workflowInefficiencies?.length || 0)

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <header className="border-b border-white/10 px-6 py-4 sticky top-0 z-10 bg-slate-950/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-slate-400 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Globe className="w-4 h-4" />
              <span>{report.input?.companyUrl}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleShare}
              className="flex items-center gap-2 text-sm text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg transition-all"
            >
              <Share2 className="w-4 h-4" />
              {copied ? 'Copied!' : 'Share'}
            </button>
            <button className="flex items-center gap-2 text-sm text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg transition-all">
              <Download className="w-4 h-4" />
              Export PDF
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Score card */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex-1">
              <div className="text-sm text-slate-400 mb-1">Business Health Score</div>
              <div className={`text-5xl font-bold mb-1 ${scoreColor(report.overallScore || 50)}`}>
                {report.overallScore || 50}<span className="text-2xl text-slate-500">/100</span>
              </div>
              <div className="text-slate-300">{scoreLabel(report.overallScore || 50)}</div>
            </div>
            <div className="flex gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-400">{report.conversionIssues?.length || 0}</div>
                <div className="text-xs text-slate-400">Issues found</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-400">{report.aiOpportunities?.length || 0}</div>
                <div className="text-xs text-slate-400">AI opportunities</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400">{report.automationIdeas?.length || 0}</div>
                <div className="text-xs text-slate-400">Automations</div>
              </div>
            </div>
          </div>
          {report.executiveSummary && (
            <div className="mt-4 pt-4 border-t border-white/10">
              <p className="text-slate-300 text-sm leading-relaxed">{report.executiveSummary}</p>
            </div>
          )}
        </div>

        {/* Site summary */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Has Pricing Page', value: report.scraped?.hasPricing },
            { label: 'Has Contact Form', value: report.scraped?.hasContactForm },
            { label: 'Has Testimonials', value: report.scraped?.hasTestimonials },
            { label: 'Has Live Chat', value: report.scraped?.hasChatWidget },
          ].map((item, i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-3">
              {item.value ? (
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              )}
              <span className="text-sm text-slate-300">{item.label}</span>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="border-b border-white/10 mb-8 overflow-x-auto">
          <div className="flex gap-1 min-w-max">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? `border-purple-500 ${tab.color}`
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div>
          {activeTab === 'conversion' && <ConversionTab issues={report.conversionIssues || []} />}
          {activeTab === 'ai' && <AiOpportunitiesTab opportunities={report.aiOpportunities || []} />}
          {activeTab === 'workflow' && <WorkflowTab inefficiencies={report.workflowInefficiencies || []} />}
          {activeTab === 'redesign' && <RedesignTab concepts={report.redesignConcepts || []} />}
          {activeTab === 'automation' && <AutomationTab ideas={report.automationIdeas || []} />}
        </div>
      </div>
    </div>
  )
}
