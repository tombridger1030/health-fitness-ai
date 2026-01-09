/**
 * PubMed E-utilities API client for discovering research papers
 *
 * Uses NCBI E-utilities:
 * - ESearch: Search for PMIDs matching queries
 * - EFetch: Get paper details (title, abstract, journal, year)
 *
 * Rate limits: 3 requests/second without API key (sufficient for our use)
 */

import type { ConditionName } from "@/lib/types/skin-analysis";
import { getAllCitations } from "./evidence-database";

// =============================================================================
// Types
// =============================================================================

export interface PubMedPaper {
  pmid: string;
  title: string;
  abstract: string;
  authors: string[];
  journal: string;
  year: number;
  publicationTypes: string[];
}

export interface PendingPaper extends PubMedPaper {
  condition: string;
  relevanceScore: number;
  discoveredAt: string; // ISO date string
  suggestedIngredient?: string;
}

// =============================================================================
// Search Queries by Condition
// =============================================================================

const CONDITION_QUERIES: Record<string, string[]> = {
  acne: [
    "acne vulgaris topical treatment clinical trial",
    "comedonal acne retinoid efficacy",
    "benzoyl peroxide acne randomized",
    "adapalene acne meta-analysis",
    "salicylic acid acne clinical",
    "niacinamide acne treatment",
    "azelaic acid acne efficacy",
  ],
  hyperpigmentation: [
    "melasma topical treatment clinical trial",
    "tranexamic acid hyperpigmentation efficacy",
    "vitamin C skin pigmentation clinical",
    "alpha arbutin melasma",
    "kojic acid hyperpigmentation",
    "post-inflammatory hyperpigmentation treatment",
  ],
  rosacea: [
    "rosacea topical therapy clinical trial",
    "azelaic acid rosacea efficacy",
    "metronidazole rosacea treatment",
    "centella asiatica skin inflammation",
    "niacinamide rosacea",
  ],
  eczema: [
    "atopic dermatitis topical treatment",
    "ceramides eczema barrier repair",
    "colloidal oatmeal dermatitis",
    "moisturizer atopic dermatitis clinical",
  ],
  aging: [
    "tretinoin photoaging clinical trial",
    "retinol anti-aging efficacy",
    "vitamin C collagen skin",
    "peptides skin aging clinical",
    "hyaluronic acid wrinkles",
  ],
  dryness: [
    "dry skin moisturizer clinical",
    "hyaluronic acid skin hydration",
    "ceramides skin barrier",
    "squalane emollient skin",
  ],
  sensitivity: [
    "sensitive skin treatment clinical",
    "centella asiatica skin soothing",
    "allantoin skin healing",
    "colloidal oatmeal sensitive skin",
  ],
  oiliness: [
    "sebum production topical treatment",
    "niacinamide sebum control",
    "salicylic acid oily skin",
  ],
};

// Key ingredients for relevance scoring
const KEY_INGREDIENTS = [
  "salicylic",
  "benzoyl peroxide",
  "adapalene",
  "tretinoin",
  "retinol",
  "niacinamide",
  "azelaic",
  "vitamin c",
  "ascorbic",
  "tranexamic",
  "hyaluronic",
  "ceramide",
  "centella",
  "arbutin",
  "kojic",
];

// =============================================================================
// PubMed API Functions
// =============================================================================

const PUBMED_BASE_URL = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";

/**
 * Search PubMed for PMIDs matching a query
 */
async function searchPubMed(
  query: string,
  maxResults: number = 20,
  daysBack?: number,
): Promise<string[]> {
  const params = new URLSearchParams({
    db: "pubmed",
    term: query,
    retmax: maxResults.toString(),
    retmode: "json",
    sort: "relevance",
  });

  // Add date filter if specified
  if (daysBack) {
    params.append("datetype", "pdat"); // Publication date
    params.append("reldate", daysBack.toString());
  }

  const url = `${PUBMED_BASE_URL}/esearch.fcgi?${params}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`PubMed search failed: ${response.status}`);
      return [];
    }

    const data = await response.json();
    return data.esearchresult?.idlist || [];
  } catch (error) {
    console.error("PubMed search error:", error);
    return [];
  }
}

/**
 * Fetch paper details for a list of PMIDs
 * Uses EFetch API with XML output (more reliable than JSON)
 */
async function fetchPaperDetails(pmids: string[]): Promise<PubMedPaper[]> {
  if (pmids.length === 0) return [];

  // Batch up to 200 PMIDs per request
  const batchSize = 200;
  const papers: PubMedPaper[] = [];

  for (let i = 0; i < pmids.length; i += batchSize) {
    const batch = pmids.slice(i, i + batchSize);
    const params = new URLSearchParams({
      db: "pubmed",
      id: batch.join(","),
      retmode: "xml",
      rettype: "abstract",
    });

    const url = `${PUBMED_BASE_URL}/efetch.fcgi?${params}`;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        console.error(`PubMed fetch failed: ${response.status}`);
        continue;
      }

      const xml = await response.text();
      const parsed = parseXmlResponse(xml);
      papers.push(...parsed);

      // Respect rate limits - wait 350ms between batches
      if (i + batchSize < pmids.length) {
        await new Promise((resolve) => setTimeout(resolve, 350));
      }
    } catch (error) {
      console.error("PubMed fetch error:", error);
    }
  }

  return papers;
}

/**
 * Parse PubMed XML response to extract paper details
 * Simple regex-based parsing (avoids heavy XML parser dependency)
 */
function parseXmlResponse(xml: string): PubMedPaper[] {
  const papers: PubMedPaper[] = [];

  // Split by PubmedArticle tags
  const articleMatches = xml.match(/<PubmedArticle>[\s\S]*?<\/PubmedArticle>/g);
  if (!articleMatches) return papers;

  for (const article of articleMatches) {
    try {
      // Extract PMID
      const pmidMatch = article.match(/<PMID[^>]*>(\d+)<\/PMID>/);
      const pmid = pmidMatch?.[1] || "";

      // Extract title
      const titleMatch = article.match(/<ArticleTitle>([^<]+)<\/ArticleTitle>/);
      const title = decodeXmlEntities(titleMatch?.[1] || "");

      // Extract abstract
      const abstractMatch = article.match(
        /<AbstractText[^>]*>([^<]+)<\/AbstractText>/,
      );
      const abstract = decodeXmlEntities(abstractMatch?.[1] || "");

      // Extract journal
      const journalMatch = article.match(/<Title>([^<]+)<\/Title>/);
      const journal = decodeXmlEntities(journalMatch?.[1] || "");

      // Extract year
      const yearMatch = article.match(/<PubDate>[\s\S]*?<Year>(\d{4})<\/Year>/);
      const year = parseInt(yearMatch?.[1] || "0", 10);

      // Extract authors (first 3)
      const authorMatches = article.match(/<LastName>([^<]+)<\/LastName>/g);
      const authors = (authorMatches || [])
        .slice(0, 3)
        .map((m) => m.replace(/<\/?LastName>/g, ""));

      // Extract publication types
      const pubTypeMatches = article.match(
        /<PublicationType[^>]*>([^<]+)<\/PublicationType>/g,
      );
      const publicationTypes = (pubTypeMatches || []).map((m) =>
        decodeXmlEntities(m.replace(/<\/?PublicationType[^>]*>/g, "")),
      );

      if (pmid && title) {
        papers.push({
          pmid,
          title,
          abstract,
          journal,
          year,
          authors,
          publicationTypes,
        });
      }
    } catch (error) {
      // Skip malformed entries
      console.error("Error parsing article:", error);
    }
  }

  return papers;
}

/**
 * Decode XML entities
 */
function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

// =============================================================================
// Relevance Scoring
// =============================================================================

/**
 * Score a paper's relevance based on publication type and content
 * Returns 0-100
 */
export function scoreRelevance(paper: PubMedPaper): number {
  let score = 0;
  const types = paper.publicationTypes.map((t) => t.toLowerCase());
  const titleLower = paper.title.toLowerCase();

  // Publication type scoring
  if (types.some((t) => t.includes("meta-analysis"))) score += 40;
  if (types.some((t) => t.includes("randomized controlled trial"))) score += 35;
  if (types.some((t) => t.includes("clinical trial"))) score += 30;
  if (types.some((t) => t.includes("systematic review"))) score += 25;
  if (types.some((t) => t.includes("review"))) score += 15;

  // Key ingredient in title
  for (const ingredient of KEY_INGREDIENTS) {
    if (titleLower.includes(ingredient)) {
      score += 10;
      break; // Only count once
    }
  }

  // Recency bonus (papers from last 3 years)
  const currentYear = new Date().getFullYear();
  if (paper.year >= currentYear - 3) {
    score += 5;
  }

  // Has abstract (more useful for review)
  if (paper.abstract && paper.abstract.length > 100) {
    score += 5;
  }

  return Math.min(score, 100);
}

/**
 * Suggest which ingredient this paper might be relevant for
 */
function suggestIngredient(paper: PubMedPaper): string | undefined {
  const text = `${paper.title} ${paper.abstract}`.toLowerCase();

  const ingredientMap: Record<string, string> = {
    "salicylic acid": "salicylic-acid",
    "benzoyl peroxide": "benzoyl-peroxide",
    adapalene: "adapalene",
    tretinoin: "tretinoin",
    retinol: "retinol",
    niacinamide: "niacinamide",
    "azelaic acid": "azelaic-acid",
    "vitamin c": "vitamin-c",
    "ascorbic acid": "vitamin-c",
    "tranexamic acid": "tranexamic-acid",
    "hyaluronic acid": "hyaluronic-acid",
    ceramide: "ceramides",
    "centella asiatica": "centella-asiatica",
    cica: "centella-asiatica",
    arbutin: "alpha-arbutin",
    "kojic acid": "kojic-acid",
    peptide: "peptides",
    oatmeal: "colloidal-oatmeal",
    squalane: "squalane",
    allantoin: "allantoin",
    metronidazole: "metronidazole",
  };

  for (const [keyword, ingredientId] of Object.entries(ingredientMap)) {
    if (text.includes(keyword)) {
      return ingredientId;
    }
  }

  return undefined;
}

// =============================================================================
// Main Discovery Functions
// =============================================================================

/**
 * Discover papers for a specific condition
 */
export async function discoverPapersForCondition(
  condition: string,
  daysBack?: number,
  maxPerQuery: number = 10,
): Promise<PendingPaper[]> {
  const queries = CONDITION_QUERIES[condition];
  if (!queries) {
    console.warn(`No queries defined for condition: ${condition}`);
    return [];
  }

  const allPmids = new Set<string>();

  // Search with each query
  for (const query of queries) {
    const pmids = await searchPubMed(query, maxPerQuery, daysBack);
    pmids.forEach((id) => allPmids.add(id));

    // Rate limit between queries
    await new Promise((resolve) => setTimeout(resolve, 350));
  }

  // Fetch details for all unique PMIDs
  const papers = await fetchPaperDetails(Array.from(allPmids));

  // Convert to pending papers with scoring
  const now = new Date().toISOString();
  return papers.map((paper) => ({
    ...paper,
    condition,
    relevanceScore: scoreRelevance(paper),
    discoveredAt: now,
    suggestedIngredient: suggestIngredient(paper),
  }));
}

/**
 * Discover papers for all conditions
 */
export async function discoverAllPapers(
  daysBack: number = 365,
  maxPerQuery: number = 10,
): Promise<PendingPaper[]> {
  const allPapers: PendingPaper[] = [];
  const conditions = Object.keys(CONDITION_QUERIES);

  console.log(
    `Discovering papers for ${conditions.length} conditions (daysBack: ${daysBack})...`,
  );

  for (const condition of conditions) {
    console.log(`  Searching: ${condition}`);
    const papers = await discoverPapersForCondition(
      condition,
      daysBack,
      maxPerQuery,
    );
    allPapers.push(...papers);
    console.log(`    Found ${papers.length} papers`);

    // Rate limit between conditions
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  // Deduplicate by PMID (keep highest relevance score version)
  const paperMap = new Map<string, PendingPaper>();
  for (const paper of allPapers) {
    const existing = paperMap.get(paper.pmid);
    if (!existing || paper.relevanceScore > existing.relevanceScore) {
      paperMap.set(paper.pmid, paper);
    }
  }

  const uniquePapers = Array.from(paperMap.values());
  console.log(`Total unique papers: ${uniquePapers.length}`);

  return uniquePapers;
}

/**
 * Filter out papers already in the evidence database
 */
export function filterExistingPapers(papers: PendingPaper[]): PendingPaper[] {
  const existingPmids = new Set(getAllCitations().map((c) => c.pmid));

  const filtered = papers.filter((p) => !existingPmids.has(p.pmid));
  console.log(
    `Filtered ${papers.length - filtered.length} existing papers, ${filtered.length} remaining`,
  );

  return filtered;
}

/**
 * Sort papers by relevance score (highest first)
 */
export function sortByRelevance(papers: PendingPaper[]): PendingPaper[] {
  return [...papers].sort((a, b) => b.relevanceScore - a.relevanceScore);
}
