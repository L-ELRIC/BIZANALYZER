import type { Opportunity } from '@/types'
import { Bot, Clock, ChevronRight, Sparkles } from 'lucide-react'
import { difficultyColor } from '@/lib/utils'

function OpportunityCard({ opp }: { opp: Opportunity }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/8 transition-colors">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-purple-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>
          <div>
            <h3 className="font-semibold text-white">{opp.title}</h3>
            {opp.tool && (
              <span className="text-xs text-purple-400 font-medium">via {opp.tool}</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0 text-sm">
          <Clock className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-slate-400">{opp.timeToImplement}</span>
          <span className={`font-medium capitalize ${difficultyColor(opp.difficulty)}`}>
            • {opp.difficulty}
          </span>
        </div>
      </div>

      <p className="text-slate-400 text-sm leading-relaxed mb-4">{opp.description}</p>

      {opp.potentialImpact && (
        <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-3 mb-4">
          <div className="text-xs font-medium text-purple-300 mb-1">Potential Impact</div>
          <p className="text-sm text-purple-200/80">{opp.potentialImpact}</p>
        </div>
      )}

      {opp.implementationSteps?.length > 0 && (
        <div>
          <div className="text-xs font-medium text-slate-400 mb-2">Implementation Steps</div>
          <ol className="space-y-1.5">
            {opp.implementationSteps.map((step, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-400">
                <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-xs flex-shrink-0 mt-0.5">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}

export default function AiOpportunitiesTab({ opportunities }: { opportunities: Opportunity[] }) {
  if (!opportunities.length) return (
    <div className="text-center py-16 text-slate-400">
      <Bot className="w-8 h-8 mx-auto mb-3 opacity-40" />
      <p>No AI opportunities identified</p>
    </div>
  )

  const easy = opportunities.filter(o => o.difficulty === 'easy')
  const medium = opportunities.filter(o => o.difficulty === 'medium')
  const hard = opportunities.filter(o => o.difficulty === 'hard')

  return (
    <div>
      <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4 mb-6">
        <p className="text-purple-200/80 text-sm">
          Found <strong className="text-purple-300">{opportunities.length} AI integration opportunities</strong> for this business.
          Start with the easy ones for quick ROI.
        </p>
      </div>

      {easy.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-medium text-green-400 mb-3">✅ Easy — Implement this week</h3>
          <div className="grid gap-4">{easy.map(o => <OpportunityCard key={o.id} opp={o} />)}</div>
        </div>
      )}
      {medium.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-medium text-yellow-400 mb-3">📋 Medium — Plan for next sprint</h3>
          <div className="grid gap-4">{medium.map(o => <OpportunityCard key={o.id} opp={o} />)}</div>
        </div>
      )}
      {hard.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-red-400 mb-3">🔨 Complex — Long-term roadmap</h3>
          <div className="grid gap-4">{hard.map(o => <OpportunityCard key={o.id} opp={o} />)}</div>
        </div>
      )}
    </div>
  )
}
