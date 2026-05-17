import type { WorkflowInefficiency, RedesignConcept, AutomationIdea } from '@/types'
import { Workflow, ArrowRight, TrendingUp, AlertTriangle, Paintbrush, Zap, Clock, Wrench } from 'lucide-react'

// ─── Workflow Tab ─────────────────────────────────────────────────────────────

function potentialColor(potential: string) {
  if (potential === 'high') return 'text-red-400 bg-red-500/10 border-red-500/20'
  if (potential === 'medium') return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20'
  return 'text-blue-400 bg-blue-500/10 border-blue-500/20'
}

export function WorkflowTab({ inefficiencies }: { inefficiencies: WorkflowInefficiency[] }) {
  if (!inefficiencies.length) return (
    <div className="text-center py-16 text-slate-400">
      <Workflow className="w-8 h-8 mx-auto mb-3 opacity-40" />
      <p>No workflow inefficiencies identified</p>
    </div>
  )

  return (
    <div className="grid gap-4">
      {inefficiencies.map(item => (
        <div key={item.id} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/8 transition-colors">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <div className="text-xs text-orange-400 font-medium mb-1 uppercase tracking-wide">{item.area}</div>
              <h3 className="font-semibold text-white">{item.problem}</h3>
            </div>
            <span className={`text-xs px-2.5 py-1 rounded-full border font-medium capitalize flex-shrink-0 ${potentialColor(item.automationPotential)}`}>
              {item.automationPotential} potential
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3">
              <div className="text-xs font-medium text-red-300 mb-2">Current state</div>
              <p className="text-sm text-red-200/70">{item.currentState}</p>
            </div>
            <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3">
              <div className="text-xs font-medium text-green-300 mb-2">Improved state</div>
              <p className="text-sm text-green-200/70">{item.improvedState}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Wrench className="w-4 h-4 text-slate-400" />
            <span className="text-slate-400">Suggested tool: </span>
            <span className="text-purple-300 font-medium">{item.toolSuggestion}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Redesign Tab ─────────────────────────────────────────────────────────────

export function RedesignTab({ concepts }: { concepts: RedesignConcept[] }) {
  if (!concepts.length) return (
    <div className="text-center py-16 text-slate-400">
      <Paintbrush className="w-8 h-8 mx-auto mb-3 opacity-40" />
      <p>No redesign concepts generated</p>
    </div>
  )

  const high = concepts.filter(c => c.priority === 'high')
  const rest = concepts.filter(c => c.priority !== 'high')

  return (
    <div>
      {high.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-medium text-green-400 mb-3">🔥 High priority changes</h3>
          <div className="grid gap-4">
            {high.map(c => (
              <div key={c.id} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/8 transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                    <Paintbrush className="w-4 h-4 text-green-400" />
                  </div>
                  <h3 className="font-semibold text-white">{c.element}</h3>
                </div>

                <div className="grid md:grid-cols-2 gap-3 mb-4">
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                    <div className="text-xs font-medium text-red-300 mb-1">Current</div>
                    <p className="text-sm text-slate-400">{c.currentState}</p>
                  </div>
                  <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3">
                    <div className="text-xs font-medium text-green-300 mb-1">Recommendation</div>
                    <p className="text-sm text-slate-300">{c.recommendation}</p>
                  </div>
                </div>

                <p className="text-sm text-slate-400 mb-3">{c.rationale}</p>

                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3">
                  <div className="text-xs font-medium text-blue-300 mb-1">Example approach</div>
                  <p className="text-sm text-blue-200/80 font-mono leading-relaxed">{c.exampleApproach}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {rest.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-slate-400 mb-3">Other improvements</h3>
          <div className="grid gap-4">
            {rest.map(c => (
              <div key={c.id} className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/8 transition-colors">
                <h3 className="font-medium text-white mb-2">{c.element}</h3>
                <p className="text-sm text-slate-400 mb-3">{c.recommendation}</p>
                <div className="bg-white/5 rounded-lg p-3">
                  <p className="text-xs text-slate-500 font-mono">{c.exampleApproach}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Automation Tab ───────────────────────────────────────────────────────────

export function AutomationTab({ ideas }: { ideas: AutomationIdea[] }) {
  if (!ideas.length) return (
    <div className="text-center py-16 text-slate-400">
      <Zap className="w-8 h-8 mx-auto mb-3 opacity-40" />
      <p>No automation ideas generated</p>
    </div>
  )

  const totalTimeSaved = ideas
    .map(i => i.estimatedTimeSaved)
    .filter(t => t.includes('hour'))
    .map(t => parseFloat(t) || 0)
    .reduce((a, b) => a + b, 0)

  return (
    <div>
      {totalTimeSaved > 0 && (
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-6">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-blue-400" />
            <div>
              <div className="font-medium text-blue-300">Potential time savings</div>
              <div className="text-sm text-blue-200/70">~{Math.round(totalTimeSaved)} hours/week recoverable with these automations</div>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4">
        {ideas.map(idea => (
          <div key={idea.id} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/8 transition-colors">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-blue-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Zap className="w-4 h-4 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{idea.title}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    {idea.tools?.map(t => (
                      <span key={t} className="text-xs bg-white/10 text-slate-300 px-2 py-0.5 rounded">{t}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-sm font-medium text-green-400">{idea.estimatedTimeSaved}</div>
                <div className="text-xs text-slate-500">saved</div>
              </div>
            </div>

            <p className="text-slate-400 text-sm mb-4">{idea.description}</p>

            <div className="grid md:grid-cols-3 gap-3">
              <div className="bg-white/5 rounded-xl p-3">
                <div className="text-xs font-medium text-slate-400 mb-1">Trigger</div>
                <p className="text-sm text-slate-300">{idea.trigger}</p>
              </div>
              <div className="bg-white/5 rounded-xl p-3">
                <div className="text-xs font-medium text-slate-400 mb-1">Action</div>
                <p className="text-sm text-slate-300">{idea.action}</p>
              </div>
              <div className="bg-green-500/10 rounded-xl p-3">
                <div className="text-xs font-medium text-green-400 mb-1">Outcome</div>
                <p className="text-sm text-green-200/80">{idea.outcome}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
