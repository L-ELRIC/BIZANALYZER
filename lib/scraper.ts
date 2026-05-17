import type { ScrapedData } from '@/types'

// Use Jina Reader as free scraper (no API key needed)
// Falls back to direct fetch for simple sites
async function jinaFetch(url: string): Promise<string> {
  const jinaUrl = `https://r.jina.ai/${url}`
  const res = await fetch(jinaUrl, {
    headers: {
      'Accept': 'text/plain',
      'X-Return-Format': 'markdown',
    },
    signal: AbortSignal.timeout(15000),
  })
  if (!res.ok) throw new Error(`Jina fetch failed: ${res.status}`)
  return res.text()
}

async function directFetch(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; BizAnalyzer/1.0)',
    },
    signal: AbortSignal.timeout(10000),
  })
  if (!res.ok) throw new Error(`Direct fetch failed: ${res.status}`)
  return res.text()
}

function extractFromHtml(html: string, url: string): Partial<ScrapedData> {
  // Basic regex-based extraction (no DOM in edge runtime)
  const title = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim() || ''
  const description = html.match(/name=["']description["'][^>]*content=["']([^"']+)["']/i)?.[1]?.trim() ||
    html.match(/content=["']([^"']+)["'][^>]*name=["']description["']/i)?.[1]?.trim() || ''
  
  const h1s = [...html.matchAll(/<h1[^>]*>([^<]+)<\/h1>/gi)].map(m => m[1].trim())
  const mainHeadline = h1s[0] || title

  // Extract CTA button texts
  const ctaPatterns = /<(?:button|a)[^>]*>([^<]{3,40})<\/(?:button|a)>/gi
  const allCtaTexts = [...html.matchAll(ctaPatterns)]
    .map(m => m[1].trim())
    .filter(t => t.length > 2 && t.length < 50)
    .slice(0, 10)

  // Nav links
  const navLinks = [...html.matchAll(/<nav[^>]*>([\s\S]*?)<\/nav>/gi)]
    .flatMap(m => [...m[1].matchAll(/href=["']([^"']+)["']/gi)].map(l => l[1]))
    .slice(0, 20)

  // Check for common elements
  const hasContactForm = /<form/i.test(html) && /contact|email|message/i.test(html)
  const hasPricing = /pricing|plans?|per month|\/mo|subscribe/i.test(html)
  const hasTestimonials = /testimonial|review|said|quote|customer/i.test(html)
  const hasChatWidget = /intercom|drift|crisp|hubspot|chat/i.test(html)

  // Social links
  const socialLinks = [...html.matchAll(/href=["'](https?:\/\/(?:twitter|x|linkedin|instagram|tiktok|facebook)\.com[^"']*)/gi)]
    .map(m => m[1])
    .slice(0, 10)

  return {
    title,
    description,
    mainHeadline,
    ctaTexts: allCtaTexts,
    navLinks,
    hasContactForm,
    hasPricing,
    hasTestimonials,
    hasChatWidget,
    socialLinks,
  }
}

function truncateContent(content: string, maxChars = 8000): string {
  if (content.length <= maxChars) return content
  // Keep beginning and end (intro + pricing/footer usually most important)
  const half = maxChars / 2
  return content.slice(0, half) + '\n\n[...content truncated...]\n\n' + content.slice(-half)
}

export async function scrapeWebsite(url: string): Promise<ScrapedData> {
  // Normalize URL
  if (!url.startsWith('http')) url = 'https://' + url

  let pageContent = ''
  let rawHtml = ''
  let scraperUsed = 'jina'

  // Try Firecrawl first if API key exists
  const firecrawlKey = process.env.FIRECRAWL_API_KEY
  if (firecrawlKey) {
    try {
      const res = await fetch('https://api.firecrawl.dev/v1/scrape', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${firecrawlKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, formats: ['markdown', 'html'] }),
        signal: AbortSignal.timeout(20000),
      })
      const data = await res.json()
      if (data.success && data.data?.markdown) {
        pageContent = data.data.markdown
        rawHtml = data.data.html || ''
        scraperUsed = 'firecrawl'
      }
    } catch {
      // Fall through to Jina
    }
  }

  // Jina Reader fallback
  if (!pageContent) {
    try {
      pageContent = await jinaFetch(url)
      scraperUsed = 'jina'
    } catch {
      // Last resort: direct fetch
      try {
        rawHtml = await directFetch(url)
        pageContent = rawHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
        scraperUsed = 'direct'
      } catch (e) {
        throw new Error(`Could not scrape ${url}: ${e}`)
      }
    }
  }

  // Extract structured data from HTML if available
  const extracted = rawHtml ? extractFromHtml(rawHtml, url) : {}

  // Parse Jina/Firecrawl markdown to get structured data
  const titleMatch = pageContent.match(/^#\s+(.+)$/m)
  const metaMatch = pageContent.match(/^>\s+(.+)$/m)

  return {
    url,
    title: extracted.title || titleMatch?.[1] || '',
    description: extracted.description || metaMatch?.[1] || '',
    mainHeadline: extracted.mainHeadline || titleMatch?.[1] || '',
    ctaTexts: extracted.ctaTexts || [],
    navLinks: extracted.navLinks || [],
    pageContent: truncateContent(pageContent),
    hasContactForm: extracted.hasContactForm ?? false,
    hasPricing: extracted.hasPricing ?? /pricing|plan|subscribe/i.test(pageContent),
    hasTestimonials: extracted.hasTestimonials ?? /testimonial|review|customer/i.test(pageContent),
    hasChatWidget: extracted.hasChatWidget ?? false,
    socialLinks: extracted.socialLinks || [],
  }
}

export async function scrapeSocialProfile(handle: string, platform: string): Promise<string> {
  // For MVP: use Jina to scrape public profile pages
  const profileUrls: Record<string, string> = {
    twitter: `https://twitter.com/${handle.replace('@', '')}`,
    linkedin: `https://linkedin.com/company/${handle.replace('@', '')}`,
    instagram: `https://instagram.com/${handle.replace('@', '')}`,
    tiktok: `https://tiktok.com/@${handle.replace('@', '')}`,
  }

  const profileUrl = profileUrls[platform.toLowerCase()]
  if (!profileUrl) return ''

  try {
    const content = await jinaFetch(profileUrl)
    return truncateContent(content, 2000)
  } catch {
    return `[Could not scrape ${platform} profile for ${handle}]`
  }
}
