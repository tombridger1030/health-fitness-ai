import { streamText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import {
  PHASE1_SYSTEM_PROMPT,
  PHASE1_USER_PROMPT,
  PHASE2_SYSTEM_PROMPT,
  PHASE3_SYSTEM_PROMPT,
  buildPhase2UserPrompt,
  buildPhase3UserPrompt,
  formatQuestionnaireContext,
  formatResearchContext,
} from "@/lib/ai/prompts/skin-analysis";
import {
  formatPreferencesContext,
  formatProductPreferencesContext,
} from "@/lib/ai/prompts/preferences-context";
import type {
  QuestionnaireData,
  Phase1Result,
  ResearchSource,
} from "@/lib/types/skin-analysis";
import type { UserPreferences } from "@/lib/types/user-preferences";

interface ZoneMetadata {
  capturedZones: {
    fullFace: boolean;
    tZone: boolean;
    cheeks: boolean;
  };
  concernAreas: Array<{
    label: string;
    customLabel?: string;
  }>;
}

/**
 * Format zone metadata for AI context
 */
function formatZoneMetadataContext(
  metadata: ZoneMetadata,
  imageCount: number,
): string {
  const lines: string[] = [];
  lines.push("## Image Zone Information\n");
  lines.push(
    `You are analyzing ${imageCount} image(s) in the following order:\n`,
  );

  let imageIndex = 1;

  // Standard zones (in order: fullFace, tZone, cheeks)
  if (metadata.capturedZones.fullFace) {
    lines.push(
      `**Image ${imageIndex}**: Full Face - Front view, overall skin assessment`,
    );
    imageIndex++;
  }
  if (metadata.capturedZones.tZone) {
    lines.push(
      `**Image ${imageIndex}**: T-Zone - Forehead and nose area (check for oiliness, blackheads, acne)`,
    );
    imageIndex++;
  }
  if (metadata.capturedZones.cheeks) {
    lines.push(
      `**Image ${imageIndex}**: Cheeks/Sides - Side view (check for rosacea, hyperpigmentation, texture)`,
    );
    imageIndex++;
  }

  // Concern areas
  if (metadata.concernAreas.length > 0) {
    lines.push("\n**Specific Concern Areas**:");
    const concernLabels: Record<string, string> = {
      temples: "Temples - common for hormonal acne, texture issues",
      jawline: "Jawline - common for hormonal acne, ingrown hairs",
      chin: "Chin - common for cystic acne, texture issues",
      "under-eye": "Under-eye - dark circles, fine lines",
      nose: "Nose - blackheads, enlarged pores",
      forehead: "Forehead - fine lines, texture",
      hairline: "Hairline - product buildup, acne",
      custom: "Custom area",
    };

    metadata.concernAreas.forEach((area) => {
      const label =
        area.label === "custom" && area.customLabel
          ? area.customLabel
          : concernLabels[area.label] || area.label;
      lines.push(`**Image ${imageIndex}**: ${label}`);
      imageIndex++;
    });
  }

  lines.push("\n**Use this zone information to:**");
  lines.push("- Focus your analysis on the specific areas captured");
  lines.push("- Pay special attention to user-specified concern areas");
  lines.push("- Note any conditions visible in multiple zones");
  lines.push("");

  return lines.join("\n");
}

interface Phase1RequestBody {
  images: Array<{ base64: string; type: string }>;
  questionnaire?: QuestionnaireData;
  zoneMetadata?: ZoneMetadata;
  preferences?: UserPreferences;
}

interface Phase2RequestBody {
  phase1: Phase1Result;
  research: {
    sources: ResearchSource[];
    ingredientEvidence: Record<
      string,
      {
        forConditions: string[];
        mechanism: string;
        evidenceLevel: string;
        keyStudy?: string;
      }
    >;
  };
  questionnaire?: QuestionnaireData;
  preferences?: UserPreferences;
}

interface Phase3RequestBody {
  phase1: Phase1Result;
  phase2Summary?: string;
  research?: {
    sources: ResearchSource[];
  };
  preferences?: UserPreferences;
}

export async function POST(req: Request) {
  try {
    const url = new URL(req.url);
    const phase = url.searchParams.get("phase") || "1";

    console.log(`=== SKIN ANALYSIS API CALLED (Phase ${phase}) ===`);
    console.log("Model: claude-sonnet-4-20250514");
    console.log("API Key configured:", !!process.env.ANTHROPIC_API_KEY);

    if (phase === "1") {
      return handlePhase1(req);
    } else if (phase === "2") {
      return handlePhase2(req);
    } else if (phase === "3") {
      return handlePhase3(req);
    } else {
      return new Response(`Invalid phase: ${phase}`, { status: 400 });
    }
  } catch (error) {
    console.error("=== SKIN ANALYSIS ERROR ===", error);
    return new Response("Analysis failed", { status: 500 });
  }
}

async function handlePhase1(req: Request) {
  const { images, questionnaire, zoneMetadata, preferences } =
    (await req.json()) as Phase1RequestBody;

  console.log("Phase 1 - Images received:", images?.length || 0);
  console.log("Phase 1 - Questionnaire received:", !!questionnaire);
  console.log("Phase 1 - Zone metadata received:", !!zoneMetadata);
  console.log("Phase 1 - Preferences received:", !!preferences);

  if (!images || !Array.isArray(images) || images.length === 0) {
    return new Response("No images provided", { status: 400 });
  }

  // Build user prompt with questionnaire context if available
  let userPrompt = PHASE1_USER_PROMPT;

  // Add zone metadata context
  if (zoneMetadata) {
    const zoneContext = formatZoneMetadataContext(zoneMetadata, images.length);
    userPrompt = `${zoneContext}\n\n${userPrompt}`;
    console.log("Zone metadata context added to Phase 1 prompt");
  }

  if (questionnaire) {
    const questionnaireContext = formatQuestionnaireContext(questionnaire);
    userPrompt = `${questionnaireContext}\n\n${userPrompt}`;
    console.log("Questionnaire context added to Phase 1 prompt");
  }

  // Add preferences context (for gender-specific considerations)
  if (preferences) {
    const preferencesContext = formatPreferencesContext(preferences);
    userPrompt = `${preferencesContext}\n\n${userPrompt}`;
    console.log("Preferences context added to Phase 1 prompt");
  }

  // Build image content for Claude
  const imageContent = images.map((img: { base64: string; type: string }) => ({
    type: "image" as const,
    image: img.base64,
    mediaType: img.type || "image/jpeg",
  }));

  const result = streamText({
    model: anthropic("claude-sonnet-4-20250514"),
    temperature: 0.2, // Low temperature for consistent condition detection
    system: PHASE1_SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: [
          ...imageContent,
          {
            type: "text",
            text: userPrompt,
          },
        ],
      },
    ],
  });

  console.log("=== PHASE 1 STREAMING STARTED ===");
  return result.toTextStreamResponse();
}

async function handlePhase2(req: Request) {
  const { phase1, research, questionnaire, preferences } =
    (await req.json()) as Phase2RequestBody;

  console.log("Phase 2 - Phase1 result received:", !!phase1);
  console.log("Phase 2 - Research sources:", research?.sources?.length || 0);
  console.log("Phase 2 - Questionnaire received:", !!questionnaire);
  console.log("Phase 2 - Preferences received:", !!preferences);

  if (!phase1) {
    return new Response("No phase1 results provided", { status: 400 });
  }

  // Format research context for the prompt
  const researchContext = formatResearchContext(research?.sources || []);

  // Add ingredient evidence to context if available
  let ingredientContext = "";
  if (
    research?.ingredientEvidence &&
    Object.keys(research.ingredientEvidence).length > 0
  ) {
    ingredientContext = "\n\n## Ingredient Evidence\n";
    for (const [ingredient, evidence] of Object.entries(
      research.ingredientEvidence,
    )) {
      ingredientContext += `\n**${ingredient}**\n`;
      ingredientContext += `- For: ${evidence.forConditions.join(", ")}\n`;
      ingredientContext += `- Mechanism: ${evidence.mechanism}\n`;
      ingredientContext += `- Evidence: ${evidence.evidenceLevel}\n`;
      if (evidence.keyStudy) {
        ingredientContext += `- Key study: ${evidence.keyStudy}\n`;
      }
    }
  }

  // Add product preferences context (retailer, currency, gender)
  let productPreferencesContext = "";
  if (preferences) {
    productPreferencesContext =
      "\n\n" + formatProductPreferencesContext(preferences);
    console.log("Product preferences context added to Phase 2 prompt");
  }

  // Build the Phase 2 user prompt with existing products context
  const userPrompt = buildPhase2UserPrompt(
    phase1,
    researchContext + ingredientContext + productPreferencesContext,
    questionnaire,
  );

  const result = streamText({
    model: anthropic("claude-sonnet-4-20250514"),
    temperature: 0.4, // Moderate temperature for flexible but stable recommendations
    system: PHASE2_SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: userPrompt,
      },
    ],
  });

  console.log("=== PHASE 2 STREAMING STARTED ===");
  return result.toTextStreamResponse();
}

async function handlePhase3(req: Request) {
  const { phase1, phase2Summary, research, preferences } =
    (await req.json()) as Phase3RequestBody;

  console.log("Phase 3 - Phase1 result received:", !!phase1);
  console.log("Phase 3 - Phase2 summary received:", !!phase2Summary);
  console.log(
    "Phase 3 - Glass skin metrics:",
    phase1?.glassSkinMetrics
      ? `luminosity=${phase1.glassSkinMetrics.luminosity.score}, texture=${phase1.glassSkinMetrics.texture.score}, hydration=${phase1.glassSkinMetrics.hydration.score}`
      : "not available",
  );
  console.log("Phase 3 - Research sources:", research?.sources?.length || 0);
  console.log("Phase 3 - Preferences received:", !!preferences);

  if (!phase1) {
    return new Response("No phase1 results provided", { status: 400 });
  }

  // Format research context for glass skin optimization
  const researchContext = research?.sources
    ? formatResearchContext(research.sources)
    : "";

  // Add product preferences context (retailer, currency, gender)
  let productPreferencesContext = "";
  if (preferences) {
    productPreferencesContext =
      "\n\n" + formatProductPreferencesContext(preferences);
    console.log("Product preferences context added to Phase 3 prompt");
  }

  // Build the Phase 3 user prompt
  const userPrompt = buildPhase3UserPrompt(
    phase1,
    phase2Summary ? { summary: phase2Summary } : undefined,
    researchContext + productPreferencesContext,
  );

  const result = streamText({
    model: anthropic("claude-sonnet-4-20250514"),
    temperature: 0.4, // Moderate temperature for creative but stable recommendations
    system: PHASE3_SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: userPrompt,
      },
    ],
  });

  console.log("=== PHASE 3 STREAMING STARTED ===");
  return result.toTextStreamResponse();
}
