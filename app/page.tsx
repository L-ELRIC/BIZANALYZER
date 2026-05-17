'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Zap, TrendingUp, Workflow, Paintbrush, Bot, CheckCircle, Star, Globe, BarChart3 } from 'lucide-react'

const MODULES = [
  { icon: TrendingUp, label: 'Conversion Issues', color: 'text-red-500', bg: 'bg-red-50', desc: 'Find exactly what\'s killing your conversions' },
  { icon: Bot, label: 'AI Opportunities', color: 'text-purple-500', bg: 'bg-purple-50', desc: 'Where AI can 10x your operations' },
  { icon: Workflow, label: 'Workflow Gaps', color: 'text-orange-500', bg: 'bg-orange-50', desc: 'Manual processes draining your team' },
  { icon: Paintbrush, label: 'Redesign Concepts', color: 'text-green-500', bg: 'bg-green-50', desc: 'Specific UI/copy changes to make' },
  { icon: Zap, label: 'Automation Ideas', color: 'text-blue-500', bg: 'bg-blue-50', desc: 'Save 10+ hours/week with automations' },
]

const EXAMPLES = [
  { url: 'stripe.com', tag: 'Fintech' },
  { url: 'notion.so', tag: 'SaaS' },
  { url: 'shopify.com', tag: 'E-commerce' },
]

export default function HomePage() {
  const router = useRouter()
  const [url, setUrl] = useState('')
  const [product, setProduct] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault()
    if (!url.trim() || !product.trim()) {
      setError('Please fill in both fields')
      return
    }
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyUrl: url, productDescription: product }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Analysis failed')
      router.push(`/report/${data.reportId}`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Nav */}
      <nav className="border-b border-white/10 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-purple-400" />
            <span className="text-lg font-semibold">BizAnalyzer</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-slate-400">
            <a href="/dashboard" className="hover:text-white transition-colors">Dashboard</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="/auth/login" className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-1.5 rounded-lg transition-colors">
              Sign in
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 pt-24 pb-16 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-1.5 text-sm text-purple-300 mb-8">
            <Zap className="w-3.5 h-3.5" />
            AI-powered business audit in under 60 seconds
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
            Find what&apos;s breaking
            <br />
            <span className="gradient-text">your business.</span>
          </h1>

          <p className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed">
            Drop in your company URL. Get an instant AI audit covering conversion issues,
            AI opportunities, workflow gaps, redesign concepts, and automation ideas.
          </p>

          {/* Main form */}
          <form onSubmit={handleAnalyze} className="max-w-2xl mx-auto">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-2 text-left flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5" /> Company URL
                  </label>
                  <input
                    type="text"
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                    placeholder="yourcompany.com"
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2 text-left">
                    What does your business do? (1-3 sentences)
                  </label>
                  <textarea
                    value={product}
                    onChange={e => setProduct(e.target.value)}
                    placeholder="We sell project management software for remote teams. Our main customers are startups. We charge $29/month."
                    rows={3}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all resize-none"
                  />
                </div>

                {error && (
                  <p className="text-red-400 text-sm">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 text-base"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Analyzing your business...
                    </>
                  ) : (
                    <>
                      Analyze my business <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <p className="text-xs text-slate-500 text-center">
                  Free • No signup required for first report • Results in ~30s
                </p>
              </div>
            </div>
          </form>

          {/* Quick examples */}
          <div className="mt-6 flex items-center justify-center gap-3 flex-wrap">
            <span className="text-xs text-slate-500">Try with:</span>
            {EXAMPLES.map(ex => (
              <button
                key={ex.url}
                onClick={() => setUrl(ex.url)}
                className="text-xs bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-3 py-1.5 text-slate-300 transition-colors"
              >
                {ex.url} <span className="text-slate-500">• {ex.tag}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Modules showcase */}
      <section className="px-6 py-16">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">5 modules. One complete picture.</h2>
          <p className="text-slate-400 text-center mb-12">Every analysis runs 5 specialized AI models in parallel</p>
          <div className="grid md:grid-cols-5 gap-4">
            {MODULES.map((mod, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/8 transition-colors">
                <div className={`w-10 h-10 ${mod.bg} rounded-xl flex items-center justify-center mb-4`}>
                  <mod.icon className={`w-5 h-5 ${mod.color}`} />
                </div>
                <h3 className="font-semibold text-sm mb-2">{mod.label}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{mod.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">How it works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Enter your URL', desc: 'Paste your company URL and describe your product in a sentence or two.' },
              { step: '02', title: 'AI scrapes & analyzes', desc: 'We scrape your site, socials, and run 5 parallel AI analysis modules.' },
              { step: '03', title: 'Get your report', desc: 'Receive a detailed, actionable report with prioritized recommendations.' },
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className="text-5xl font-bold text-white/10 mb-4">{item.step}</div>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="px-6 py-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Simple pricing</h2>
          <p className="text-slate-400 text-center mb-12">Start free. Upgrade when you need more.</p>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: 'Free', price: '$0', period: 'forever',
                features: ['1 report total', '3 of 5 modules', 'Basic recommendations', 'Shareable link'],
                cta: 'Start free', highlight: false
              },
              {
                name: 'Pro', price: '$29', period: '/month',
                features: ['Unlimited reports', 'All 5 modules', 'PDF export', 'Social media analysis', 'Historical diff view', 'Priority queue'],
                cta: 'Start Pro', highlight: true
              },
              {
                name: 'Agency', price: '$99', period: '/month',
                features: ['Everything in Pro', 'White-label reports', 'Client dashboard', 'Bulk analysis', 'API access', 'Custom branding'],
                cta: 'Start Agency', highlight: false
              },
            ].map((plan, i) => (
              <div key={i} className={`rounded-2xl p-6 border ${plan.highlight ? 'bg-purple-600/20 border-purple-500/50' : 'bg-white/5 border-white/10'}`}>
                {plan.highlight && <div className="text-xs text-purple-300 font-medium mb-3">MOST POPULAR</div>}
                <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  <span className="text-slate-400 text-sm">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-slate-300">
                      <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <a
                  href="/auth/login"
                  className={`block text-center py-2.5 rounded-xl font-medium transition-colors text-sm ${
                    plan.highlight
                      ? 'bg-purple-600 hover:bg-purple-500 text-white'
                      : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
                >
                  {plan.cta}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-400">
            <BarChart3 className="w-5 h-5" />
            <span>BizAnalyzer</span>
          </div>
          <p className="text-slate-500 text-sm">© {new Date().getFullYear()} BizAnalyzer. Built with AI.</p>
          <div className="flex gap-6 text-sm text-slate-400">
            <a href="/privacy" className="hover:text-white transition-colors">Privacy</a>
            <a href="/terms" className="hover:text-white transition-colors">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
