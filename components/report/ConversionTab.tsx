import type { Issue } from '@/types'
import { AlertTriangle, ArrowRight, Clock } from 'lucide-react'
import { severityColor, severityDot, effortBadge } from '@/lib/utils'

function IssueCard({ issue }: { issue: Issue }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/8 transition-colors">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 mt-0.5 ${severityDot(issue.severity)}`} />
          <h3 className="font-semibold text-white">{issue.title}</h3>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={`text-xs px-2.5 py-1 rounded-full border font-medium capitalize ${severityColor(issue.severity)}`}>
            {issue.severity}
          </span>
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${effortBadge(issue.effort)}`}>
            {issue.effort === 'quick-win' ? '⚡ Quick win' : issue.effort === 'complex' ? '🔨 Complex' : '📋 Medium'}
          </span>
        </div>
      </div>

      <p className="text-slate-400 text-sm leading-relaxed mb-4">{issue.description}</p>

      <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-3 mb-4">
        <div className="text-xs font-medium text-orange-300 mb-1">Business Impact</div>
        <p className="text-sm text-orange-200/80">{issue.impact}</p>
      </div>

      <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3">
        <div className="flex items-center gap-2 mb-1">
          <ArrowRight className="w-3.5 h-3.5 text-green-400" />
          <div className="text-xs font-medium text-green-300">The Fix</div>
        </div>
        <p className="text-sm text-green-200/80">{issue.fix}</p>
      </div>
    </div>
  )
}

export default function ConversionTab({ issues }: { issues: Issue[] }) {
  if (!issues.length) return (
    <div className="text-center py-16 text-slate-400">
      <AlertTriangle className="w-8 h-8 mx-auto mb-3 opacity-40" />
      <p>No conversion issues found</p>
    </div>
  )

  const critical = issues.filter(i => i.severity === 'critical')
  const high = issues.filter(i => i.severity === 'high')
  const rest = issues.filter(i => i.severity !== 'critical' && i.severity !== 'high')
  const quickWins = issues.filter(i => i.effort === 'quick-win')

  return (
    <div>
      {quickWins.length > 0 && (
        <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 mb-6">
          <div className="flex items-center gap-2 text-green-300 font-medium text-sm mb-1">
            <Clock className="w-4 h-4" />
            {quickWins.length} quick win{quickWins.length !== 1 ? 's' : ''} identified
          </div>
          <p className="text-green-200/70 text-sm">
            {quickWins.map(i => i.title).join(' · ')}
          </p>
        </div>
      )}

      {critical.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-medium text-red-400 mb-3">🚨 Critical — Fix immediately</h3>
          <div className="grid gap-4">{critical.map(i => <IssueCard key={i.id} issue={i} />)}</div>
        </div>
      )}

      {high.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-medium text-orange-400 mb-3">⚠️ High priority</h3>
          <div className="grid gap-4">{high.map(i => <IssueCard key={i.id} issue={i} />)}</div>
        </div>
      )}

      {rest.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-slate-400 mb-3">Medium & Low priority</h3>
          <div className="grid gap-4">{rest.map(i => <IssueCard key={i.id} issue={i} />)}</div>
        </div>
      )}
    </div>
  )
}
