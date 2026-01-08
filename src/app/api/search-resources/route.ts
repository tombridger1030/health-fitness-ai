import { streamText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import {
  RESOURCE_SEARCH_SYSTEM_PROMPT,
  buildResourceSearchPrompt,
} from "@/lib/ai/prompts/practice-program";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { skillName, skillCategory, currentLevel } = body;

    if (!skillName) {
      return new Response("No skill name provided", { status: 400 });
    }

    const userPrompt = buildResourceSearchPrompt(
      skillName,
      skillCategory,
      currentLevel || "beginner",
    );

    const result = streamText({
      model: anthropic("claude-sonnet-4-20250514"),
      system: RESOURCE_SEARCH_SYSTEM_PROMPT,
      prompt: userPrompt,
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error("Resource search streaming error:", error);
    return new Response("Resource search failed", { status: 500 });
  }
}
