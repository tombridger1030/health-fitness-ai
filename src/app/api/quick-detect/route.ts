import { generateObject } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { z } from "zod";

const QuickDetectionSchema = z.object({
  detectedConditions: z.array(
    z.object({
      name: z.enum([
        "acne",
        "hyperpigmentation",
        "rosacea",
        "eczema",
        "aging",
        "dehydration",
        "oiliness",
        "dryness",
        "sensitivity",
      ]),
      confidence: z.enum(["low", "medium", "high"]),
      estimatedSeverity: z.number().min(1).max(4).optional(),
    }),
  ),
  skinTypeGuess: z.enum(["oily", "dry", "combination", "normal", "sensitive"]),
});

export type QuickDetectionResult = z.infer<typeof QuickDetectionSchema>;

const QUICK_DETECT_PROMPT = `You are a dermatology AI assistant performing a quick preliminary scan of skin images.

Analyze the provided skin image(s) and identify:
1. Any visible skin conditions (acne, hyperpigmentation, rosacea, eczema, aging signs, dehydration, oiliness, dryness, sensitivity)
2. For each condition, estimate your confidence level (low/medium/high)
3. For acne and hyperpigmentation, estimate severity on a 1-4 scale:
   - 1: Mild (few spots, minimal visibility)
   - 2: Moderate (noticeable but manageable)
   - 3: Moderately severe (significant coverage, inflammation)
   - 4: Severe (extensive, potentially scarring)
4. Best guess for overall skin type

Be conservative - only report conditions you can clearly observe in the images.
Focus on the most prominent 2-3 conditions visible.`;

export async function POST(req: Request) {
  try {
    const { images } = (await req.json()) as {
      images: Array<{ base64: string; type: string }>;
    };

    if (!images || images.length === 0) {
      return new Response("No images provided", { status: 400 });
    }

    // Build messages with images
    const imageContent = images.map((img) => ({
      type: "image" as const,
      image: img.base64,
      mimeType: img.type as
        | "image/jpeg"
        | "image/png"
        | "image/webp"
        | "image/gif",
    }));

    const result = await generateObject({
      model: anthropic("claude-3-5-haiku-latest"),
      schema: QuickDetectionSchema,
      messages: [
        {
          role: "user",
          content: [
            ...imageContent,
            {
              type: "text",
              text: QUICK_DETECT_PROMPT,
            },
          ],
        },
      ],
    });

    return Response.json(result.object);
  } catch (error) {
    console.error("Quick detection error:", error);
    return new Response("Quick detection failed", { status: 500 });
  }
}
