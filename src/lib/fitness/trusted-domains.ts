/**
 * Trusted domains for fitness research sources
 * Only URLs from these domains will be included in results
 */

export const TRUSTED_DOMAINS = [
  // Academic databases
  "pubmed.ncbi.nlm.nih.gov",
  "ncbi.nlm.nih.gov",
  "doi.org",
  "semanticscholar.org",

  // Major journal publishers
  "journals.lww.com", // Wolters Kluwer (JSCR, MSSE)
  "tandfonline.com", // Taylor & Francis (Sports Medicine)
  "onlinelibrary.wiley.com", // Wiley
  "sciencedirect.com", // Elsevier
  "springer.com", // Springer
  "link.springer.com",
  "bmj.com", // British Journal of Sports Medicine
  "bjsm.bmj.com",

  // Fitness organizations
  "nsca.com",
  "acsm.org",
  "strongerbyscience.com",

  // Medical institutions
  "mayoclinic.org",
  "clevelandclinic.org",
  "nih.gov",
] as const;

export type TrustedDomain = (typeof TRUSTED_DOMAINS)[number];

/**
 * Check if a URL is from a trusted domain
 */
export function isFromTrustedDomain(url: string): boolean {
  if (!url || !url.startsWith("https://")) {
    return false;
  }

  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();

    return TRUSTED_DOMAINS.some(
      (domain) => hostname === domain || hostname.endsWith(`.${domain}`),
    );
  } catch {
    return false;
  }
}

/**
 * Extract domain from URL for display
 */
export function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace("www.", "");
  } catch {
    return "";
  }
}

/**
 * Get source type based on domain
 */
export function getSourceTypeFromDomain(
  url: string,
): "pubmed" | "journal" | "study" | "other" {
  const domain = extractDomain(url);

  if (domain.includes("pubmed") || domain.includes("ncbi.nlm.nih.gov")) {
    return "pubmed";
  }

  if (
    domain.includes("doi.org") ||
    domain.includes("journals") ||
    domain.includes("wiley") ||
    domain.includes("springer") ||
    domain.includes("sciencedirect") ||
    domain.includes("tandfonline") ||
    domain.includes("bmj")
  ) {
    return "journal";
  }

  if (
    domain.includes("nsca") ||
    domain.includes("acsm") ||
    domain.includes("strongerbyscience")
  ) {
    return "study";
  }

  return "other";
}

/**
 * Validate and clean a research source URL
 */
export function validateSourceUrl(url: string): string | null {
  if (!url) return null;

  // Ensure https
  let cleanUrl = url.trim();
  if (cleanUrl.startsWith("http://")) {
    cleanUrl = cleanUrl.replace("http://", "https://");
  }

  if (!cleanUrl.startsWith("https://")) {
    return null;
  }

  // Check trusted domain
  if (!isFromTrustedDomain(cleanUrl)) {
    return null;
  }

  return cleanUrl;
}
