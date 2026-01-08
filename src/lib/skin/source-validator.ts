// Source validation and categorization for research URLs

import type { SourceType } from "@/lib/types/skin-analysis";
import { TRUSTED_DOMAINS } from "./research-queries";

// Domain to source type mapping
const DOMAIN_SOURCE_TYPES: Record<string, SourceType> = {
  "pubmed.ncbi.nlm.nih.gov": "pubmed",
  "www.ncbi.nlm.nih.gov": "pubmed",
  "aad.org": "dermatology",
  "dermnetnz.org": "dermatology",
  "mayoclinic.org": "dermatology",
  "clevelandclinic.org": "dermatology",
  "jaad.org": "journal",
  "onlinelibrary.wiley.com": "journal",
  "sciencedirect.com": "journal",
};

/**
 * Extract the domain from a URL
 */
export function extractDomain(url: string): string | null {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Check if a URL is from a trusted domain
 */
export function validateSourceUrl(url: string): boolean {
  if (!url || typeof url !== "string") return false;
  if (!url.startsWith("https://")) return false;

  const domain = extractDomain(url);
  if (!domain) return false;

  // Check if domain matches any trusted domain (with or without www)
  return TRUSTED_DOMAINS.some((trusted) => {
    const normalizedDomain = domain.replace(/^www\./, "");
    const normalizedTrusted = trusted.replace(/^www\./, "");
    return (
      normalizedDomain === normalizedTrusted ||
      normalizedDomain.endsWith(`.${normalizedTrusted}`)
    );
  });
}

/**
 * Categorize a source by its URL domain
 */
export function categorizeSource(url: string): SourceType {
  const domain = extractDomain(url);
  if (!domain) return "other";

  // Check exact match first
  if (DOMAIN_SOURCE_TYPES[domain]) {
    return DOMAIN_SOURCE_TYPES[domain];
  }

  // Check without www
  const domainWithoutWww = domain.replace(/^www\./, "");
  for (const [key, type] of Object.entries(DOMAIN_SOURCE_TYPES)) {
    const keyWithoutWww = key.replace(/^www\./, "");
    if (domainWithoutWww === keyWithoutWww) {
      return type;
    }
  }

  // Check if it's a subdomain of a known domain
  for (const [key, type] of Object.entries(DOMAIN_SOURCE_TYPES)) {
    const keyWithoutWww = key.replace(/^www\./, "");
    if (domainWithoutWww.endsWith(`.${keyWithoutWww}`)) {
      return type;
    }
  }

  return "other";
}

/**
 * Extract year from URL or title if possible
 */
export function extractYear(url: string, title: string): number | undefined {
  // Try to find a 4-digit year between 2020-2030 in URL or title
  const yearRegex = /\b(202[0-9]|2030)\b/;

  const urlMatch = url.match(yearRegex);
  if (urlMatch) return parseInt(urlMatch[1], 10);

  const titleMatch = title.match(yearRegex);
  if (titleMatch) return parseInt(titleMatch[1], 10);

  return undefined;
}

export interface SearchResult {
  title: string;
  url: string;
  snippet?: string;
}

export interface ValidatedSource {
  title: string;
  url: string;
  relevance: string;
  year?: number;
  sourceType: SourceType;
  forCondition: string;
  snippet?: string;
}

/**
 * Filter and validate search results, returning only trusted sources
 */
export function filterValidSources(
  results: SearchResult[],
  condition: string,
): ValidatedSource[] {
  const validSources: ValidatedSource[] = [];

  for (const result of results) {
    if (!validateSourceUrl(result.url)) {
      continue;
    }

    const sourceType = categorizeSource(result.url);
    const year = extractYear(result.url, result.title);

    validSources.push({
      title: result.title,
      url: result.url,
      relevance: result.snippet || `Research source for ${condition} treatment`,
      year,
      sourceType,
      forCondition: condition,
      snippet: result.snippet,
    });
  }

  return validSources;
}

/**
 * Deduplicate sources by URL
 */
export function deduplicateSources(
  sources: ValidatedSource[],
): ValidatedSource[] {
  const seen = new Set<string>();
  return sources.filter((source) => {
    if (seen.has(source.url)) {
      return false;
    }
    seen.add(source.url);
    return true;
  });
}

/**
 * Sort sources by priority (PubMed first, then dermatology orgs, etc.)
 */
export function sortSourcesByPriority(
  sources: ValidatedSource[],
): ValidatedSource[] {
  const priority: Record<SourceType, number> = {
    pubmed: 1,
    journal: 2,
    dermatology: 3,
    review: 4,
    other: 5,
  };

  return [...sources].sort((a, b) => {
    const aPriority = priority[a.sourceType] || 5;
    const bPriority = priority[b.sourceType] || 5;
    return aPriority - bPriority;
  });
}
