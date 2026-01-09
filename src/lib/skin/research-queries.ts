// Query builder for skin condition research searches

import type { ConditionName } from "@/lib/types/skin-analysis";

// Trusted domains for dermatology research
export const TRUSTED_DOMAINS = [
  // Priority 1: PubMed
  "pubmed.ncbi.nlm.nih.gov",
  "www.ncbi.nlm.nih.gov",
  // Priority 2: Dermatology Organizations
  "aad.org",
  "dermnetnz.org",
  // Priority 3: Medical Institutions
  "mayoclinic.org",
  "clevelandclinic.org",
  // Priority 4: Journals
  "jaad.org",
  "onlinelibrary.wiley.com",
  "sciencedirect.com",
];

// Query templates per condition
const CONDITION_QUERY_TEMPLATES: Record<ConditionName, string[]> = {
  acne: [
    "acne vulgaris treatment evidence-based dermatology",
    "acne topical therapy clinical guidelines",
  ],
  hyperpigmentation: [
    "hyperpigmentation treatment dermatology evidence",
    "melasma topical therapy clinical review",
  ],
  rosacea: [
    "rosacea management guidelines dermatology",
    "rosacea treatment clinical evidence",
  ],
  eczema: [
    "atopic dermatitis treatment guidelines",
    "eczema barrier repair therapy evidence",
  ],
  aging: [
    "skin aging treatment retinoid evidence",
    "photoaging prevention topical therapy",
  ],
  dehydration: [
    "skin barrier hydration treatment",
    "transepidermal water loss prevention skincare",
  ],
  oiliness: [
    "sebum regulation treatment dermatology",
    "oily skin niacinamide clinical evidence",
  ],
  dryness: [
    "xerosis treatment moisturizer clinical",
    "dry skin ceramide therapy evidence",
  ],
  sensitivity: [
    "sensitive skin treatment dermatology",
    "skin barrier dysfunction therapy",
  ],
  // Glass skin metrics
  luminosity: [
    "skin radiance brightening ingredients evidence",
    "vitamin C skin luminosity clinical",
  ],
  texture: [
    "skin texture improvement retinoid evidence",
    "pore refinement smoothness treatment",
  ],
  hydration: [
    "skin hydration hyaluronic acid clinical",
    "moisture barrier ceramide evidence",
  ],
};

// Severity modifiers to add to queries
const SEVERITY_MODIFIERS: Record<string, string[]> = {
  mild: ["topical treatment", "over-the-counter"],
  moderate: ["clinical guidelines", "prescription"],
  severe: ["systemic therapy", "refractory treatment"],
};

// Subtype-specific query additions
const SUBTYPE_QUERIES: Record<string, string> = {
  // Acne subtypes
  blackheads: "comedonal acne treatment",
  whiteheads: "closed comedone treatment",
  papules: "papular acne treatment",
  pustules: "pustular acne treatment",
  nodules: "nodular acne treatment",
  cysts: "cystic acne treatment",
  // Rosacea subtypes
  erythematotelangiectatic: "erythematotelangiectatic rosacea treatment",
  papulopustular: "papulopustular rosacea treatment",
  phymatous: "phymatous rosacea treatment",
  ocular: "ocular rosacea treatment",
  // Hyperpigmentation subtypes
  pih: "post-inflammatory hyperpigmentation treatment",
  melasma: "melasma treatment topical",
  sunspots: "solar lentigo treatment",
  freckles: "ephelides treatment dermatology",
  // Eczema subtypes
  facial: "facial eczema treatment",
  flexural: "flexural eczema treatment",
  hand: "hand eczema treatment",
  discoid: "discoid eczema treatment",
};

/**
 * Build search queries for a specific condition
 */
export function buildConditionQueries(
  condition: ConditionName,
  severity?: "mild" | "moderate" | "severe",
  subtypes?: string[],
): string[] {
  const queries: string[] = [];
  const baseQueries = CONDITION_QUERY_TEMPLATES[condition] || [];

  // Add base queries
  queries.push(...baseQueries);

  // Add severity-modified queries
  if (severity && SEVERITY_MODIFIERS[severity]) {
    const severityTerms = SEVERITY_MODIFIERS[severity];
    queries.push(`${condition} ${severityTerms.join(" ")}`);
  }

  // Add subtype-specific queries
  if (subtypes && subtypes.length > 0) {
    for (const subtype of subtypes) {
      const subtypeQuery = SUBTYPE_QUERIES[subtype];
      if (subtypeQuery) {
        queries.push(subtypeQuery);
      }
    }
  }

  // Limit to 3 unique queries per condition to avoid too many searches
  return [...new Set(queries)].slice(0, 3);
}

/**
 * Get the domain filter string for WebSearch
 */
export function getTrustedDomainsFilter(): string[] {
  return TRUSTED_DOMAINS;
}

/**
 * Build a single comprehensive query for a condition
 */
export function buildPrimaryQuery(
  condition: ConditionName,
  severity?: "mild" | "moderate" | "severe",
): string {
  const baseQuery =
    CONDITION_QUERY_TEMPLATES[condition]?.[0] ||
    `${condition} treatment dermatology`;

  if (severity) {
    const modifier = SEVERITY_MODIFIERS[severity]?.[0] || "";
    return `${baseQuery} ${modifier}`.trim();
  }

  return baseQuery;
}
