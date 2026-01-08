import { generateObject } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { z } from "zod";

// Schema for disambiguation response
const DisambiguateSchema = z.object({
  flexedImageId: z.string(),
  relaxedImageId: z.string(),
  confidence: z.number().min(0).max(1),
  reasoning: z.string(),
});

export type DisambiguateResult = z.infer<typeof DisambiguateSchema>;

interface RequestBody {
  view: "front" | "side" | "back";
  images: [
    { id: string; base64: string; mimeType: string },
    { id: string; base64: string; mimeType: string },
  ];
}

function getDisambiguatePrompt(view: string): string {
  return `You are comparing TWO physique photos of the SAME VIEW (${view}).

Your task: Determine which image shows a FLEXED pose and which shows a RELAXED pose.

FLEXED indicators (ANY of these means FLEXED):
- Arms raised in any posing position (double bicep, hands behind head, etc.)
- Lat spread stance (elbows out, fists on hips or waist)
- Most muscular pose (arms forward, shoulders hunched)
- Muscles visibly tensed/contracted with hardness
- Visible muscle striations or prominent veins
- Abs visibly contracted and defined
- Body twisted to show muscle separation
- "Pumped" muscle appearance with visible definition

RELAXED indicators (ALL should be present for relaxed):
- Arms hanging naturally at sides or slightly away
- Muscles appear soft, not intentionally tensed
- Natural standing posture, weight evenly distributed
- No visible striations or prominent veins
- Body not positioned to display muscles

CRITICAL: Compare both images directly. One MUST be flexed and one MUST be relaxed.
Look for the subtle differences in muscle tension, arm position, and body posture.

Return:
- flexedImageId: ID of the image showing the FLEXED pose
- relaxedImageId: ID of the image showing the RELAXED pose
- confidence: How certain you are (0.0-1.0)
- reasoning: Brief explanation of what made you decide`;
}

export async function POST(req: Request) {
  try {
    const { view, images } = (await req.json()) as RequestBody;

    if (!view || !images || images.length !== 2) {
      return new Response("Must provide view and exactly 2 images", {
        status: 400,
      });
    }

    const [imageA, imageB] = images;

    // Build image content for Claude
    const imageContent = [
      {
        type: "text" as const,
        text: `Image A (ID: ${imageA.id}):`,
      },
      {
        type: "image" as const,
        image: imageA.base64,
        mimeType: imageA.mimeType as
          | "image/jpeg"
          | "image/png"
          | "image/webp"
          | "image/gif",
      },
      {
        type: "text" as const,
        text: `Image B (ID: ${imageB.id}):`,
      },
      {
        type: "image" as const,
        image: imageB.base64,
        mimeType: imageB.mimeType as
          | "image/jpeg"
          | "image/png"
          | "image/webp"
          | "image/gif",
      },
    ];

    // Call Claude Vision for head-to-head comparison
    const result = await generateObject({
      model: anthropic("claude-3-5-haiku-latest"),
      schema: DisambiguateSchema,
      messages: [
        {
          role: "user",
          content: [
            ...imageContent,
            {
              type: "text",
              text: getDisambiguatePrompt(view),
            },
          ],
        },
      ],
    });

    console.log(
      `[Disambiguate] ${view} view: flexed=${result.object.flexedImageId}, relaxed=${result.object.relaxedImageId}, confidence=${result.object.confidence}`,
    );

    return Response.json(result.object);
  } catch (error) {
    console.error("Disambiguation error:", error);
    return new Response("Disambiguation failed", { status: 500 });
  }
}
