import { useState, useCallback } from "react";
import type { ProcessedImage } from "@/components/ui/file-upload";

export interface PoseClassification {
  id: string;
  slotKey: string;
  view: "front" | "side" | "back";
  pose: "relaxed" | "flexed";
  confidence: number;
}

export interface ConflictInfo {
  slotKey: string;
  imageIds: string[];
}

interface ClassifyResult {
  classifications: PoseClassification[];
  conflicts: ConflictInfo[];
}

interface DisambiguateResult {
  flexedImageId: string;
  relaxedImageId: string;
  confidence: number;
  reasoning: string;
}

interface ImageWithId extends ProcessedImage {
  tempId: string;
}

// Detect cases where two images have the same view and need disambiguation
interface DisambiguationNeeded {
  view: "front" | "side" | "back";
  imageIds: [string, string];
}

function detectSameViewConflicts(
  classifications: PoseClassification[],
): DisambiguationNeeded[] {
  const conflicts: DisambiguationNeeded[] = [];

  // Group by view
  const byView = new Map<string, PoseClassification[]>();
  classifications.forEach((c) => {
    const existing = byView.get(c.view) || [];
    existing.push(c);
    byView.set(c.view, existing);
  });

  // Check each view for conflicts
  byView.forEach((viewClassifications, view) => {
    if (viewClassifications.length === 2) {
      const [a, b] = viewClassifications;
      // Conflict if both same pose OR confidences are close (within 0.15)
      const samePose = a.pose === b.pose;
      const closeConfidence = Math.abs(a.confidence - b.confidence) < 0.15;

      if (samePose || closeConfidence) {
        conflicts.push({
          view: view as "front" | "side" | "back",
          imageIds: [a.id, b.id],
        });
      }
    }
  });

  return conflicts;
}

export function useClassifyPoses() {
  const [isClassifying, setIsClassifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conflicts, setConflicts] = useState<ConflictInfo[]>([]);

  const classifyImages = useCallback(
    async (
      images: ProcessedImage[],
    ): Promise<{
      results: Map<string, ImageWithId>;
      conflicts: ConflictInfo[];
    } | null> => {
      if (images.length === 0) return null;

      setIsClassifying(true);
      setError(null);
      setConflicts([]);

      // Assign temporary IDs to images
      const imagesWithIds: ImageWithId[] = images.map((img, index) => ({
        ...img,
        tempId: `img_${index}`,
      }));

      try {
        const response = await fetch("/api/classify-poses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            images: imagesWithIds.map((img) => ({
              id: img.tempId,
              base64: img.base64,
              mimeType: img.file.type,
            })),
          }),
        });

        if (!response.ok) {
          throw new Error("Classification failed");
        }

        const data: ClassifyResult = await response.json();
        let classifications = [...data.classifications];

        // Check for same-view conflicts that need disambiguation
        const sameViewConflicts = detectSameViewConflicts(classifications);

        if (sameViewConflicts.length > 0) {
          console.log(
            "[Classification] Detected same-view conflicts, running disambiguation...",
          );

          // Disambiguate each conflict
          for (const conflict of sameViewConflicts) {
            const [id1, id2] = conflict.imageIds;
            const img1 = imagesWithIds.find((img) => img.tempId === id1);
            const img2 = imagesWithIds.find((img) => img.tempId === id2);

            if (img1 && img2) {
              try {
                const disambigResponse = await fetch(
                  "/api/classify-poses/disambiguate",
                  {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      view: conflict.view,
                      images: [
                        {
                          id: img1.tempId,
                          base64: img1.base64,
                          mimeType: img1.file.type,
                        },
                        {
                          id: img2.tempId,
                          base64: img2.base64,
                          mimeType: img2.file.type,
                        },
                      ],
                    }),
                  },
                );

                if (disambigResponse.ok) {
                  const disambigResult: DisambiguateResult =
                    await disambigResponse.json();
                  console.log(
                    `[Disambiguation] ${conflict.view}: flexed=${disambigResult.flexedImageId}, relaxed=${disambigResult.relaxedImageId}`,
                  );

                  // Update classifications with corrected poses
                  classifications = classifications.map((c) => {
                    if (c.id === disambigResult.flexedImageId) {
                      return {
                        ...c,
                        pose: "flexed" as const,
                        slotKey: `${c.view}Flexed`,
                        confidence: Math.max(
                          c.confidence,
                          disambigResult.confidence,
                        ),
                      };
                    }
                    if (c.id === disambigResult.relaxedImageId) {
                      return {
                        ...c,
                        pose: "relaxed" as const,
                        slotKey: `${c.view}Relaxed`,
                        confidence: Math.max(
                          c.confidence,
                          disambigResult.confidence,
                        ),
                      };
                    }
                    return c;
                  });
                }
              } catch (disambigError) {
                console.warn(
                  `[Disambiguation] Failed for ${conflict.view} view:`,
                  disambigError,
                );
              }
            }
          }
        }

        // Map slotKey -> image for easy lookup
        const resultMap = new Map<string, ImageWithId>();

        classifications.forEach((classification) => {
          const image = imagesWithIds.find(
            (img) => img.tempId === classification.id,
          );
          if (image) {
            // Add classification data to image
            const imageWithClassification = {
              ...image,
              classification,
            };

            // Only add if no conflict, or if this is higher confidence
            const existing = resultMap.get(classification.slotKey);
            if (
              !existing ||
              classification.confidence >
                (existing as unknown as { classification: PoseClassification })
                  .classification.confidence
            ) {
              resultMap.set(classification.slotKey, imageWithClassification);
            }
          }
        });

        // Recompute conflicts after disambiguation
        const slotCounts = new Map<string, string[]>();
        classifications.forEach((c) => {
          const existing = slotCounts.get(c.slotKey) || [];
          existing.push(c.id);
          slotCounts.set(c.slotKey, existing);
        });

        const finalConflicts: ConflictInfo[] = [];
        slotCounts.forEach((imageIds, slotKey) => {
          if (imageIds.length > 1) {
            finalConflicts.push({ slotKey, imageIds });
          }
        });

        setConflicts(finalConflicts);

        return {
          results: resultMap,
          conflicts: finalConflicts,
        };
      } catch (err) {
        console.error("Classification error:", err);
        setError(
          err instanceof Error ? err.message : "Failed to classify images",
        );
        return null;
      } finally {
        setIsClassifying(false);
      }
    },
    [],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const clearConflicts = useCallback(() => {
    setConflicts([]);
  }, []);

  return {
    isClassifying,
    error,
    conflicts,
    classifyImages,
    clearError,
    clearConflicts,
  };
}
