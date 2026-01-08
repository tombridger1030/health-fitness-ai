/**
 * Multi-source academic search for verified fitness research papers
 * Searches PubMed, Semantic Scholar, and CrossRef in parallel
 */

import { validateSourceUrl, getSourceTypeFromDomain } from "./trusted-domains";
import {
  getSportCategory,
  SPORT_CATEGORIES,
  type SportCategory,
} from "./sport-categories";

export interface AcademicPaper {
  title: string;
  authors: string;
  journal?: string;
  year: number;
  url: string;
  abstract?: string;
  sourceType: "pubmed" | "journal" | "study" | "other";
  citationCount?: number;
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

/**
 * Search PubMed for papers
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
      });
    }
  } catch (error) {
    console.error("PubMed search error:", error);
  }

  return papers;
}

/**
 * Search Semantic Scholar for papers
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
      if (paper.externalIds?.PubMed) {
        paperUrl = `https://pubmed.ncbi.nlm.nih.gov/${paper.externalIds.PubMed}/`;
      } else if (paper.externalIds?.DOI) {
        paperUrl = `https://doi.org/${paper.externalIds.DOI}`;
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
      });
    }
  } catch (error) {
    console.error("Semantic Scholar search error:", error);
  }

  return papers;
}

/**
 * Search CrossRef for papers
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
  console.log(`[Academic Search] Query: "${query}"`);

  // Search all sources in parallel
  const [pubmedResults, semanticResults, crossrefResults] = await Promise.all([
    searchPubMed(query, maxResultsPerSource),
    searchSemanticScholar(query, maxResultsPerSource),
    searchCrossRef(query, maxResultsPerSource),
  ]);

  console.log(
    `[Academic Search] Results: PubMed=${pubmedResults.length}, Semantic=${semanticResults.length}, CrossRef=${crossrefResults.length}`,
  );

  // Combine and deduplicate
  const allPapers = [...pubmedResults, ...semanticResults, ...crossrefResults];
  const deduped = deduplicatePapers(allPapers);

  // Sort by year (newest first), then by citation count
  deduped.sort((a, b) => {
    if (b.year !== a.year) return b.year - a.year;
    return (b.citationCount || 0) - (a.citationCount || 0);
  });

  console.log(`[Academic Search] After dedup: ${deduped.length} papers`);

  return deduped;
}

/**
 * Build search queries for fitness categories with sport-aware context
 */
export function buildFitnessQuery(
  category: "hypertrophy" | "bodyComp" | "sport" | "recovery",
  context: {
    priorityMuscles?: string[];
    goals?: string[];
    sports?: string[];
    goalDescription?: string;
  },
): string {
  // Get sport category for context-aware queries
  const userSport = context.sports?.[0] || "";
  const sportCategory = userSport ? getSportCategory(userSport) : "general";
  const sportConfig = SPORT_CATEGORIES[sportCategory];

  const baseQueries: Record<string, string> = {
    hypertrophy: "resistance training muscle hypertrophy",
    bodyComp: "body composition fat loss resistance training",
    sport: "sport specific strength conditioning performance",
    recovery: "exercise recovery muscle adaptation sleep",
  };

  let query = baseQueries[category] || "fitness exercise";

  // Add context based on category
  if (category === "hypertrophy" && context.priorityMuscles?.length) {
    const muscle = context.priorityMuscles[0].split(" ")[0];
    query += ` ${muscle}`;
  }

  if (category === "sport" && context.sports?.length) {
    // Build sport-specific query using category knowledge
    const sport = context.sports[0];

    if (sportCategory === "combat_sports") {
      // For combat sports, use more specific terms
      query = `${sport} strength conditioning`;
      // Add a relevant synonym for broader results
      const synonym = sportConfig.synonyms[0]; // e.g., "martial arts"
      if (synonym && !query.includes(synonym)) {
        query += ` OR ${synonym} training`;
      }
    } else if (sportCategory === "endurance") {
      query = `${sport} endurance performance training`;
    } else if (sportCategory === "team_sports") {
      query = `${sport} athletic performance conditioning`;
    } else if (sportCategory === "strength") {
      query = `${sport} strength training periodization`;
    } else {
      // General sport query
      query = `${sport} ${query}`;
    }
  }

  if (category === "bodyComp" && context.goals?.length) {
    const hasWeightLoss = context.goals.some(
      (g) =>
        g.toLowerCase().includes("fat") ||
        g.toLowerCase().includes("lean") ||
        g.toLowerCase().includes("cut"),
    );
    if (hasWeightLoss) {
      query += " fat loss";
    }
  }

  // Add goal keywords if available for better targeting
  if (context.goalDescription && category !== "recovery") {
    const goalLower = context.goalDescription.toLowerCase();
    if (goalLower.includes("competition") || goalLower.includes("compete")) {
      query += " competition";
    } else if (goalLower.includes("strength") || goalLower.includes("strong")) {
      query += " strength";
    } else if (goalLower.includes("injury") || goalLower.includes("prevent")) {
      query += " injury prevention";
    }
  }

  return query;
}
