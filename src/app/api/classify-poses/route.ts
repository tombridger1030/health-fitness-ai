import { generateObject } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { z } from "zod";

// Schema for classification response
const PoseClassificationSchema = z.object({
  classifications: z.array(
    z.object({
      id: z.string(),
      view: z.enum(["front", "side", "back"]),
      pose: z.enum(["relaxed", "flexed"]),
      confidence: z.number().min(0).max(1),
    }),
  ),
});

export type PoseClassification = z.infer<
  typeof PoseClassificationSchema
>["classifications"][0];

// Map view+pose to slot key
function getSlotKey(
  view: "front" | "side" | "back",
  pose: "relaxed" | "flexed",
): string {
  const viewCapitalized = view.charAt(0).toUpperCase() + view.slice(1);
  const poseCapitalized = pose.charAt(0).toUpperCase() + pose.slice(1);
  return `${view}${poseCapitalized}`;
}

const CLASSIFY_POSES_PROMPT = `You are analyzing physique photos to classify body poses for a fitness app.

For each image, determine:

1. **VIEW** - Which direction is the person facing?
   - "front": Face/chest visible, can see front of torso
   - "side": Profile view, can see one shoulder, lateral silhouette
   - "back": Shoulder blades/spine visible, rear view, no face visible

2. **POSE** - Is the person relaxed or flexing?

   RELAXED indicators (ALL of these should be present):
   - Arms hanging naturally at sides or slightly away from body
   - Muscles appear soft, not intentionally tensed
   - Natural standing posture, weight evenly distributed
   - No visible muscle striations, veins not prominently visible
   - Body not twisted or positioned to display muscles

   FLEXED indicators (ANY of these means FLEXED):
   - Arms raised in any posing position (double bicep, hands behind head, etc.)
   - Lat spread stance (elbows out, fists on hips or waist)
   - Most muscular pose (arms forward, shoulders hunched)
   - Visible muscle hardness, striations, or prominent veins
   - Abs visibly contracted and defined
   - Body twisted to show muscle separation
   - ANY intentional muscle contraction or posing
   - "Pumped" muscle appearance with visible definition

3. **CONFIDENCE** - How certain are you? (0.0 to 1.0)
   - 0.9-1.0: Very clear, obvious pose
   - 0.7-0.89: Fairly clear but some ambiguity
   - 0.5-0.69: Somewhat unclear, making best guess
   - Below 0.5: Very unclear, low confidence

CRITICAL RULES:
- If there is ANY sign of intentional muscle tension or posing, classify as "flexed"
- Only classify as "relaxed" if person is in completely natural, unposed standing position
- When in doubt between flexed/relaxed, lean toward "flexed" if muscles appear hard or defined
- Focus on body position and muscle state, not face features

Analyze ALL images provided. Each image has a unique ID - return classification for each.`;

interface RequestBody {
  images: Array<{
    id: string;
    base64: string;
    mimeType: string;
  }>;
}

interface ConflictInfo {
  slotKey: string;
  imageIds: string[];
}

export async function POST(req: Request) {
  try {
    const { images } = (await req.json()) as RequestBody;

    if (!images || images.length === 0) {
      return new Response("No images provided", { status: 400 });
    }

    if (images.length > 6) {
      return new Response("Maximum 6 images allowed", { status: 400 });
    }

    // Build image content for Claude
    const imageContent = images.flatMap((img, index) => [
      {
        type: "text" as const,
        text: `Image ${index + 1} (ID: ${img.id}):`,
      },
      {
        type: "image" as const,
        image: img.base64,
        mimeType: img.mimeType as
          | "image/jpeg"
          | "image/png"
          | "image/webp"
          | "image/gif",
      },
    ]);

    // Call Claude Vision for batch classification
    const result = await generateObject({
      model: anthropic("claude-3-5-haiku-latest"),
      schema: PoseClassificationSchema,
      messages: [
        {
          role: "user",
          content: [
            ...imageContent,
            {
              type: "text",
              text: `${CLASSIFY_POSES_PROMPT}\n\nClassify these ${images.length} image(s). Return one classification object per image using the exact IDs provided.`,
            },
          ],
        },
      ],
    });

    const classifications = result.object.classifications;

    // Add slotKey to each classification
    const classificationsWithSlots = classifications.map((c) => ({
      ...c,
      slotKey: getSlotKey(c.view, c.pose),
    }));

    // Detect conflicts (multiple images for same slot)
    const slotCounts = new Map<string, string[]>();
    classificationsWithSlots.forEach((c) => {
      const existing = slotCounts.get(c.slotKey) || [];
      existing.push(c.id);
      slotCounts.set(c.slotKey, existing);
    });

    const conflicts: ConflictInfo[] = [];
    slotCounts.forEach((imageIds, slotKey) => {
      if (imageIds.length > 1) {
        conflicts.push({ slotKey, imageIds });
      }
    });

    return Response.json({
      classifications: classificationsWithSlots,
      conflicts,
    });
  } catch (error) {
    console.error("Pose classification error:", error);
    return new Response("Classification failed", { status: 500 });
  }
}
