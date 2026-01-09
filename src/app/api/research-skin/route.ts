/**
 * Research API for skin analysis - OPTIMIZED VERSION
 *
 * Replaces real-time paper searching with instant database lookup.
 * Results come from pre-curated evidence-database.ts and product-database.ts
 *
 * Performance: <100ms instead of 5-15 seconds
 */

import type {
  Phase1Result,
  ResearchSource,
  ResearchStreamEvent,
  ConditionName,
  AcneSubtypeClassification,
  AcneSubtype,
} from "@/lib/types/skin-analysis";
import {
  getIngredientsForCondition,
  getTreatmentForCondition,
  getIngredientById,
  INGREDIENT_EVIDENCE,
  ACNE_SUBTYPE_TREATMENTS,
  type IngredientEvidence as DBIngredientEvidence,
  type GlassSkinMetric,
} from "@/lib/skin/evidence-database";
import {
  getProductsForCondition,
  getProductsByIngredient,
} from "@/lib/skin/product-database";

/**
 * Convert database ingredient evidence to API format
 */
function convertToApiFormat(evidence: DBIngredientEvidence): {
  forConditions: string[];
  mechanism: string;
  evidenceLevel: "strong" | "moderate" | "emerging";
  keyStudy?: string;
} {
  return {
    forConditions: evidence.conditions,
    mechanism: evidence.mechanism,
    evidenceLevel: evidence.evidenceLevel,
    keyStudy: evidence.citations[0]?.title,
  };
}

/**
 * Convert database citations to research sources
 */
function citationsToSources(
  evidence: DBIngredientEvidence,
  forCondition: string,
): ResearchSource[] {
  return evidence.citations.map((citation) => ({
    title: citation.title,
    url: citation.url,
    relevance: evidence.mechanism.slice(0, 200),
    year: citation.year,
    sourceType: "pubmed" as const,
    forCondition,
    authors: "et al.",
    journal: citation.journal,
    pmid: citation.pmid,
  }));
}

/**
 * Determine weakest glass skin metric from phase1 results
 */
function getWeakestMetric(phase1: Phase1Result): GlassSkinMetric | undefined {
  const metrics = phase1.glassSkinMetrics;
  if (!metrics) return undefined;

  let weakest: GlassSkinMetric = "luminosity";
  let lowestScore = metrics.luminosity.score;

  if (metrics.texture.score < lowestScore) {
    weakest = "texture";
    lowestScore = metrics.texture.score;
  }
  if (metrics.hydration.score < lowestScore) {
    weakest = "hydration";
  }

  return weakest;
}

/**
 * Get ingredients for acne subtypes based on classification
 * This provides targeted ingredients based on the specific lesion types detected
 */
function getIngredientsForAcneSubtypes(
  classification: AcneSubtypeClassification,
): DBIngredientEvidence[] {
  const ingredients: DBIngredientEvidence[] = [];
  const addedIds = new Set<string>();

  // Determine which subtypes are present (prioritize severe > inflammatory > comedonal)
  const subtypes: AcneSubtype[] = [];
  if (classification.severe) subtypes.push("severe");
  if (classification.inflammatory) subtypes.push("inflammatory");
  if (classification.comedonal) subtypes.push("comedonal");

  console.log(
    `Acne subtype lookup: ${subtypes.join(", ")} (prioritized order)`,
  );

  // For each subtype, get primary and secondary ingredients
  for (const subtype of subtypes) {
    const treatment = ACNE_SUBTYPE_TREATMENTS[subtype];
    if (!treatment) continue;

    // Add primary ingredients first
    for (const ingredientId of treatment.primaryIngredients) {
      if (!addedIds.has(ingredientId)) {
        const evidence = getIngredientById(ingredientId);
        if (evidence) {
          ingredients.push(evidence);
          addedIds.add(ingredientId);
          console.log(
            `  Added primary: ${ingredientId} for ${subtype} (${treatment.primaryMechanisms.join(", ")})`,
          );
        }
      }
    }

    // Add secondary ingredients
    for (const ingredientId of treatment.secondaryIngredients) {
      if (!addedIds.has(ingredientId)) {
        const evidence = getIngredientById(ingredientId);
        if (evidence) {
          ingredients.push(evidence);
          addedIds.add(ingredientId);
          console.log(`  Added secondary: ${ingredientId} for ${subtype}`);
        }
      }
    }
  }

  return ingredients;
}

export async function POST(req: Request) {
  console.log("=== RESEARCH API CALLED (Database Lookup - Optimized) ===");
  const startTime = performance.now();

  const { phase1 } = (await req.json()) as { phase1: Phase1Result };

  if (!phase1) {
    return new Response("No phase1 results provided", { status: 400 });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const allSources: ResearchSource[] = [];
        const ingredientEvidence: Record<
          string,
          {
            forConditions: string[];
            mechanism: string;
            evidenceLevel: "strong" | "moderate" | "emerging";
            keyStudy?: string;
          }
        > = {};

        console.log(
          "Looking up evidence for conditions:",
          phase1.conditions.map((c) => c.name),
        );

        // Check if we have acne subtype details for targeted lookup
        const hasAcneSubtypes =
          phase1.acneDetails &&
          phase1.conditions.some((c) => c.name === "acne");
        if (hasAcneSubtypes) {
          console.log(
            "Acne subtype details found:",
            JSON.stringify(phase1.acneDetails?.classification),
          );
        }

        // Process each condition with instant database lookup
        for (const condition of phase1.conditions) {
          const conditionName = condition.name as ConditionName;

          // Send search start event (for UI compatibility)
          const startEvent: ResearchStreamEvent = {
            type: "search_start",
            condition: conditionName,
            query:
              conditionName === "acne" && hasAcneSubtypes
                ? `Database lookup: acne (subtype-aware: ${phase1.acneDetails?.dominantSubtype})`
                : `Database lookup: ${conditionName}`,
          };
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(startEvent)}\n\n`),
          );

          // Use subtype-specific lookup for acne if acneDetails available
          let ingredients: DBIngredientEvidence[];
          if (conditionName === "acne" && phase1.acneDetails) {
            // SUBTYPE-AWARE ACNE LOOKUP
            console.log("Using subtype-aware acne ingredient lookup");
            ingredients = getIngredientsForAcneSubtypes(
              phase1.acneDetails.classification,
            );

            // Log referral recommendation if severe
            if (phase1.acneDetails.dermatologistReferral) {
              console.log(
                "⚠️ Dermatologist referral recommended - severe acne detected",
              );
            }
          } else {
            // Standard lookup for non-acne conditions or legacy acne (no subtypes)
            ingredients = getIngredientsForCondition(conditionName);
          }

          const treatment = getTreatmentForCondition(conditionName);

          // Collect sources from ingredient citations
          let sourcesFound = 0;
          for (const ingredient of ingredients) {
            // Add to ingredient evidence
            ingredientEvidence[ingredient.ingredient] =
              convertToApiFormat(ingredient);

            // Convert citations to research sources
            const sources = citationsToSources(ingredient, conditionName);
            allSources.push(...sources);
            sourcesFound += sources.length;
          }

          console.log(
            `Found ${ingredients.length} ingredients, ${sourcesFound} citations for ${conditionName}${conditionName === "acne" && hasAcneSubtypes ? ` (subtype: ${phase1.acneDetails?.dominantSubtype})` : ""}`,
          );

          // Send completion event
          const completeEvent: ResearchStreamEvent = {
            type: "search_complete",
            condition: conditionName,
            sourcesFound,
          };
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(completeEvent)}\n\n`),
          );
        }

        // =====================================================================
        // GLASS SKIN RESEARCH (Always run - even if no conditions)
        // =====================================================================
        const weakestMetric = getWeakestMetric(phase1);

        // Send glass skin search start event
        const glassSkinStartEvent: ResearchStreamEvent = {
          type: "search_start",
          condition: "glass_skin" as ConditionName,
          query: `Database lookup: glass skin (${weakestMetric || "general"})`,
        };
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(glassSkinStartEvent)}\n\n`),
        );

        // Get glass skin ingredients based on weakest metric
        if (weakestMetric) {
          const glassIngredients = getIngredientsForCondition(weakestMetric);
          let glassSourcesFound = 0;

          for (const ingredient of glassIngredients) {
            ingredientEvidence[ingredient.ingredient] =
              convertToApiFormat(ingredient);
            const sources = citationsToSources(
              ingredient,
              "glass_skin_optimization",
            );
            allSources.push(...sources);
            glassSourcesFound += sources.length;
          }

          console.log(
            `Found ${glassIngredients.length} ingredients, ${glassSourcesFound} citations for glass skin (${weakestMetric})`,
          );
        }

        // Send glass skin search complete event
        const glassSkinCompleteEvent: ResearchStreamEvent = {
          type: "search_complete",
          condition: "glass_skin" as ConditionName,
          sourcesFound: allSources.filter(
            (s) => s.forCondition === "glass_skin_optimization",
          ).length,
        };
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(glassSkinCompleteEvent)}\n\n`),
        );

        // Deduplicate sources by URL
        const uniqueSources = allSources.filter(
          (source, index, self) =>
            index === self.findIndex((s) => s.url === source.url),
        );

        // Sort by year (newest first)
        uniqueSources.sort((a, b) => b.year - a.year);

        // Send sources event
        const sourcesEvent: ResearchStreamEvent = {
          type: "sources",
          data: uniqueSources,
        };
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(sourcesEvent)}\n\n`),
        );

        // Send ingredient evidence event
        const evidenceEvent: ResearchStreamEvent = {
          type: "ingredient_evidence",
          data: ingredientEvidence,
        };
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(evidenceEvent)}\n\n`),
        );

        // Send completion event
        const completeEvent: ResearchStreamEvent = {
          type: "complete",
        };
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(completeEvent)}\n\n`),
        );

        const duration = performance.now() - startTime;
        console.log("=== RESEARCH STREAM COMPLETE ===");
        console.log(`Total sources found: ${uniqueSources.length}`);
        console.log(`Duration: ${duration.toFixed(2)}ms`);

        controller.close();
      } catch (error) {
        console.error("=== RESEARCH STREAM ERROR ===", error);
        const errorEvent: ResearchStreamEvent = {
          type: "error",
          condition: "all",
          message:
            error instanceof Error ? error.message : "Research stream failed",
        };
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(errorEvent)}\n\n`),
        );
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
