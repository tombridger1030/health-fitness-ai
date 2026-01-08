/**
 * Research API for skin analysis
 *
 * Uses real academic APIs (PubMed, Semantic Scholar, CrossRef) instead of
 * Claude-generated URLs. This ensures:
 * - Verifiable, real research papers
 * - Consistent results on each run
 * - Papers from 2022+ only
 * - Proper deduplication and sorting
 */

import type {
  Phase1Result,
  ResearchSource,
  ResearchStreamEvent,
  IngredientEvidence,
  ConditionName,
} from "@/lib/types/skin-analysis";
import {
  searchConditionPapers,
  buildDermatologyQuery,
  searchGlassSkinPapers,
  buildGlassSkinQuery,
  type AcademicPaper,
  type GlassSkinUserContext,
} from "@/lib/skin/academic-search";

/**
 * Convert academic paper to research source format
 */
function paperToResearchSource(
  paper: AcademicPaper,
  condition: string,
): ResearchSource {
  return {
    title: paper.title,
    url: paper.url,
    relevance: paper.abstract
      ? paper.abstract.slice(0, 200) + "..."
      : `Research paper on ${condition} treatment`,
    year: paper.year,
    sourceType: paper.sourceType,
    forCondition: paper.forCondition || condition,
    authors: paper.authors,
    journal: paper.journal,
    citationCount: paper.citationCount,
    doi: paper.doi,
    pmid: paper.pmid,
  };
}

/**
 * Extract ingredient evidence based on conditions
 * Uses well-established dermatology knowledge
 */
function getIngredientEvidence(
  conditions: string[],
): Record<string, IngredientEvidence> {
  const evidence: Record<string, IngredientEvidence> = {};

  if (conditions.includes("acne")) {
    evidence["Salicylic Acid"] = {
      forConditions: ["acne", "oiliness"],
      mechanism:
        "Beta hydroxy acid that penetrates pores to dissolve sebum and dead skin cells",
      evidenceLevel: "strong",
      keyStudy: "Multiple RCTs demonstrate efficacy for comedonal acne",
    };
    evidence["Benzoyl Peroxide"] = {
      forConditions: ["acne"],
      mechanism:
        "Antimicrobial agent that kills Cutibacterium acnes bacteria and reduces inflammation",
      evidenceLevel: "strong",
      keyStudy: "Gold standard OTC treatment per AAD guidelines",
    };
    evidence["Niacinamide"] = {
      forConditions: ["acne", "oiliness", "hyperpigmentation"],
      mechanism:
        "Reduces sebum production, anti-inflammatory, inhibits melanosome transfer",
      evidenceLevel: "strong",
      keyStudy: "4% niacinamide shown comparable to 1% clindamycin",
    };
    evidence["Retinoids"] = {
      forConditions: ["acne", "aging", "hyperpigmentation"],
      mechanism:
        "Normalizes follicular keratinization, increases cell turnover, stimulates collagen",
      evidenceLevel: "strong",
      keyStudy: "First-line treatment per American Academy of Dermatology",
    };
  }

  if (conditions.includes("hyperpigmentation")) {
    if (!evidence["Niacinamide"]) {
      evidence["Niacinamide"] = {
        forConditions: ["hyperpigmentation", "acne"],
        mechanism: "Inhibits melanosome transfer to keratinocytes",
        evidenceLevel: "strong",
        keyStudy: "5% shown to reduce hyperpigmentation in 4-8 weeks",
      };
    }
    evidence["Vitamin C"] = {
      forConditions: ["hyperpigmentation", "aging"],
      mechanism:
        "Inhibits tyrosinase enzyme in melanin synthesis, antioxidant protection",
      evidenceLevel: "strong",
      keyStudy:
        "15-20% L-ascorbic acid shown effective for photodamage and PIH",
    };
    evidence["Alpha Arbutin"] = {
      forConditions: ["hyperpigmentation"],
      mechanism:
        "Tyrosinase inhibitor, releases hydroquinone gradually for safer brightening",
      evidenceLevel: "moderate",
      keyStudy: "Clinical trials show comparable efficacy to hydroquinone",
    };
    evidence["Tranexamic Acid"] = {
      forConditions: ["hyperpigmentation"],
      mechanism:
        "Inhibits plasmin activity to reduce melanocyte stimulation from UV damage",
      evidenceLevel: "strong",
      keyStudy: "Effective for melasma per systematic reviews",
    };
  }

  if (conditions.includes("rosacea")) {
    evidence["Azelaic Acid"] = {
      forConditions: ["rosacea", "acne", "hyperpigmentation"],
      mechanism:
        "Anti-inflammatory, antimicrobial, normalizes keratinization, mild tyrosinase inhibitor",
      evidenceLevel: "strong",
      keyStudy: "15-20% formulations approved for papulopustular rosacea",
    };
    evidence["Niacinamide"] = evidence["Niacinamide"] || {
      forConditions: ["rosacea"],
      mechanism: "Strengthens skin barrier, anti-inflammatory",
      evidenceLevel: "strong",
      keyStudy: "Improves skin barrier function in rosacea patients",
    };
    evidence["Centella Asiatica"] = {
      forConditions: ["rosacea", "sensitivity"],
      mechanism:
        "Anti-inflammatory, promotes collagen synthesis, wound healing",
      evidenceLevel: "moderate",
      keyStudy: "Madecassoside reduces TNF-alpha and IL-1beta",
    };
  }

  if (conditions.includes("dryness") || conditions.includes("dehydration")) {
    evidence["Hyaluronic Acid"] = {
      forConditions: ["dryness", "dehydration"],
      mechanism:
        "Humectant that binds 1000x its weight in water molecules in the skin",
      evidenceLevel: "strong",
      keyStudy: "Improves skin hydration and reduces TEWL in clinical trials",
    };
    evidence["Ceramides"] = {
      forConditions: ["dryness", "eczema", "sensitivity"],
      mechanism:
        "Restores skin barrier lipid matrix (ceramide-cholesterol-fatty acid ratio)",
      evidenceLevel: "strong",
      keyStudy: "Essential for atopic dermatitis barrier repair per guidelines",
    };
    evidence["Squalane"] = {
      forConditions: ["dryness"],
      mechanism: "Emollient that mimics skin's natural sebum, non-comedogenic",
      evidenceLevel: "moderate",
      keyStudy: "Improves skin hydration without occlusion",
    };
  }

  if (conditions.includes("eczema")) {
    evidence["Ceramides"] = evidence["Ceramides"] || {
      forConditions: ["eczema", "dryness", "sensitivity"],
      mechanism: "Restores skin barrier lipid matrix",
      evidenceLevel: "strong",
      keyStudy: "First-line adjunct therapy per atopic dermatitis guidelines",
    };
    evidence["Colloidal Oatmeal"] = {
      forConditions: ["eczema", "sensitivity"],
      mechanism:
        "Anti-inflammatory avenanthramides, restores skin pH, forms protective film",
      evidenceLevel: "strong",
      keyStudy: "FDA-approved for eczema symptom relief",
    };
  }

  if (conditions.includes("aging")) {
    evidence["Retinoids"] = evidence["Retinoids"] || {
      forConditions: ["aging", "hyperpigmentation"],
      mechanism:
        "Increases cell turnover, stimulates collagen synthesis, reduces fine lines",
      evidenceLevel: "strong",
      keyStudy: "Most evidence-backed anti-aging ingredient (decades of RCTs)",
    };
    evidence["Vitamin C"] = evidence["Vitamin C"] || {
      forConditions: ["aging", "hyperpigmentation"],
      mechanism:
        "Essential cofactor for collagen synthesis, antioxidant protection from UV",
      evidenceLevel: "strong",
      keyStudy: "Synergistic with vitamin E and ferulic acid",
    };
    evidence["Peptides"] = {
      forConditions: ["aging"],
      mechanism:
        "Signal peptides stimulate collagen/elastin production, carrier peptides deliver copper",
      evidenceLevel: "moderate",
      keyStudy: "Matrixyl and copper peptides show wrinkle reduction",
    };
  }

  if (conditions.includes("sensitivity")) {
    evidence["Centella Asiatica"] = evidence["Centella Asiatica"] || {
      forConditions: ["sensitivity", "rosacea"],
      mechanism:
        "Anti-inflammatory, promotes wound healing, strengthens barrier",
      evidenceLevel: "moderate",
      keyStudy: "Reduces skin sensitivity markers in clinical trials",
    };
    evidence["Allantoin"] = {
      forConditions: ["sensitivity"],
      mechanism: "Promotes cell proliferation, soothing, keratolytic",
      evidenceLevel: "moderate",
      keyStudy: "Improves wound healing and skin smoothness",
    };
  }

  return evidence;
}

/**
 * Extract glass skin ingredient evidence based on metrics
 * These are ingredients specifically for glass skin optimization
 */
function getGlassSkinIngredientEvidence(
  weakestMetric?: "luminosity" | "texture" | "hydration",
): Record<string, IngredientEvidence> {
  const evidence: Record<string, IngredientEvidence> = {};

  // Core glass skin ingredients (always include)
  evidence["Hyaluronic Acid (Multi-Molecular Weight)"] = {
    forConditions: ["glass_skin", "hydration"],
    mechanism:
      "Multiple molecular weights penetrate different skin layers for comprehensive hydration and plumping",
    evidenceLevel: "strong",
    keyStudy:
      "Multi-weight HA shown superior hydration vs single-weight in clinical trials",
  };

  evidence["Niacinamide (5-10%)"] = {
    forConditions: ["glass_skin", "luminosity", "texture"],
    mechanism:
      "Brightening via melanosome transfer inhibition, sebum regulation, pore minimizing",
    evidenceLevel: "strong",
    keyStudy:
      "4-5% shows significant improvement in skin radiance and texture at 8 weeks",
  };

  // Luminosity-specific ingredients
  if (!weakestMetric || weakestMetric === "luminosity") {
    evidence["Vitamin C (15-20% L-Ascorbic Acid)"] = {
      forConditions: ["glass_skin", "luminosity", "aging"],
      mechanism:
        "Tyrosinase inhibition for brightening, antioxidant protection, collagen synthesis cofactor",
      evidenceLevel: "strong",
      keyStudy:
        "Duke patent studies show 15% LAA with E+ferulic provides 8x photoprotection",
    };

    evidence["Fermented Extracts (Galactomyces/Bifida)"] = {
      forConditions: ["glass_skin", "luminosity"],
      mechanism:
        "Enhanced ingredient penetration, microbiome support, skin radiance from saccharomyces ferment",
      evidenceLevel: "moderate",
      keyStudy:
        "Korean clinical studies show improved skin luminosity at 4 weeks",
    };

    evidence["Tranexamic Acid (2%+)"] = {
      forConditions: ["glass_skin", "luminosity", "hyperpigmentation"],
      mechanism:
        "Inhibits plasmin to reduce melanocyte stimulation, prevents UV-induced pigmentation",
      evidenceLevel: "strong",
      keyStudy: "Systematic reviews confirm efficacy for melasma and PIH",
    };
  }

  // Texture-specific ingredients
  if (!weakestMetric || weakestMetric === "texture") {
    evidence["Retinoids (0.3-1% Retinol or Retinaldehyde)"] = {
      forConditions: ["glass_skin", "texture", "aging"],
      mechanism:
        "Accelerates cell turnover, stimulates collagen, refines pores, smooths texture",
      evidenceLevel: "strong",
      keyStudy:
        "Decades of RCTs establish retinoids as gold standard for texture",
    };

    evidence["BHA (2% Salicylic Acid)"] = {
      forConditions: ["glass_skin", "texture", "acne"],
      mechanism:
        "Oil-soluble exfoliation penetrates pores, dissolves sebum plugs, reduces pore appearance",
      evidenceLevel: "strong",
      keyStudy: "FDA-approved for acne, clinical evidence for pore refinement",
    };

    evidence["PHAs (Gluconolactone/Lactobionic Acid)"] = {
      forConditions: ["glass_skin", "texture", "sensitivity"],
      mechanism:
        "Gentle exfoliation without irritation, humectant properties, suitable for sensitive skin",
      evidenceLevel: "moderate",
      keyStudy: "Studies show comparable efficacy to AHAs with less irritation",
    };
  }

  // Hydration-specific ingredients
  if (!weakestMetric || weakestMetric === "hydration") {
    evidence["Ceramides (1, 3, 6-II Complex)"] = {
      forConditions: ["glass_skin", "hydration", "barrier"],
      mechanism:
        "Restores lipid barrier matrix at optimal ratios, prevents TEWL, improves skin bounce",
      evidenceLevel: "strong",
      keyStudy: "Essential for barrier repair per dermatology guidelines",
    };

    evidence["Snail Mucin (Secretion Filtrate)"] = {
      forConditions: ["glass_skin", "hydration"],
      mechanism:
        "Rich in glycosaminoglycans, promotes wound healing, provides humectant hydration",
      evidenceLevel: "moderate",
      keyStudy: "Clinical studies show improved hydration and wound healing",
    };

    evidence["Squalane"] = {
      forConditions: ["glass_skin", "hydration"],
      mechanism:
        "Biomimetic emollient that mirrors skin's natural sebum, non-comedogenic moisture seal",
      evidenceLevel: "moderate",
      keyStudy:
        "Improves skin hydration and barrier function without occlusion",
    };

    evidence["Centella Asiatica (Madecassoside)"] = {
      forConditions: ["glass_skin", "hydration", "sensitivity"],
      mechanism:
        "Anti-inflammatory, promotes collagen synthesis, accelerates barrier repair",
      evidenceLevel: "strong",
      keyStudy: "Reduces TNF-alpha and IL-1beta, improves barrier function",
    };
  }

  return evidence;
}

/**
 * Determine weakest glass skin metric from phase1 results
 */
function getWeakestMetric(
  phase1: Phase1Result,
): "luminosity" | "texture" | "hydration" | undefined {
  const metrics = phase1.glassSkinMetrics;
  if (!metrics) return undefined;

  let weakest: "luminosity" | "texture" | "hydration" = "luminosity";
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

export async function POST(req: Request) {
  console.log("=== RESEARCH API CALLED (Real Academic APIs) ===");

  const { phase1 } = (await req.json()) as { phase1: Phase1Result };

  if (!phase1) {
    return new Response("No phase1 results provided", { status: 400 });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const allSources: ResearchSource[] = [];

        console.log(
          "Searching academic databases for conditions:",
          phase1.conditions.map((c) => c.name),
        );

        // Search for each condition with real APIs
        for (const condition of phase1.conditions) {
          const conditionName = condition.name as ConditionName;
          const severity = condition.severity as "mild" | "moderate" | "severe";

          // Build the query for logging
          const query = buildDermatologyQuery(conditionName, severity);

          // Send search start event
          const startEvent: ResearchStreamEvent = {
            type: "search_start",
            condition: conditionName,
            query,
          };
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(startEvent)}\n\n`),
          );

          try {
            // Use real academic APIs
            const papers = await searchConditionPapers(
              conditionName,
              severity,
              6, // Get 6 papers per condition
            );

            console.log(
              `Found ${papers.length} papers for ${conditionName} from academic APIs`,
            );

            // Convert to ResearchSource format
            const sources = papers.map((paper) =>
              paperToResearchSource(paper, conditionName),
            );
            allSources.push(...sources);

            // Send completion event
            const completeEvent: ResearchStreamEvent = {
              type: "search_complete",
              condition: conditionName,
              sourcesFound: sources.length,
            };
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify(completeEvent)}\n\n`),
            );
          } catch (searchError) {
            console.error(`Search failed for ${conditionName}:`, searchError);

            // Send error event but continue with other conditions
            const errorEvent: ResearchStreamEvent = {
              type: "error",
              condition: conditionName,
              message:
                searchError instanceof Error
                  ? searchError.message
                  : "Search failed",
            };
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify(errorEvent)}\n\n`),
            );
          }
        }

        // =====================================================================
        // GLASS SKIN RESEARCH (Always run - even if no conditions)
        // =====================================================================
        const weakestMetric = getWeakestMetric(phase1);
        const glassSkinContext: GlassSkinUserContext | undefined =
          phase1.glassSkinMetrics
            ? {
                weakestMetric: weakestMetric || "luminosity",
                luminosityScore: phase1.glassSkinMetrics.luminosity.score,
                textureScore: phase1.glassSkinMetrics.texture.score,
                hydrationScore: phase1.glassSkinMetrics.hydration.score,
              }
            : undefined;

        // Send glass skin search start event
        const glassSkinQuery = buildGlassSkinQuery(
          weakestMetric || "general",
          glassSkinContext,
        );
        const glassSkinStartEvent: ResearchStreamEvent = {
          type: "search_start",
          condition: "glass_skin" as ConditionName,
          query: glassSkinQuery,
        };
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(glassSkinStartEvent)}\n\n`),
        );

        try {
          // Search for glass skin optimization papers
          const glassSkinPapers = await searchGlassSkinPapers(
            glassSkinContext,
            8, // Get 8 papers for glass skin
          );

          console.log(
            `Found ${glassSkinPapers.length} papers for glass skin optimization`,
          );

          // Convert to ResearchSource format
          const glassSkinSources = glassSkinPapers.map((paper) =>
            paperToResearchSource(paper, "glass_skin_optimization"),
          );
          allSources.push(...glassSkinSources);

          // Send glass skin search complete event
          const glassSkinCompleteEvent: ResearchStreamEvent = {
            type: "search_complete",
            condition: "glass_skin" as ConditionName,
            sourcesFound: glassSkinSources.length,
          };
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify(glassSkinCompleteEvent)}\n\n`,
            ),
          );
        } catch (glassError) {
          console.error("Glass skin search failed:", glassError);
          const glassErrorEvent: ResearchStreamEvent = {
            type: "error",
            condition: "glass_skin" as ConditionName,
            message:
              glassError instanceof Error
                ? glassError.message
                : "Glass skin search failed",
          };
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(glassErrorEvent)}\n\n`),
          );
        }

        // Deduplicate sources by URL
        const uniqueSources = allSources.filter(
          (source, index, self) =>
            index === self.findIndex((s) => s.url === source.url),
        );

        // Sort by year (newest first), then by citation count
        uniqueSources.sort((a, b) => {
          if (b.year !== a.year) return b.year - a.year;
          return (b.citationCount || 0) - (a.citationCount || 0);
        });

        // Send sources event
        const sourcesEvent: ResearchStreamEvent = {
          type: "sources",
          data: uniqueSources,
        };
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(sourcesEvent)}\n\n`),
        );

        // Get ingredient evidence based on conditions
        const conditionNames = phase1.conditions.map((c) => c.name);
        const ingredientEvidence = getIngredientEvidence(conditionNames);

        // Add glass skin ingredient evidence
        const glassSkinIngredientEvidence =
          getGlassSkinIngredientEvidence(weakestMetric);
        const combinedEvidence = {
          ...ingredientEvidence,
          ...glassSkinIngredientEvidence,
        };

        // Send ingredient evidence event (combined conditions + glass skin)
        const evidenceEvent: ResearchStreamEvent = {
          type: "ingredient_evidence",
          data: combinedEvidence,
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

        console.log("=== RESEARCH STREAM COMPLETE ===");
        console.log(`Total sources found: ${uniqueSources.length}`);
        console.log(
          "Sources from:",
          [...new Set(uniqueSources.map((s) => s.sourceType))].join(", "),
        );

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
