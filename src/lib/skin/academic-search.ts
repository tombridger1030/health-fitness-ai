/**
 * Multi-source academic search for verified dermatology research papers
 * Searches PubMed, Semantic Scholar, and CrossRef in parallel
 *
 * Uses real APIs to get actual papers with verifiable URLs
 * (No Claude-generated URLs - deterministic, reproducible results)
 */

import type { SourceType, ConditionName } from "@/lib/types/skin-analysis";

export interface AcademicPaper {
  title: string;
  authors: string;
  journal?: string;
  year: number;
  url: string;
  abstract?: string;
  sourceType: SourceType;
  citationCount?: number;
  doi?: string;
  pmid?: string;
  forCondition?: string;
}

interface PubMedSearchResult {
  esearchresult: {
    idlist: string[];
    count: string;
  };
}

interface PubMedArticle {
  uid: string;
  title: string;
  authors: Array<{ name: string }>;
  source: string;
  pubdate: string;
  fulljournalname?: string;
}

interface SemanticScholarResult {
  data: Array<{
    paperId: string;
    title: string;
    authors: Array<{ name: string }>;
    year: number;
    venue: string;
    citationCount: number;
    externalIds?: {
      DOI?: string;
      PubMed?: string;
    };
    abstract?: string;
  }>;
}

interface CrossRefResult {
  message: {
    items: Array<{
      title: string[];
      author?: Array<{ given?: string; family: string }>;
      "container-title"?: string[];
      published?: { "date-parts": number[][] };
      DOI: string;
      abstract?: string;
    }>;
  };
}

// Dermatology-related trusted domains
const DERMATOLOGY_TRUSTED_DOMAINS = [
  "pubmed.ncbi.nlm.nih.gov",
  "ncbi.nlm.nih.gov",
  "doi.org",
  "semanticscholar.org",
  "onlinelibrary.wiley.com", // JAAD, British Journal of Dermatology
  "sciencedirect.com", // Journal of Investigative Dermatology
  "tandfonline.com", // Journal of Dermatological Treatment
  "springer.com",
  "link.springer.com",
  "academic.oup.com", // JAMA Dermatology
  "jamanetwork.com",
];

/**
 * Check if URL is from a trusted dermatology domain
 */
function isFromTrustedDomain(url: string): boolean {
  if (!url || !url.startsWith("https://")) {
    return false;
  }

  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();

    return DERMATOLOGY_TRUSTED_DOMAINS.some(
      (domain) => hostname === domain || hostname.endsWith(`.${domain}`),
    );
  } catch {
    return false;
  }
}

/**
 * Get source type based on domain
 */
function getSourceTypeFromDomain(url: string): SourceType {
  try {
    const hostname = new URL(url).hostname.toLowerCase();

    if (hostname.includes("pubmed") || hostname.includes("ncbi.nlm.nih.gov")) {
      return "pubmed";
    }

    if (
      hostname.includes("doi.org") ||
      hostname.includes("wiley") ||
      hostname.includes("springer") ||
      hostname.includes("sciencedirect") ||
      hostname.includes("tandfonline") ||
      hostname.includes("oup.com") ||
      hostname.includes("jamanetwork")
    ) {
      return "journal";
    }

    return "other";
  } catch {
    return "other";
  }
}

/**
 * Validate and clean a URL
 */
function validateSourceUrl(url: string): string | null {
  if (!url) return null;

  let cleanUrl = url.trim();
  if (cleanUrl.startsWith("http://")) {
    cleanUrl = cleanUrl.replace("http://", "https://");
  }

  if (!cleanUrl.startsWith("https://")) {
    return null;
  }

  if (!isFromTrustedDomain(cleanUrl)) {
    return null;
  }

  return cleanUrl;
}

/**
 * Search PubMed for dermatology papers
 */
async function searchPubMed(
  query: string,
  maxResults: number = 5,
): Promise<AcademicPaper[]> {
  const papers: AcademicPaper[] = [];

  try {
    // Step 1: Search for PMIDs
    const searchUrl = new URL(
      "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi",
    );
    searchUrl.searchParams.set("db", "pubmed");
    searchUrl.searchParams.set("term", query);
    searchUrl.searchParams.set("retmax", maxResults.toString());
    searchUrl.searchParams.set("sort", "relevance");
    searchUrl.searchParams.set("mindate", "2022/01/01");
    searchUrl.searchParams.set("datetype", "pdat");
    searchUrl.searchParams.set("retmode", "json");

    const searchResponse = await fetch(searchUrl.toString());
    if (!searchResponse.ok) return papers;

    const searchData: PubMedSearchResult = await searchResponse.json();
    const pmids = searchData.esearchresult?.idlist || [];

    if (pmids.length === 0) return papers;

    // Step 2: Fetch paper details
    const summaryUrl = new URL(
      "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi",
    );
    summaryUrl.searchParams.set("db", "pubmed");
    summaryUrl.searchParams.set("id", pmids.join(","));
    summaryUrl.searchParams.set("retmode", "json");

    const summaryResponse = await fetch(summaryUrl.toString());
    if (!summaryResponse.ok) return papers;

    const summaryData = await summaryResponse.json();
    const results = summaryData.result || {};

    for (const pmid of pmids) {
      const article: PubMedArticle = results[pmid];
      if (!article || !article.title) continue;

      const url = `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`;
      const authors =
        article.authors
          ?.slice(0, 3)
          .map((a) => a.name)
          .join(", ") || "Unknown";
      const year = parseInt(article.pubdate?.split(" ")[0] || "2024", 10);

      papers.push({
        title: article.title,
        authors: authors + (article.authors?.length > 3 ? " et al." : ""),
        journal: article.fulljournalname || article.source,
        year,
        url,
        sourceType: "pubmed",
        pmid,
      });
    }
  } catch (error) {
    console.error("PubMed search error:", error);
  }

  return papers;
}

/**
 * Search Semantic Scholar for dermatology papers
 */
async function searchSemanticScholar(
  query: string,
  maxResults: number = 5,
): Promise<AcademicPaper[]> {
  const papers: AcademicPaper[] = [];

  try {
    const url = new URL(
      "https://api.semanticscholar.org/graph/v1/paper/search",
    );
    url.searchParams.set("query", query);
    url.searchParams.set("limit", maxResults.toString());
    url.searchParams.set("year", "2022-");
    url.searchParams.set(
      "fields",
      "title,authors,year,venue,citationCount,externalIds,abstract",
    );

    const response = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) return papers;

    const data: SemanticScholarResult = await response.json();

    for (const paper of data.data || []) {
      if (!paper.title) continue;

      // Prefer PubMed URL, then DOI
      let paperUrl: string | null = null;
      let pmid: string | undefined;
      let doi: string | undefined;

      if (paper.externalIds?.PubMed) {
        pmid = paper.externalIds.PubMed;
        paperUrl = `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`;
      } else if (paper.externalIds?.DOI) {
        doi = paper.externalIds.DOI;
        paperUrl = `https://doi.org/${doi}`;
      } else {
        paperUrl = `https://www.semanticscholar.org/paper/${paper.paperId}`;
      }

      const validUrl = validateSourceUrl(paperUrl);
      if (!validUrl) continue;

      const authors =
        paper.authors
          ?.slice(0, 3)
          .map((a) => a.name)
          .join(", ") || "Unknown";

      papers.push({
        title: paper.title,
        authors: authors + (paper.authors?.length > 3 ? " et al." : ""),
        journal: paper.venue || undefined,
        year: paper.year || 2024,
        url: validUrl,
        abstract: paper.abstract,
        sourceType: getSourceTypeFromDomain(validUrl),
        citationCount: paper.citationCount,
        doi,
        pmid,
      });
    }
  } catch (error) {
    console.error("Semantic Scholar search error:", error);
  }

  return papers;
}

/**
 * Search CrossRef for dermatology papers
 */
async function searchCrossRef(
  query: string,
  maxResults: number = 5,
): Promise<AcademicPaper[]> {
  const papers: AcademicPaper[] = [];

  try {
    const url = new URL("https://api.crossref.org/works");
    url.searchParams.set("query", query);
    url.searchParams.set("rows", maxResults.toString());
    url.searchParams.set("filter", "from-pub-date:2022-01-01");
    url.searchParams.set("sort", "relevance");

    const response = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
        "User-Agent": "HealthFitnessAI/1.0 (mailto:contact@example.com)",
      },
    });

    if (!response.ok) return papers;

    const data: CrossRefResult = await response.json();

    for (const item of data.message?.items || []) {
      if (!item.title?.[0]) continue;

      const paperUrl = `https://doi.org/${item.DOI}`;
      const validUrl = validateSourceUrl(paperUrl);
      if (!validUrl) continue;

      const authors =
        item.author
          ?.slice(0, 3)
          .map((a) => `${a.given || ""} ${a.family}`.trim())
          .join(", ") || "Unknown";

      const year = item.published?.["date-parts"]?.[0]?.[0] || 2024;

      papers.push({
        title: item.title[0],
        authors:
          authors + (item.author && item.author.length > 3 ? " et al." : ""),
        journal: item["container-title"]?.[0],
        year,
        url: validUrl,
        abstract: item.abstract,
        sourceType: "journal",
        doi: item.DOI,
      });
    }
  } catch (error) {
    console.error("CrossRef search error:", error);
  }

  return papers;
}

/**
 * Deduplicate papers by title similarity
 */
function deduplicatePapers(papers: AcademicPaper[]): AcademicPaper[] {
  const seen = new Map<string, AcademicPaper>();

  for (const paper of papers) {
    // Normalize title for comparison
    const normalizedTitle = paper.title
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 50);

    const existing = seen.get(normalizedTitle);
    if (!existing) {
      seen.set(normalizedTitle, paper);
    } else {
      // Prefer PubMed URLs, then by citation count
      if (paper.sourceType === "pubmed" && existing.sourceType !== "pubmed") {
        seen.set(normalizedTitle, paper);
      } else if (
        paper.citationCount &&
        (!existing.citationCount ||
          paper.citationCount > existing.citationCount)
      ) {
        seen.set(normalizedTitle, paper);
      }
    }
  }

  return Array.from(seen.values());
}

/**
 * Search all academic sources in parallel
 */
export async function searchAcademicPapers(
  query: string,
  maxResultsPerSource: number = 5,
): Promise<AcademicPaper[]> {
  console.log(`[Dermatology Academic Search] Query: "${query}"`);

  // Search all sources in parallel
  const [pubmedResults, semanticResults, crossrefResults] = await Promise.all([
    searchPubMed(query, maxResultsPerSource),
    searchSemanticScholar(query, maxResultsPerSource),
    searchCrossRef(query, maxResultsPerSource),
  ]);

  console.log(
    `[Dermatology Academic Search] Results: PubMed=${pubmedResults.length}, Semantic=${semanticResults.length}, CrossRef=${crossrefResults.length}`,
  );

  // Combine and deduplicate
  const allPapers = [...pubmedResults, ...semanticResults, ...crossrefResults];
  const deduped = deduplicatePapers(allPapers);

  // Sort by year (newest first), then by citation count
  deduped.sort((a, b) => {
    if (b.year !== a.year) return b.year - a.year;
    return (b.citationCount || 0) - (a.citationCount || 0);
  });

  console.log(
    `[Dermatology Academic Search] After dedup: ${deduped.length} papers`,
  );

  return deduped;
}

/**
 * Build dermatology-specific academic query for a condition
 */
export function buildDermatologyQuery(
  condition: ConditionName,
  severity?: "mild" | "moderate" | "severe",
): string {
  // Base queries optimized for PubMed/academic search
  const baseQueries: Record<ConditionName, string> = {
    acne: "acne vulgaris treatment randomized controlled trial",
    hyperpigmentation: "hyperpigmentation melasma treatment efficacy clinical",
    rosacea: "rosacea treatment systematic review evidence",
    eczema: "atopic dermatitis treatment guidelines 2023",
    aging: "skin aging antiaging retinoid clinical trial",
    dehydration: "skin barrier hydration treatment clinical",
    oiliness: "sebum regulation treatment dermatology clinical",
    dryness: "xerosis treatment moisturizer clinical trial",
    sensitivity: "sensitive skin barrier dysfunction treatment",
  };

  let query = baseQueries[condition] || `${condition} treatment dermatology`;

  // Add severity context for more targeted results
  if (severity === "severe") {
    query += " refractory OR systemic";
  } else if (severity === "mild") {
    query += " topical over-the-counter";
  }

  return query;
}

/**
 * Search for papers related to a specific skin condition
 */
export async function searchConditionPapers(
  condition: ConditionName,
  severity?: "mild" | "moderate" | "severe",
  maxResults: number = 8,
): Promise<AcademicPaper[]> {
  const query = buildDermatologyQuery(condition, severity);
  const papers = await searchAcademicPapers(query, Math.ceil(maxResults / 3));

  // Tag papers with the condition they're for
  return papers.slice(0, maxResults).map((paper) => ({
    ...paper,
    forCondition: condition,
  }));
}

// =============================================================================
// Glass Skin Research Queries
// =============================================================================

export type GlassSkinMetric = "luminosity" | "texture" | "hydration";

export interface GlassSkinUserContext {
  weakestMetric: GlassSkinMetric;
  luminosityScore: number;
  textureScore: number;
  hydrationScore: number;
  age?: number;
  gender?: "male" | "female" | "other";
}

/**
 * Build personalized glass skin research query based on user's needs
 */
export function buildGlassSkinQuery(
  focusArea: "general" | GlassSkinMetric,
  context?: GlassSkinUserContext,
): string {
  // Base queries for glass skin optimization
  const baseQueries: Record<string, string> = {
    general: "glass skin Korean skincare luminosity hydration clinical",
    luminosity:
      "skin brightening radiance vitamin C niacinamide efficacy clinical trial",
    texture: "skin texture pore size retinoid exfoliation clinical improvement",
    hydration:
      "skin hydration barrier function hyaluronic acid ceramides efficacy",
  };

  let query = baseQueries[focusArea] || baseQueries.general;

  // Add personalization based on context
  if (context) {
    // Add age-specific queries
    if (context.age) {
      if (context.age < 25) {
        query += " young adults preventive";
      } else if (context.age >= 25 && context.age < 35) {
        query += " early intervention";
      } else if (context.age >= 35 && context.age < 50) {
        query += " antiaging";
      } else {
        query += " mature skin aging";
      }
    }

    // Add gender-specific queries
    if (context.gender === "male") {
      query += " male skin";
    }

    // Add metric-specific intensifiers based on scores
    if (focusArea === "luminosity" && context.luminosityScore < 4) {
      query += " hyperpigmentation brightening";
    }
    if (focusArea === "texture" && context.textureScore < 4) {
      query += " pore minimizing sebum";
    }
    if (focusArea === "hydration" && context.hydrationScore < 4) {
      query += " dehydration barrier repair";
    }
  }

  return query;
}

/**
 * Build comprehensive glass skin research queries for all aspects
 */
export function buildGlassSkinResearchQueries(
  context?: GlassSkinUserContext,
): string[] {
  const queries: string[] = [];

  // Always include general glass skin research
  queries.push(buildGlassSkinQuery("general", context));

  // Add queries for each metric, prioritizing the weakest
  if (context?.weakestMetric) {
    // Prioritize weakest metric
    queries.push(buildGlassSkinQuery(context.weakestMetric, context));

    // Add other metrics
    const metrics: GlassSkinMetric[] = ["luminosity", "texture", "hydration"];
    for (const metric of metrics) {
      if (metric !== context.weakestMetric) {
        queries.push(buildGlassSkinQuery(metric, context));
      }
    }
  } else {
    // No context - add all metrics
    queries.push(buildGlassSkinQuery("luminosity", context));
    queries.push(buildGlassSkinQuery("texture", context));
    queries.push(buildGlassSkinQuery("hydration", context));
  }

  // Add K-beauty specific query
  queries.push("Korean skincare routine efficacy clinical outcomes");

  return queries;
}

/**
 * Search for glass skin optimization papers
 */
export async function searchGlassSkinPapers(
  context?: GlassSkinUserContext,
  maxResults: number = 12,
): Promise<AcademicPaper[]> {
  const queries = buildGlassSkinResearchQueries(context);
  const papersPerQuery = Math.ceil(maxResults / queries.length);

  console.log(
    `[Glass Skin Research] Searching ${queries.length} queries, ${papersPerQuery} papers each`,
  );

  // Search all queries in parallel
  const allResults = await Promise.all(
    queries.map((query) => searchAcademicPapers(query, papersPerQuery)),
  );

  // Combine and deduplicate
  const allPapers: AcademicPaper[] = [];
  for (const results of allResults) {
    allPapers.push(...results);
  }

  const deduped = deduplicatePapers(allPapers);

  // Sort by year (newest first), then by citation count
  deduped.sort((a, b) => {
    if (b.year !== a.year) return b.year - a.year;
    return (b.citationCount || 0) - (a.citationCount || 0);
  });

  // Tag papers with glass skin context
  return deduped.slice(0, maxResults).map((paper) => ({
    ...paper,
    forCondition: "glass_skin_optimization",
  }));
}
