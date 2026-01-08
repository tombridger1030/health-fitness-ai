import type {
  FitnessPhase1Result,
  FitnessResearchSource,
  ExerciseEvidence,
  ResearchCategory,
} from "@/lib/types/fitness-analysis";
import {
  searchAcademicPapers,
  buildFitnessQuery,
  type AcademicPaper,
} from "@/lib/fitness/academic-search";
import {
  buildExerciseRegex,
  getSportCategory,
  shouldExcludePaper,
} from "@/lib/fitness/sport-categories";
import { rankPapersByRelevance } from "@/lib/fitness/relevance-scoring";

/**
 * Convert AcademicPaper to FitnessResearchSource
 */
function paperToSource(
  paper: AcademicPaper,
  category: ResearchCategory,
  index: number,
): FitnessResearchSource {
  return {
    id: `${category}_${index + 1}`,
    category,
    title: paper.title,
    authors: paper.authors,
    journal: paper.journal,
    url: paper.url,
    relevance: paper.abstract
      ? paper.abstract.slice(0, 200) + "..."
      : "Relevant research for your fitness goals",
    year: paper.year,
    sourceType: paper.sourceType,
    keyFinding: paper.abstract ? paper.abstract.slice(0, 150) : undefined,
  };
}

export async function POST(req: Request) {
  try {
    console.log(
      "=== FITNESS RESEARCH API CALLED (Multi-Source Academic Search) ===",
    );

    const { phase1, sports, goalDescription, trainingFocus } =
      (await req.json()) as {
        phase1: FitnessPhase1Result;
        sports?: string[];
        goalDescription?: string;
        trainingFocus?: "physique" | "sport";
      };

    if (!phase1) {
      return new Response("No phase1 results provided", { status: 400 });
    }

    // Extract context from Phase 1
    const priorityMuscles = Object.entries(
      phase1.currentPhysique.muscleAssessment,
    )
      .filter(([, v]) => v.priority && v.priority <= 3)
      .sort((a, b) => (a[1].priority || 99) - (b[1].priority || 99))
      .map(([muscle, assessment]) => `${muscle} (${assessment.development})`);

    const context = {
      priorityMuscles,
      goals: phase1.goalAnalysis.primaryGoals,
      sports: sports || [],
      bodyType: phase1.currentPhysique.bodyType,
      goalDescription: goalDescription || "",
    };

    console.log("Research context:", {
      priorityMuscles: context.priorityMuscles,
      goals: context.goals,
      sports: context.sports,
      bodyType: context.bodyType,
      goalDescription: context.goalDescription.slice(0, 50) + "...",
    });

    // Categories to research with real academic APIs
    const categories: ResearchCategory[] = [
      "hypertrophy",
      "bodyComp",
      "sport",
      "recovery",
    ];

    const allSources: FitnessResearchSource[] = [];
    const exerciseEvidence: Record<string, ExerciseEvidence> = {};

    // Search each category in parallel using real academic APIs
    const categoryPromises = categories.map(async (category) => {
      const query = buildFitnessQuery(category, context);
      console.log(`[${category}] Searching: "${query}"`);

      try {
        // Search PubMed, Semantic Scholar, and CrossRef in parallel
        const papers = await searchAcademicPapers(query, 5);

        // Convert to FitnessResearchSource format
        const sources = papers
          .slice(0, 5)
          .map((paper, idx) => paperToSource(paper, category, idx));

        console.log(
          `[${category}] Found ${sources.length} verified papers with URLs`,
        );
        return sources;
      } catch (error) {
        console.error(`Failed to search category ${category}:`, error);
        return [];
      }
    });

    // Wait for all category searches to complete
    const categoryResults = await Promise.all(categoryPromises);

    // Flatten results
    for (const sources of categoryResults) {
      allSources.push(...sources);
    }

    console.log(
      `=== RESEARCH COMPLETE: ${allSources.length} verified papers ===`,
    );
    console.log(
      "By category:",
      categories.map(
        (c) => `${c}: ${allSources.filter((s) => s.category === c).length}`,
      ),
    );

    // Get sport category for filtering
    const userSport = context.sports[0] || "";
    const sportCategory = userSport ? getSportCategory(userSport) : "general";

    // Filter out papers that mention irrelevant sports (Stage 1 filter)
    const filteredSources = allSources.filter((source) => {
      const textToCheck = `${source.title || ""} ${source.relevance || ""} ${source.keyFinding || ""}`;
      const shouldExclude = shouldExcludePaper(textToCheck, sportCategory);
      if (shouldExclude) {
        console.log(
          `[Filter] Excluded irrelevant paper: "${source.title?.slice(0, 50)}..."`,
        );
      }
      return !shouldExclude;
    });

    console.log(
      `[Filter] Kept ${filteredSources.length}/${allSources.length} papers after sport relevance filter`,
    );

    // Stage 2: Rank papers by goal-first relevance
    const rankedSources = rankPapersByRelevance(filteredSources, {
      sports: context.sports,
      goals: context.goals,
      goalDescription: context.goalDescription,
      trainingFocus: trainingFocus || "physique",
    });

    console.log(
      `[Ranking] Top 3 papers by relevance:`,
      rankedSources.slice(0, 3).map((p) => ({
        title: p.title?.slice(0, 40) + "...",
        score: p.relevanceScore?.toFixed(2),
      })),
    );

    // Build sport-specific exercise regex
    const exercisePatterns = buildExerciseRegex(userSport || "general");
    console.log(
      `[Exercise] Using sport-specific patterns for: ${userSport || "general fitness"}`,
    );

    // Extract exercise evidence from ALL research categories (not just hypertrophy)
    for (const source of rankedSources) {
      const textToSearch = `${source.title || ""} ${source.relevance || ""} ${source.keyFinding || ""}`;
      const matches = [...textToSearch.matchAll(exercisePatterns)];

      for (const match of matches) {
        const exerciseName = match[0].toLowerCase();
        if (!exerciseEvidence[exerciseName]) {
          exerciseEvidence[exerciseName] = {
            forMuscles: priorityMuscles.map((m) => m.split(" ")[0]),
            mechanism: source.keyFinding || source.relevance,
            evidenceLevel: source.category === "sport" ? "strong" : "moderate",
            keyStudy: source.title,
            sourceId: source.id, // Link to specific paper
          };
          console.log(
            `[Exercise] Found "${exerciseName}" in ${source.category} paper`,
          );
        }
      }
    }

    console.log(
      `[Exercise] Extracted ${Object.keys(exerciseEvidence).length} exercises with evidence`,
    );

    // Return verified research data with real URLs (filtered + ranked by relevance)
    return Response.json({
      sources: rankedSources,
      exerciseEvidence,
      sportWarmupProtocols: {},
    });
  } catch (error) {
    console.error("=== FITNESS RESEARCH ERROR ===", error);
    return new Response("Research failed", { status: 500 });
  }
}
