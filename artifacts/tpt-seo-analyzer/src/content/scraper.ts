export interface ProductData {
  title: string;
  titleFound: boolean;
  description: string;
  descriptionWordCount: number;
  price: string | null;
  tags: string[];
  estimatedSales: number;
  estimatedRevenue: number;
  seoScore: number;
  breakdown: {
    titleScore: number;
    titleMax: number;
    titleNote: string;
    descScore: number;
    descMax: number;
    descNote: string;
    tagsScore: number;
    tagsMax: number;
    tagsNote: string;
    priceScore: number;
    priceMax: number;
    priceNote: string;
  };
  suggestions: string[];
}

// ─── Selector lists (most-specific first) ────────────────────────────────────

const TITLE_SELECTORS = [
  '[data-testid="resource-title"]',
  '[data-testid="product-title"]',
  'h1[class*="Title"]',
  'h1[class*="title"]',
  '.ProductPage h1',
  '.ResourcePage h1',
  'main h1',
  'article h1',
  'h1',
];

const DESC_SELECTORS = [
  '[data-testid="resource-description"]',
  '[data-testid="product-description"]',
  '[class*="ProductDescription"]',
  '[class*="ResourceDescription"]',
  '[class*="product-description"]',
  '[class*="resource-description"]',
  '[class*="Description__body"]',
  '[class*="description-body"]',
  '.js-resource-description',
  '[itemprop="description"]',
  'section[aria-label*="description" i]',
  'div[class*="description"] p',
];

const PRICE_SELECTORS = [
  '[data-testid="resource-price"]',
  '[data-testid="product-price"]',
  '[class*="PriceDisplay"]',
  '[class*="price-display"]',
  '[class*="ProductPrice"]',
  '[class*="product-price"]',
  '[class*="ResourcePrice"]',
  '[itemprop="price"]',
  '[aria-label*="price" i]',
  '.price',
];

const TAG_SELECTORS = [
  '[data-testid="resource-tag"]',
  '[data-testid="grade-tag"]',
  '[data-testid="subject-tag"]',
  '[class*="GradeTag"]',
  '[class*="SubjectTag"]',
  '[class*="grade-tag"]',
  '[class*="subject-tag"]',
  'a[href*="/Grade/"]',
  'a[href*="/Subject/"]',
  'a[href*="/grade/"]',
  'a[href*="/subject/"]',
  '[class*="Tag"] a',
  '[class*="tag"] a',
  '[class*="Chip"]',
  '[class*="chip"]',
  '[class*="Badge"]',
  'li[class*="grade"]',
  'li[class*="subject"]',
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function trySelectors(selectors: string[]): Element | null {
  for (const sel of selectors) {
    try {
      const el = document.querySelector(sel);
      if (el) return el;
    } catch {
      // invalid selector — skip
    }
  }
  return null;
}

function trySelectorsAll(selectors: string[]): Element[] {
  for (const sel of selectors) {
    try {
      const els = Array.from(document.querySelectorAll(sel));
      if (els.length > 0) return els;
    } catch {
      // invalid selector — skip
    }
  }
  return [];
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function extractPrice(el: Element): string {
  const text = el.textContent?.trim() ?? "";
  // Grab the first occurrence of a dollar amount
  const match = text.match(/\$[\d,.]+/);
  return match ? match[0] : text.slice(0, 20);
}

function dedupeInsensitive(items: string[]): string[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function estimateSales(score: number, priceStr: string | null): { units: number; revenue: number } {
  const price = priceStr ? parseFloat(priceStr.replace(/[^0-9.]/g, "")) : 3.0;
  const safePrice = isNaN(price) || price <= 0 ? 3.0 : price;
  // Very rough estimate based on score
  const baseUnits = Math.round((score / 100) * 200);
  return {
    units: baseUnits,
    revenue: Math.round(baseUnits * safePrice),
  };
}

// ─── SEO Scoring ─────────────────────────────────────────────────────────────

function scoreTitle(title: string): { score: number; max: number; note: string } {
  const len = title.length;
  if (!title || len === 0) return { score: 0, max: 30, note: "No title found" };
  if (len >= 40 && len <= 80) return { score: 30, max: 30, note: `Great length (${len} chars)` };
  if (len >= 25 && len < 40) return { score: 20, max: 30, note: `Good but could be longer (${len} chars)` };
  if (len > 80 && len <= 120) return { score: 20, max: 30, note: `Slightly long (${len} chars)` };
  if (len > 120) return { score: 10, max: 30, note: `Too long — trim to under 120 chars (${len})` };
  return { score: 10, max: 30, note: `Too short — aim for 40–80 chars (${len})` };
}

function scoreDescription(wordCount: number): { score: number; max: number; note: string } {
  if (wordCount >= 300) return { score: 40, max: 40, note: `Excellent depth (${wordCount} words)` };
  if (wordCount >= 150) return { score: 30, max: 40, note: `Good — consider expanding to 300+ words (${wordCount})` };
  if (wordCount >= 75) return { score: 18, max: 40, note: `Too short — aim for 150+ words (${wordCount})` };
  if (wordCount > 0) return { score: 8, max: 40, note: `Very thin — add a full description (${wordCount} words)` };
  return { score: 0, max: 40, note: "No description found" };
}

function scoreTags(tagCount: number): { score: number; max: number; note: string } {
  if (tagCount >= 8) return { score: 20, max: 20, note: `${tagCount} tags — excellent coverage` };
  if (tagCount >= 5) return { score: 15, max: 20, note: `${tagCount} tags — good, try to add more` };
  if (tagCount >= 3) return { score: 10, max: 20, note: `${tagCount} tags — add grade & subject tags` };
  if (tagCount >= 1) return { score: 5, max: 20, note: `Only ${tagCount} tag — add grade & subject tags` };
  return { score: 0, max: 20, note: "No tags found on this page" };
}

function scorePrice(price: string | null): { score: number; max: number; note: string } {
  if (!price) return { score: 0, max: 10, note: "Price not detected" };
  return { score: 10, max: 10, note: `Price set: ${price}` };
}

// ─── Build suggestions ────────────────────────────────────────────────────────

function buildSuggestions(data: {
  title: string;
  wordCount: number;
  tags: string[];
  price: string | null;
}): string[] {
  const tips: string[] = [];
  const { title, wordCount, tags, price } = data;
  const len = title.length;

  if (len > 0 && len < 40)
    tips.push(`Expand your title to 40–80 characters (currently ${len}). Include the main keyword first.`);
  if (len > 120)
    tips.push(`Trim your title to under 120 characters. Front-load the most important keyword.`);
  if (wordCount > 0 && wordCount < 150)
    tips.push(`Grow your description to at least 150 words (currently ${wordCount}). Detail what's included, how to use it, and grade alignment.`);
  if (wordCount >= 150 && wordCount < 300)
    tips.push(`Descriptions over 300 words rank higher. Add a materials list and Common Core alignment section.`);
  if (tags.length < 5)
    tips.push(`Add more grade-level and subject tags. Aim for at least 5–8 tags to maximize search coverage.`);
  if (!price)
    tips.push(`Price wasn't detected on this page. Ensure your product is properly listed with a price.`);

  if (tips.length === 0)
    tips.push(`Your listing looks well-optimized! Consider A/B testing a different cover image to boost click-through rate.`);

  return tips.slice(0, 3);
}

// ─── Main scrape function ─────────────────────────────────────────────────────

export function scrapeProduct(): ProductData {
  // Title
  const titleEl = trySelectors(TITLE_SELECTORS);
  const rawTitle = titleEl?.textContent?.trim() ?? "";
  const titleFound = rawTitle.length > 0;

  // Description
  const descEl = trySelectors(DESC_SELECTORS);
  const rawDesc = descEl?.textContent?.trim() ?? "";
  const wordCount = countWords(rawDesc);

  // Price
  const priceEl = trySelectors(PRICE_SELECTORS);
  const price = priceEl ? extractPrice(priceEl) : null;

  // Tags
  const tagEls = trySelectorsAll(TAG_SELECTORS);
  const rawTags = tagEls.map((el) => el.textContent?.trim() ?? "").filter((t) => t.length > 0 && t.length < 40);
  const tags = dedupeInsensitive(rawTags).slice(0, 16);

  // Scoring
  const titleResult = scoreTitle(rawTitle);
  const descResult = scoreDescription(wordCount);
  const tagsResult = scoreTags(tags.length);
  const priceResult = scorePrice(price);
  const seoScore = titleResult.score + descResult.score + tagsResult.score + priceResult.score;

  // Sales estimate
  const { units, revenue } = estimateSales(seoScore, price);

  const suggestions = buildSuggestions({ title: rawTitle, wordCount, tags, price });

  return {
    title: rawTitle || "Title not found",
    titleFound,
    description: rawDesc,
    descriptionWordCount: wordCount,
    price,
    tags,
    estimatedSales: units,
    estimatedRevenue: revenue,
    seoScore,
    breakdown: {
      titleScore: titleResult.score,
      titleMax: titleResult.max,
      titleNote: titleResult.note,
      descScore: descResult.score,
      descMax: descResult.max,
      descNote: descResult.note,
      tagsScore: tagsResult.score,
      tagsMax: tagsResult.max,
      tagsNote: tagsResult.note,
      priceScore: priceResult.score,
      priceMax: priceResult.max,
      priceNote: priceResult.note,
    },
    suggestions,
  };
}
