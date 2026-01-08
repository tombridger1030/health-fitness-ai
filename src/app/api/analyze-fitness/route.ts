import { streamText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import {
  getFitnessAnalysisSystemPrompt,
  getPhase1SystemPrompt,
  getPhase2SystemPrompt,
  buildFitnessUserPrompt,
  buildPhase1UserPrompt,
  buildPhase2UserPrompt,
  formatResearchContext,
} from "@/lib/ai/prompts/fitness-analysis";
import {
  formatPreferencesContext,
  formatMeasurementPreferencesContext,
} from "@/lib/ai/prompts/preferences-context";
import type {
  FitnessPhase1Result,
  FitnessResearchSource,
} from "@/lib/types/fitness-analysis";
import type { UserPreferences } from "@/lib/types/user-preferences";

interface UserData {
  measurements: {
    height: string;
    heightUnit: string;
    weight: string;
    weightUnit: string;
    chest?: string;
    waist?: string;
    arms?: string;
    thighs?: string;
  };
  goal: {
    description: string;
    targetWeight?: string;
  };
  activity: {
    sports: Array<{
      name: string;
      frequency: string;
      preferredDays?: string[];
    }>;
    gymSessionsPerWeek: number;
    targetDeadline?: string;
  };
  experience: {
    level: string;
    benchPress?: string;
    squat?: string;
    deadlift?: string;
    equipment: string[];
  };
  recovery: {
    injuries: string;
    age: string;
    sleepHours: string;
    stressLevel: string;
    recoveryTools: string[];
  };
}

interface Phase1RequestBody {
  photos: Array<{ key: string; base64: string; type: string }>;
  goalImage?: { base64: string; type: string };
  measurements: UserData["measurements"];
  goal: UserData["goal"];
  activity: UserData["activity"];
  experience: UserData["experience"];
  recovery: UserData["recovery"];
  preferences?: UserPreferences;
}

interface Phase2RequestBody {
  phase1: FitnessPhase1Result;
  research: {
    sources: FitnessResearchSource[];
    exerciseEvidence: Record<
      string,
      {
        forMuscles: string[];
        mechanism: string;
        evidenceLevel: string;
        keyStudy?: string;
      }
    >;
  };
  userData: UserData;
  preferences?: UserPreferences;
}

export async function POST(req: Request) {
  try {
    const url = new URL(req.url);
    const phase = url.searchParams.get("phase");

    console.log("=== FITNESS ANALYSIS API CALLED ===");
    console.log("Phase:", phase || "legacy (single-phase)");
    console.log("Model: claude-sonnet-4-20250514");
    console.log("API Key configured:", !!process.env.ANTHROPIC_API_KEY);

    // Handle multi-phase flow
    if (phase === "1") {
      return handlePhase1(req);
    } else if (phase === "2") {
      return handlePhase2(req);
    }

    // Legacy single-phase flow (for backwards compatibility)
    return handleLegacy(req);
  } catch (error) {
    console.error("=== FITNESS ANALYSIS ERROR ===", error);
    return new Response("Analysis failed", { status: 500 });
  }
}

// Phase 1: Physique Assessment
async function handlePhase1(req: Request) {
  const body = (await req.json()) as Phase1RequestBody;
  const {
    photos,
    goalImage,
    measurements,
    goal,
    activity,
    experience,
    recovery,
    preferences,
  } = body;

  console.log("Phase 1 - Photos received:", photos?.length || 0);
  console.log("Phase 1 - Goal image:", !!goalImage);
  console.log("Phase 1 - Preferences received:", !!preferences);

  if (!photos || !Array.isArray(photos) || photos.length === 0) {
    return new Response("No photos provided", { status: 400 });
  }

  // Build image content for Claude
  const photoContent = photos.map(
    (img: { key: string; base64: string; type: string }) => ({
      type: "image" as const,
      image: img.base64,
      mediaType: img.type || "image/jpeg",
    }),
  );

  // Add goal image if provided
  if (goalImage) {
    photoContent.push({
      type: "image" as const,
      image: goalImage.base64,
      mediaType: goalImage.type || "image/jpeg",
    });
  }

  // Build user prompt with preferences context
  let userPrompt = buildPhase1UserPrompt({
    measurements,
    goal,
    activity,
    experience,
    recovery,
  });

  // Add preferences context for gender-specific physiology
  if (preferences) {
    const preferencesContext = formatPreferencesContext(preferences);
    userPrompt = `${preferencesContext}\n\n${userPrompt}`;
    console.log("Preferences context added to Phase 1 prompt");
  }

  const result = streamText({
    model: anthropic("claude-sonnet-4-20250514"),
    temperature: 0.2, // Low temperature for consistent assessment
    system: getPhase1SystemPrompt(),
    messages: [
      {
        role: "user",
        content: [
          ...photoContent,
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

// Phase 2: Program Generation
async function handlePhase2(req: Request) {
  const { phase1, research, userData, preferences } =
    (await req.json()) as Phase2RequestBody;

  console.log("Phase 2 - Phase1 result received:", !!phase1);
  console.log("Phase 2 - Research sources:", research?.sources?.length || 0);
  console.log("Phase 2 - Preferences received:", !!preferences);

  if (!phase1) {
    return new Response("No phase1 results provided", { status: 400 });
  }

  // Format research context
  let researchContext = "";
  if (research?.sources && research.sources.length > 0) {
    researchContext = formatResearchContext(research.sources);
  }

  // Add exercise evidence if available
  if (
    research?.exerciseEvidence &&
    Object.keys(research.exerciseEvidence).length > 0
  ) {
    researchContext += "\n\n## Exercise Evidence\n";
    for (const [exercise, evidence] of Object.entries(
      research.exerciseEvidence,
    )) {
      researchContext += `\n**${exercise}**\n`;
      researchContext += `- Targets: ${evidence.forMuscles.join(", ")}\n`;
      researchContext += `- Mechanism: ${evidence.mechanism}\n`;
      researchContext += `- Evidence: ${evidence.evidenceLevel}\n`;
      if (evidence.keyStudy) {
        researchContext += `- Key study: ${evidence.keyStudy}\n`;
      }
    }
  }

  // Add measurement preferences context
  if (preferences) {
    const measurementContext = formatMeasurementPreferencesContext(preferences);
    researchContext += `\n\n${measurementContext}`;
    console.log("Measurement preferences context added to Phase 2 prompt");
  }

  // Build user prompt
  const userPrompt = buildPhase2UserPrompt(phase1, userData, researchContext);

  const result = streamText({
    model: anthropic("claude-sonnet-4-20250514"),
    temperature: 0.4, // Moderate temperature for program generation
    system: getPhase2SystemPrompt(),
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

// Legacy single-phase flow
async function handleLegacy(req: Request) {
  const body = await req.json();
  const {
    photos,
    goalImage,
    measurements,
    goal,
    activity,
    experience,
    recovery,
  } = body;

  console.log("Legacy - Photos received:", photos?.length || 0);
  console.log("Legacy - Goal image:", !!goalImage);

  if (!photos || !Array.isArray(photos) || photos.length === 0) {
    return new Response("No photos provided", { status: 400 });
  }

  // Build image content for Claude - physique photos
  const photoContent = photos.map(
    (img: { key: string; base64: string; type: string }) => ({
      type: "image" as const,
      image: img.base64,
      mediaType: img.type || "image/jpeg",
    }),
  );

  // Add goal image if provided
  if (goalImage) {
    photoContent.push({
      type: "image" as const,
      image: goalImage.base64,
      mediaType: goalImage.type || "image/jpeg",
    });
  }

  // Build user prompt
  const userPrompt = buildFitnessUserPrompt({
    measurements,
    goal,
    activity,
    experience,
    recovery,
  });

  const result = streamText({
    model: anthropic("claude-sonnet-4-20250514"),
    system: getFitnessAnalysisSystemPrompt(),
    messages: [
      {
        role: "user",
        content: [
          ...photoContent,
          {
            type: "text",
            text: userPrompt,
          },
        ],
      },
    ],
  });

  console.log("=== LEGACY STREAMING STARTED ===");
  return result.toTextStreamResponse();
}
