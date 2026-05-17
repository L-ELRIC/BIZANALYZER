// Core analysis types

export type SeverityLevel = 'critical' | 'high' | 'medium' | 'low'
export type ModuleStatus = 'pending' | 'running' | 'done' | 'error'

export interface AnalysisInput {
  companyUrl: string
  productDescription: string
  socials?: {
    twitter?: string
    linkedin?: string
    instagram?: string
    tiktok?: string
  }
}

export interface Issue {
  id: string
  title: string
  description: string
  severity: SeverityLevel
  impact: string
  fix: string
  effort: 'quick-win' | 'medium' | 'complex'
}

export interface Opportunity {
  id: string
  title: string
  description: string
  tool?: string
  potentialImpact: string
  implementationSteps: string[]
  difficulty: 'easy' | 'medium' | 'hard'
  timeToImplement: string
}

export interface WorkflowInefficiency {
  id: string
  area: string
  problem: string
  currentState: string
  improvedState: string
  automationPotential: 'high' | 'medium' | 'low'
  toolSuggestion: string
}

export interface RedesignConcept {
  id: string
  element: string
  currentState: string
  recommendation: string
  rationale: string
  exampleApproach: string
  priority: 'high' | 'medium' | 'low'
}

export interface AutomationIdea {
  id: string
  title: string
  description: string
  tools: string[]
  trigger: string
  action: string
  outcome: string
  estimatedTimeSaved: string
  difficulty: 'easy' | 'medium' | 'hard'
}

export interface ScrapedData {
  url: string
  title: string
  description: string
  mainHeadline: string
  ctaTexts: string[]
  navLinks: string[]
  pageContent: string
  hasContactForm: boolean
  hasPricing: boolean
  hasTestimonials: boolean
  hasChatWidget: boolean
  loadTime?: number
  socialLinks: string[]
}

export interface AnalysisReport {
  id: string
  createdAt: string
  input: AnalysisInput
  scraped: ScrapedData
  conversionIssues: Issue[]
  aiOpportunities: Opportunity[]
  workflowInefficiencies: WorkflowInefficiency[]
  redesignConcepts: RedesignConcept[]
  automationIdeas: AutomationIdea[]
  overallScore: number
  executiveSummary: string
  status: 'complete' | 'partial' | 'error'
}

export interface AnalysisProgress {
  reportId: string
  stage: string
  modules: {
    scraping: ModuleStatus
    conversion: ModuleStatus
    aiOpportunities: ModuleStatus
    workflows: ModuleStatus
    redesign: ModuleStatus
    automation: ModuleStatus
  }
  percentComplete: number
}

export interface User {
  id: string
  email: string
  name?: string
  plan: 'free' | 'pro' | 'agency'
  reportsUsed: number
  reportsLimit: number
  stripeCustomerId?: string
}
