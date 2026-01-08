/**
 * Relevance Scoring System for Research Papers
 *
 * Two-stage approach:
 * 1. Stage 1: Sport Filter (Gate) - handled in research-fitness route
 * 2. Stage 2: Goal-First Ranking (Score) - handled here
 *
 * Dynamic Weights based on trainingFocus:
 *
 * PHYSIQUE FOCUS (default):
 * - Goal Match: 50% (prioritize aesthetics)
 * - Sport Relevance: 15%
 * - Recency: 15%
 * - Citation Score: 12%
 * - Source Authority: 8%
 *
 * SPORT FOCUS:
 * - Goal Match: 30%
 * - Sport Relevance: 35% (prioritize sport performance)
 * - Recency: 15%
 * - Citation Score: 12%
 * - Source Authority: 8%
 */

import type { FitnessResearchSource } from "@/lib/types/fitness-analysis";
import { getSportRelevanceScore } from "./sport-categories";

interface ScoringContext {
  sports: string[];
  goals: string[];
  goalDescription: string;
  trainingFocus?: "physique" | "sport";
}

interface ScoredPaper extends FitnessResearchSource {
  relevanceScore: number;
  scoreBreakdown: {
    goalMatch: number;
    sportRelevance: number;
    recency: number;
    citationScore: number;
    sourceAuthority: number;
  };
}

// Goal-related keywords for matching
const GOAL_KEYWORDS: Record<string, string[]> = {
  strength: [
    "strength",
    "strong",
    "power",
    "force",
    "maximal",
    "1rm",
    "max",
    "intensity",
  ],
  hypertrophy: [
    "hypertrophy",
    "muscle growth",
    "muscle mass",
    "muscle size",
    "volume",
    "bodybuilding",
  ],
  fat_loss: [
    "fat loss",
    "weight loss",
    "body composition",
    "lean mass",
    "cut",
    "deficit",
    "metabolic",
  ],
  conditioning: [
    "conditioning",
    "endurance",
    "fitness",
    "cardio",
    "aerobic",
    "stamina",
  ],
  performance: [
    "performance",
    "competition",
    "athlete",
    "sport performance",
    "competitive",
  ],
  injury_prevention: [
    "injury",
    "prevention",
    "rehab",
    "recovery",
    "prehab",
    "mobility",
  ],
};

/**
 * Calculate goal match score (0-1)
 * Higher weight given to title matches vs abstract matches
 */
function calculateGoalMatch(
  paper: FitnessResearchSource,
  context: ScoringContext,
): number {
  const titleLower = (paper.title || "").toLowerCase();
  const abstractLower =
    `${paper.relevance || ""} ${paper.keyFinding || ""}`.toLowerCase();
  const goalLower = context.goalDescription.toLowerCase();

  let score = 0;
  let matchCount = 0;

  // Check user's explicit goals
  for (const goal of context.goals) {
    const goalTerms = goal.toLowerCase().split(" ");
    for (const term of goalTerms) {
      if (term.length > 3) {
        // Skip short words
        if (titleLower.includes(term)) {
          score += 0.3;
          matchCount++;
        } else if (abstractLower.includes(term)) {
          score += 0.15;
          matchCount++;
        }
      }
    }
  }

  // Check goal keywords from categories
  for (const [category, keywords] of Object.entries(GOAL_KEYWORDS)) {
    // Check if user's goal description mentions this category
    const categoryRelevant = keywords.some((kw) => goalLower.includes(kw));

    if (categoryRelevant) {
      for (const keyword of keywords) {
        if (titleLower.includes(keyword)) {
          score += 0.25;
          matchCount++;
          break; // Only count once per category
        } else if (abstractLower.includes(keyword)) {
          score += 0.1;
          matchCount++;
          break;
        }
      }
    }
  }

  // Normalize score
  return Math.min(1, score);
}

/**
 * Calculate recency score (0-1)
 * Newer papers get higher scores
 */
function calculateRecencyScore(year?: number): number {
  if (!year) return 0.3;

  const currentYear = new Date().getFullYear();
  const age = currentYear - year;

  if (age <= 0) return 1.0; // This year or future (preprint)
  if (age === 1) return 0.9;
  if (age === 2) return 0.7;
  if (age === 3) return 0.5;
  if (age === 4) return 0.3;
  return 0.2; // Older than 4 years
}

/**
 * Calculate source authority score (0-1)
 * PubMed > Semantic Scholar > CrossRef/DOI > Other
 */
function calculateSourceAuthority(sourceType?: string, url?: string): number {
  if (sourceType === "pubmed" || url?.includes("pubmed")) return 1.0;
  if (url?.includes("semanticscholar")) return 0.8;
  if (sourceType === "journal" || url?.includes("doi.org")) return 0.7;
  if (sourceType === "study") return 0.6;
  return 0.4;
}

/**
 * Calculate citation score (0-1)
 * Normalized against the max citations in the result set
 */
function calculateCitationScore(
  citationCount: number | undefined,
  maxCitations: number,
): number {
  if (!citationCount || maxCitations === 0) return 0.3;
  return Math.min(1, citationCount / maxCitations);
}

/**
 * Get dynamic weights based on training focus
 * Physique focus: prioritize goal match (aesthetics, body transformation)
 * Sport focus: prioritize sport relevance (performance, competition)
 */
function getWeights(trainingFocus: "physique" | "sport" = "physique") {
  if (trainingFocus === "physique") {
    return {
      goalMatch: 0.5, // Higher - prioritize aesthetics
      sportRelevance: 0.15, // Lower - sport is secondary
      recency: 0.15,
      citationScore: 0.12,
      sourceAuthority: 0.08,
    };
  } else {
    return {
      goalMatch: 0.3, // Lower
      sportRelevance: 0.35, // Higher - prioritize sport
      recency: 0.15,
      citationScore: 0.12,
      sourceAuthority: 0.08,
    };
  }
}

/**
 * Score a single paper based on relevance to user context
 */
export function scorePaper(
  paper: FitnessResearchSource,
  context: ScoringContext,
  maxCitations: number,
): ScoredPaper {
  const textForSportMatch = `${paper.title || ""} ${paper.relevance || ""} ${paper.keyFinding || ""}`;

  const goalMatch = calculateGoalMatch(paper, context);
  const sportRelevance = getSportRelevanceScore(
    textForSportMatch,
    context.sports,
  );
  const recency = calculateRecencyScore(paper.year);
  const citationScore = calculateCitationScore(undefined, maxCitations); // We don't have citation count in sources
  const sourceAuthority = calculateSourceAuthority(paper.sourceType, paper.url);

  // Get dynamic weights based on training focus
  const weights = getWeights(context.trainingFocus);

  // Weighted sum (must add to 1.0)
  const relevanceScore =
    goalMatch * weights.goalMatch +
    sportRelevance * weights.sportRelevance +
    recency * weights.recency +
    citationScore * weights.citationScore +
    sourceAuthority * weights.sourceAuthority;

  return {
    ...paper,
    relevanceScore,
    scoreBreakdown: {
      goalMatch,
      sportRelevance,
      recency,
      citationScore,
      sourceAuthority,
    },
  };
}

/**
 * Score and rank all papers by relevance
 * Returns papers sorted by relevance score (descending)
 */
export function rankPapersByRelevance(
  papers: FitnessResearchSource[],
  context: ScoringContext,
): ScoredPaper[] {
  // Find max citations for normalization (we don't have this data currently)
  const maxCitations = 100; // Default since we don't track citations in sources

  // Score all papers
  const scoredPapers = papers.map((paper) =>
    scorePaper(paper, context, maxCitations),
  );

  // Sort by relevance score (descending)
  scoredPapers.sort((a, b) => b.relevanceScore - a.relevanceScore);

  return scoredPapers;
}

/**
 * Get top N papers per category, ranked by relevance
 */
export function getTopPapersPerCategory(
  papers: FitnessResearchSource[],
  context: ScoringContext,
  topN: number = 3,
): FitnessResearchSource[] {
  const categories = ["hypertrophy", "bodyComp", "sport", "recovery"] as const;
  const result: FitnessResearchSource[] = [];

  for (const category of categories) {
    const categoryPapers = papers.filter((p) => p.category === category);
    const ranked = rankPapersByRelevance(categoryPapers, context);
    result.push(...ranked.slice(0, topN));
  }

  // Final sort by relevance across all categories
  const finalRanked = rankPapersByRelevance(result, context);
  return finalRanked;
}
