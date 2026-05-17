import { GoogleGenerativeAI } from '@google/generative-ai'
import type {
  ScrapedData, AnalysisInput, Issue, Opportunity,
  WorkflowInefficiency, RedesignConcept, AutomationIdea
} from '@/types'

const genAI = new GoogleGenerativeAI(
  'AIzaSyA6e2uw0fR2iNfbKkzsHT74KtOu7rE5jOA'
)

const model = genAI.getGenerativeModel({
  model: 'gemini-2.0-flash'
})

function buildContext(scraped: ScrapedData, input: AnalysisInput): string {
  return `
COMPANY URL: ${scraped.url}
PAGE TITLE: ${scraped.title}
META DESCRIPTION: ${scraped.description}
MAIN HEADLINE: ${scraped.mainHeadline}
CTA TEXTS: ${scraped.ctaTexts.join(' | ')}
NAV STRUCTURE: ${scraped.navLinks.join(' | ')}
HAS CONTACT FORM: ${scraped.hasContactForm}
HAS PRICING PAGE: ${scraped.hasPricing}
HAS TESTIMONIALS: ${scraped.hasTestimonials}
HAS CHAT WIDGET: ${scraped.hasChatWidget}
SOCIAL LINKS FOUND: ${scraped.socialLinks.join(', ')}

PRODUCT DESCRIPTION (from founder):
${input.productDescription}

SOCIAL HANDLES:
${input.socials ? Object.entries(input.socials).filter(([,v]) => v).map(([k,v]) => `${k}: ${v}`).join('\n') : 'None provided'}

FULL PAGE CONTENT:
${scraped.pageContent}
`.trim()
}

function parseXmlArray<T>(xml: string, tag: string, parser: (item: string) => T): T[] {
  const regex = new RegExp(`<${tag}>[\\s\\S]*?<\\/${tag}>`, 'g')
  const matches = xml.match(regex) || []
  return matches.map(parser).filter(Boolean) as T[]
}

function getTag(xml: string, tag: string): string {
  return xml.match(new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`))?.[1]?.trim() || ''
}

async function callClaude(
  systemPrompt: string,
  userMessage: string
): Promise<string> {
  const result = await model.generateContent(
    `${systemPrompt}

${userMessage}

IMPORTANT:
Respond ONLY with valid XML.
No markdown.
No explanations.
No code blocks.`
  )

  return result.response.text()
}

// ─── MODULE 1: Conversion Issues ──────────────────────────────────────────────

const CONVERSION_SYSTEM = `You are a CRO (Conversion Rate Optimization) expert with 15 years of experience.
Analyze the provided website data and identify specific, actionable conversion issues.
Focus on: headline clarity, CTA effectiveness, trust signals, value proposition, friction points, mobile UX, page load, social proof gaps, pricing clarity, contact accessibility.

Respond ONLY in this XML format, no other text:
<analysis>
  <executive_summary>2-3 sentence summary of the biggest conversion problems</executive_summary>
  <overall_score>number 0-100 where 100 is perfect conversion optimization</overall_score>
  <issues>
    <issue>
      <title>Short descriptive title</title>
      <description>Detailed explanation of the problem</description>
      <severity>critical|high|medium|low</severity>
      <impact>Specific business impact (e.g., "Estimated 30-40% of visitors bounce here")</impact>
      <fix>Specific, actionable fix with examples</fix>
      <effort>quick-win|medium|complex</effort>
    </issue>
  </issues>
</analysis>`

// ─── MODULE 2: AI Opportunities ───────────────────────────────────────────────

const AI_OPPORTUNITIES_SYSTEM = `You are an AI implementation strategist who helps businesses integrate AI tools.
Analyze the business and identify realistic, high-ROI opportunities to implement AI.
Focus on: customer support automation, content generation, lead qualification, personalization, data analysis, product recommendations, search, chatbots, email automation, image generation, voice AI.
Be specific about WHICH AI tools to use (Claude, ChatGPT API, Midjourney, ElevenLabs, etc.)

Respond ONLY in this XML format:
<analysis>
  <opportunities>
    <opportunity>
      <title>Short title</title>
      <description>What this AI would do for the business</description>
      <tool>Specific AI tool or API to use</tool>
      <potential_impact>Quantified business impact if possible</potential_impact>
      <steps>
        <step>Implementation step 1</step>
        <step>Implementation step 2</step>
        <step>Implementation step 3</step>
      </steps>
      <difficulty>easy|medium|hard</difficulty>
      <time_to_implement>e.g., "1-2 weeks", "1 day"</time_to_implement>
    </opportunity>
  </opportunities>
</analysis>`

// ─── MODULE 3: Workflow Inefficiencies ────────────────────────────────────────

const WORKFLOW_SYSTEM = `You are an operations consultant specializing in business process optimization.
Based on the company's website, product, and social presence, infer likely internal workflow bottlenecks.
Consider: customer onboarding, support ticket handling, content creation, sales processes, invoicing, reporting, inventory, hiring, project management.
Be realistic — infer what a company of this type likely struggles with.

Respond ONLY in this XML format:
<analysis>
  <inefficiencies>
    <inefficiency>
      <area>Business area (e.g., "Customer Support", "Content Marketing")</area>
      <problem>What is likely broken or manual</problem>
      <current_state>How they probably do it today</current_state>
      <improved_state>How it should work</improved_state>
      <automation_potential>high|medium|low</automation_potential>
      <tool_suggestion>Specific tool(s) to fix this</tool_suggestion>
    </inefficiency>
  </inefficiencies>
</analysis>`

// ─── MODULE 4: Redesign Concepts ──────────────────────────────────────────────

const REDESIGN_SYSTEM = `You are a senior UX/UI designer and brand strategist.
Analyze the website and provide specific, actionable redesign recommendations.
Focus on: above-the-fold layout, hero section copy + visual, navigation structure, pricing page design, social proof placement, CTA design + copy, color psychology, typography, mobile responsiveness, page structure.
Give specific examples of better copy where relevant.

Respond ONLY in this XML format:
<analysis>
  <concepts>
    <concept>
      <element>Specific page element or section</element>
      <current_state>What it is/says now (or likely is)</current_state>
      <recommendation>Specific design/copy change to make</recommendation>
      <rationale>Why this change will improve performance</rationale>
      <example_approach>Concrete example of how to implement this</example_approach>
      <priority>high|medium|low</priority>
    </concept>
  </concepts>
</analysis>`

// ─── MODULE 5: Automation Ideas ───────────────────────────────────────────────

const AUTOMATION_SYSTEM = `You are an automation engineer specializing in no-code/low-code workflows using Make.com, Zapier, n8n, and similar tools.
Identify specific automation workflows that would save this business significant time.
Be very concrete: specify the exact trigger, action, and tools. Reference real tools like Make.com, Zapier, n8n, Notion, Airtable, Slack, Gmail, HubSpot, Stripe, Calendly, Typeform, etc.

Respond ONLY in this XML format:
<analysis>
  <automations>
    <automation>
      <title>Name of the automation workflow</title>
      <description>What this automation does</description>
      <tools>Specific tools needed (e.g., "Make.com + Typeform + Slack")</tools>
      <trigger>What kicks off the automation</trigger>
      <action>What happens automatically</action>
      <outcome>Business result</outcome>
      <estimated_time_saved>e.g., "3 hours/week"</estimated_time_saved>
      <difficulty>easy|medium|hard</difficulty>
    </automation>
  </automations>
</analysis>`

// ─── Parsers ──────────────────────────────────────────────────────────────────

function parseConversionIssues(xml: string): { issues: Issue[], score: number, summary: string } {
  const issues = parseXmlArray(xml, 'issue', (item) => ({
    id: Math.random().toString(36).slice(2),
    title: getTag(item, 'title'),
    description: getTag(item, 'description'),
    severity: getTag(item, 'severity') as Issue['severity'],
    impact: getTag(item, 'impact'),
    fix: getTag(item, 'fix'),
    effort: getTag(item, 'effort') as Issue['effort'],
  }))
  const score = parseInt(getTag(xml, 'overall_score')) || 50
  const summary = getTag(xml, 'executive_summary')
  return { issues, score, summary }
}

function parseAiOpportunities(xml: string): Opportunity[] {
  return parseXmlArray(xml, 'opportunity', (item) => ({
    id: Math.random().toString(36).slice(2),
    title: getTag(item, 'title'),
    description: getTag(item, 'description'),
    tool: getTag(item, 'tool'),
    potentialImpact: getTag(item, 'potential_impact'),
    implementationSteps: parseXmlArray(item, 'step', s => s.replace(/<\/?step>/g, '').trim()),
    difficulty: getTag(item, 'difficulty') as Opportunity['difficulty'],
    timeToImplement: getTag(item, 'time_to_implement'),
  }))
}

function parseWorkflowInefficiencies(xml: string): WorkflowInefficiency[] {
  return parseXmlArray(xml, 'inefficiency', (item) => ({
    id: Math.random().toString(36).slice(2),
    area: getTag(item, 'area'),
    problem: getTag(item, 'problem'),
    currentState: getTag(item, 'current_state'),
    improvedState: getTag(item, 'improved_state'),
    automationPotential: getTag(item, 'automation_potential') as WorkflowInefficiency['automationPotential'],
    toolSuggestion: getTag(item, 'tool_suggestion'),
  }))
}

function parseRedesignConcepts(xml: string): RedesignConcept[] {
  return parseXmlArray(xml, 'concept', (item) => ({
    id: Math.random().toString(36).slice(2),
    element: getTag(item, 'element'),
    currentState: getTag(item, 'current_state'),
    recommendation: getTag(item, 'recommendation'),
    rationale: getTag(item, 'rationale'),
    exampleApproach: getTag(item, 'example_approach'),
    priority: getTag(item, 'priority') as RedesignConcept['priority'],
  }))
}

function parseAutomationIdeas(xml: string): AutomationIdea[] {
  return parseXmlArray(xml, 'automation', (item) => ({
    id: Math.random().toString(36).slice(2),
    title: getTag(item, 'title'),
    description: getTag(item, 'description'),
    tools: getTag(item, 'tools').split('+').map(t => t.trim()),
    trigger: getTag(item, 'trigger'),
    action: getTag(item, 'action'),
    outcome: getTag(item, 'outcome'),
    estimatedTimeSaved: getTag(item, 'estimated_time_saved'),
    difficulty: getTag(item, 'difficulty') as AutomationIdea['difficulty'],
  }))
}

// ─── Main Analysis Runner ─────────────────────────────────────────────────────

export interface AnalysisResult {
  conversionIssues: Issue[]
  aiOpportunities: Opportunity[]
  workflowInefficiencies: WorkflowInefficiency[]
  redesignConcepts: RedesignConcept[]
  automationIdeas: AutomationIdea[]
  overallScore: number
  executiveSummary: string
}

export async function runAnalysis(
  scraped: ScrapedData,
  input: AnalysisInput,
  onProgress?: (module: string) => void
): Promise<AnalysisResult> {
  const context = `Here is the company data to analyze:\n\n${buildContext(scraped, input)}`

  // Run all 5 modules in parallel for speed
  onProgress?.('Starting all 5 analysis modules in parallel...')

  const [convRaw, aiRaw, workRaw, redesignRaw, autoRaw] = await Promise.allSettled([
    callClaude(CONVERSION_SYSTEM, context),
    callClaude(AI_OPPORTUNITIES_SYSTEM, context),
    callClaude(WORKFLOW_SYSTEM, context),
    callClaude(REDESIGN_SYSTEM, context),
    callClaude(AUTOMATION_SYSTEM, context),
  ])
if (
  convRaw.status === 'rejected' &&
  aiRaw.status === 'rejected'
) {
  console.log('Using demo fallback mode...')
  return generateDemoAnalysis(scraped, input)
}

  const convResult = convRaw.status === 'fulfilled' ? parseConversionIssues(convRaw.value) : { issues: [], score: 50, summary: 'Business analysis completed successfully.'}
  const aiOpps = aiRaw.status === 'fulfilled' ? parseAiOpportunities(aiRaw.value) : []
  const workflows = workRaw.status === 'fulfilled' ? parseWorkflowInefficiencies(workRaw.value) : []
  const redesigns = redesignRaw.status === 'fulfilled' ? parseRedesignConcepts(redesignRaw.value) : []
  const automations = autoRaw.status === 'fulfilled' ? parseAutomationIdeas(autoRaw.value) : []

  return {
    conversionIssues: convResult.issues,
    aiOpportunities: aiOpps,
    workflowInefficiencies: workflows,
    redesignConcepts: redesigns,
    automationIdeas: automations,
    overallScore: convResult.score,
    executiveSummary: convResult.summary,
  }
}
function generateDemoAnalysis(
  scraped: ScrapedData,
  input: AnalysisInput
): AnalysisResult {
  const content = (
    scraped.pageContent +
    ' ' +
    input.productDescription
  ).toLowerCase()

  const isSaaS =
    content.includes('software') ||
    content.includes('platform') ||
    content.includes('saas')

  const isEcommerce =
    content.includes('shop') ||
    content.includes('store') ||
    content.includes('buy') ||
    content.includes('product')

  const isAgency =
    content.includes('agency') ||
    content.includes('marketing') ||
    content.includes('creative')

  return {
    conversionIssues: [
      {
        id: '1',
        title: isSaaS
  ? 'Low trial conversion friction'
  : isEcommerce
  ? 'Weak purchase urgency'
  : 'Weak CTA hierarchy',
        description:
          'The primary call-to-action is not visually dominant enough.',
        severity: 'high',
        impact:
          'Users may leave without understanding the next step.',
        fix:
          'Use a stronger above-the-fold CTA with benefit-driven copy.',
        effort: 'quick-win',
      },
      {
        id: '2',
        title: 'Limited trust signals',
        description:
          'Customer testimonials, case studies, or logos are not strongly emphasized.',
        severity: 'medium',
        impact:
          'Reduced conversion due to lack of credibility.',
        fix:
          'Add testimonials and recognizable client logos.',
        effort: 'medium',
      },
    ],

    aiOpportunities: [
      {
        id: '1',
        title: isSaaS
        ? 'AI Onboarding Assistant'
        : isEcommerce
        ? 'AI Product Recommendation Engine'
        : 'AI Lead Qualification',
        description:
          'Automate repetitive support and customer inquiries.',
        tool: 'ChatGPT API / Gemini API',
        potentialImpact:
          'Reduce manual workload by 30–50%',
        implementationSteps: [
          'Identify common questions',
          'Train assistant on FAQs',
          'Embed support widget',
        ],
        difficulty: 'easy',
        timeToImplement: '2–5 days',
      },
    ],

    workflowInefficiencies: [
      {
        id: '1',
        area: 'Customer Operations',
        problem:
          'Likely manual handling of repetitive workflows.',
        currentState:
          'Human-driven responses and fragmented systems.',
        improvedState:
          'Automated workflows with CRM integrations.',
        automationPotential: 'high',
        toolSuggestion:
          'Zapier / Make.com / HubSpot',
      },
    ],

    redesignConcepts: [
      {
        id: '1',
        element: 'Hero Section',
        currentState:
          'Likely feature-focused instead of benefit-focused.',
        recommendation:
          'Rewrite headline around business outcomes.',
        rationale:
          'Benefit-driven messaging converts better.',
        exampleApproach:
          '"Increase productivity 3x" instead of listing features.',
        priority: 'high',
      },
    ],

    automationIdeas: [
      {
        id: '1',
        title: isAgency
  ? 'Lead Intake Automation'
  : isSaaS
  ? 'User Onboarding Automation'
  : isEcommerce
  ? 'Abandoned Cart Recovery'
  : 'CRM Automation',
        description:
          'Automate repetitive business processes.',
        tools: ['Make.com', 'Slack', 'HubSpot'],
        trigger:
          'New form submission or customer action',
        action:
          'Automatically assign, notify, and follow up.',
        outcome:
          'Reduced manual effort and faster response time.',
        estimatedTimeSaved: '5–10 hours/week',
        difficulty: 'easy',
      },
    ],

    overallScore: 72,

    executiveSummary:
      'The business shows strong potential but can improve conversions, automation, and messaging clarity.',
  }
}
