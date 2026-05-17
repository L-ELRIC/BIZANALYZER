# BizAnalyzer 🔍

**AI-powered business intelligence. Drop in a URL, get a full strategic audit.**

Input a company URL + socials + product description → get 5 AI-powered analysis modules:
- 🔴 **Conversion Issues** — What's killing your conversion rate
- 🤖 **AI Opportunities** — Where to plug in AI tools for 10x ROI
- ⚙️ **Workflow Inefficiencies** — Manual bottlenecks draining your team
- 🎨 **Redesign Concepts** — Specific UI/copy changes with examples
- ⚡ **Automation Ideas** — Exact workflows + tools to save hours/week

## Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 14 (App Router) + Tailwind CSS |
| AI Engine | Anthropic Claude API (5 parallel calls) |
| Scraping | Jina Reader (free) + Firecrawl (optional) |
| Database | Supabase (Postgres + Auth) |
| Payments | Stripe |
| Deploy | Vercel |

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/bizanalyzer
cd bizanalyzer
npm install
```

### 2. Environment Variables

```bash
cp .env.local.example .env.local
```

Fill in `.env.local`:

```env
# Required
ANTHROPIC_API_KEY=sk-ant-...          # Get from console.anthropic.com
NEXT_PUBLIC_SUPABASE_URL=...           # Your Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=...      # Supabase anon key
SUPABASE_SERVICE_ROLE_KEY=...          # Supabase service role key (secret!)

# Optional but recommended
FIRECRAWL_API_KEY=fc-...               # Better scraping (firecrawl.dev)

# For payments (Stripe)
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRO_PRICE_ID=price_...
```

### 3. Set up Database

1. Create a [Supabase](https://supabase.com) project
2. Go to SQL Editor → New Query
3. Paste contents of `supabase-schema.sql` and run it

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 5. Deploy to Vercel

```bash
npx vercel
```

Add all env vars in Vercel dashboard.

---

## How It Works

### Analysis Pipeline

```
User Input (URL + product)
    ↓
Scraper (Jina Reader / Firecrawl)
    ↓ extracts: headline, CTAs, nav, content
5 Parallel Claude API Calls
    ├── Conversion Issues analysis
    ├── AI Opportunities analysis  
    ├── Workflow Inefficiencies analysis
    ├── Redesign Concepts analysis
    └── Automation Ideas analysis
    ↓
Parse XML responses
    ↓
Structured Report (JSON)
    ↓
Beautiful Report UI
```

### Pricing

| Plan | Price | Reports | Modules |
|------|-------|---------|---------|
| Free | $0 | 1 total | 3 of 5 |
| Pro | $29/mo | Unlimited | All 5 |
| Agency | $99/mo | Unlimited | All 5 + White label |

---

## Project Structure

```
bizanalyzer/
├── app/
│   ├── page.tsx              # Landing page
│   ├── dashboard/page.tsx    # User dashboard
│   ├── report/[id]/page.tsx  # Report viewer
│   ├── auth/login/page.tsx   # Auth page
│   └── api/
│       ├── analyze/route.ts  # Main analysis endpoint
│       ├── reports/[id]/     # Report status polling
│       └── webhooks/stripe/  # Stripe webhooks
├── components/
│   └── report/
│       ├── ConversionTab.tsx
│       ├── AiOpportunitiesTab.tsx
│       ├── WorkflowTab.tsx
│       ├── RedesignTab.tsx
│       └── AutomationTab.tsx
├── lib/
│   ├── ai.ts                 # Claude API + 5 prompts
│   ├── scraper.ts            # Web scraping logic
│   ├── db.ts                 # Supabase helpers
│   └── utils.ts              # Utilities
├── types/
│   └── index.ts              # TypeScript types
├── supabase-schema.sql       # DB schema
└── .env.local.example        # Env template
```

---

## Scraping Strategy

The app uses a 3-tier scraping approach:
1. **Firecrawl** (if API key set) — best quality, handles JS-heavy sites
2. **Jina Reader** (free, no API key) — `r.jina.ai/YOUR_URL` — great fallback  
3. **Direct fetch** — last resort for simple HTML sites

For social data, Jina scrapes public profile pages. For production, consider Apify actors.

---

## Prompt Engineering

Each of the 5 modules has a specialized system prompt in `lib/ai.ts`. The prompts:
- Use XML output format for reliable parsing
- Include severity/effort scoring
- Ask for specific, actionable recommendations (not generic advice)
- Are tuned to different expertise personas (CRO expert, AI strategist, etc.)

**Improving quality:** Test prompts against 20+ real companies. The prompts are your moat.

---

## Production Checklist

- [ ] Set all env vars in Vercel
- [ ] Run `supabase-schema.sql` in production Supabase
- [ ] Set up Stripe products + prices, add price IDs to env
- [ ] Configure Stripe webhook → `/api/webhooks/stripe`
- [ ] Add Firecrawl API key for better scraping
- [ ] Add rate limiting (Upstash Redis + `@upstash/ratelimit`)
- [ ] Add error monitoring (Sentry)
- [ ] Set up job queue for long-running analyses (Inngest or BullMQ)

---

## License

MIT — build something great.
