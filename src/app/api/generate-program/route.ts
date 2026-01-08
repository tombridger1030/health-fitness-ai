import { streamText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import {
  PROGRAM_GENERATION_SYSTEM_PROMPT,
  buildProgramGenerationPrompt,
} from "@/lib/ai/prompts/practice-program";
import { formatPreferencesContext } from "@/lib/ai/prompts/preferences-context";
import type { UserPreferences } from "@/lib/types/user-preferences";

export async function POST(req: Request) {
  try {
    console.log("=== PROGRAM GENERATION API CALLED ===");

    const body = await req.json();
    const { skill, level, goal, schedule, resources, preferences } = body as {
      skill: { skillName: string; skillCategory: string | null };
      level: {
        currentLevel: string | null;
        experienceDescription: string;
        knownTechniques: string[];
      };
      goal: {
        winCondition: string;
        targetMaster: string;
        measurementCriteria: string;
      };
      schedule: {
        daysPerWeek: number;
        sessionDuration: string;
        preferredTimes: string[];
        startDate: string;
      };
      resources: Array<{
        id: string;
        type: string;
        title: string;
        author: string;
        chapters: Array<{
          id: string;
          name: string;
          duration: string;
          included: boolean;
        }>;
      }>;
      preferences?: UserPreferences;
    };

    console.log("Skill:", skill?.skillName);
    console.log("Level:", level?.currentLevel);
    console.log("Win condition:", goal?.winCondition);
    console.log("Resources count:", resources?.length || 0);
    console.log("Preferences received:", !!preferences);

    if (!skill?.skillName) {
      return new Response("No skill name provided", { status: 400 });
    }

    if (!goal?.winCondition) {
      return new Response("No win condition provided", { status: 400 });
    }

    let userPrompt = buildProgramGenerationPrompt({
      skill,
      level,
      goal,
      schedule,
      resources: resources || [],
    });

    // Add preferences context (for resource recommendations based on country)
    if (preferences) {
      const preferencesContext = formatPreferencesContext(preferences);
      userPrompt = `${preferencesContext}\n\n${userPrompt}`;
      console.log("Preferences context added to program generation prompt");
    }

    const result = streamText({
      model: anthropic("claude-sonnet-4-20250514"),
      system: PROGRAM_GENERATION_SYSTEM_PROMPT,
      prompt: userPrompt,
    });

    console.log("=== STREAMING STARTED ===");
    return result.toTextStreamResponse();
  } catch (error) {
    console.error("=== PROGRAM GENERATION ERROR ===", error);
    return new Response("Program generation failed", { status: 500 });
  }
}
