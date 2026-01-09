"use client";

import * as React from "react";
import { type ProcessedImage } from "@/components/ui/file-upload";
import { Progress } from "@/components/ui/progress";
import { AnalysisProgress } from "@/components/wizard";
import {
  extractPhase1Json,
  extractPhase2Json,
  extractPhase3Json,
} from "@/lib/ai/prompts/skin-analysis";
import {
  parseAnalysisSteps,
  ANALYSIS_STEP_TITLES,
  ANALYSIS_STEP_ORDER,
  type EnhancedSkinAnalysisResult,
  type QuestionnaireData,
  type AnalysisStepId,
  type Phase1Result,
  type Phase2Result,
  type Phase3Result,
  type ResearchSource,
  type ResearchProgress,
  type ResearchStreamEvent,
  type IngredientEvidence,
} from "@/lib/types/skin-analysis";
import type { ZoneImages, ConcernArea } from "@/lib/types/zone-capture";
import { useUserPreferences } from "@/lib/hooks/use-preferences";

interface StepAnalysisProps {
  images: ProcessedImage[];
  zoneImages: ZoneImages;
  concernAreas: ConcernArea[];
  questionnaire: QuestionnaireData;
  onComplete: (
    result: EnhancedSkinAnalysisResult | null,
    rawText: string,
  ) => void;
}

type AnalysisPhase =
  | "phase1"
  | "research"
  | "phase2"
  | "phase3"
  | "complete"
  | "error";

interface ResearchResult {
  sources: ResearchSource[];
  ingredientEvidence: Record<string, IngredientEvidence>;
}

export function StepAnalysis({
  images,
  zoneImages,
  concernAreas,
  questionnaire,
  onComplete,
}: StepAnalysisProps) {
  const { preferences } = useUserPreferences();
  const [currentPhase, setCurrentPhase] =
    React.useState<AnalysisPhase>("phase1");
  const [phase1Text, setPhase1Text] = React.useState("");
  const [phase1Result, setPhase1Result] = React.useState<Phase1Result | null>(
    null,
  );
  const [researchResult, setResearchResult] =
    React.useState<ResearchResult | null>(null);
  const [researchProgress, setResearchProgress] = React.useState<
    ResearchProgress[]
  >([]);
  const [phase2Text, setPhase2Text] = React.useState("");
  const [phase2Result, setPhase2Result] = React.useState<Phase2Result | null>(
    null,
  );
  const [phase3Text, setPhase3Text] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const hasStarted = React.useRef(false);

  // ETA countdown state
  const [startTime, setStartTime] = React.useState<number | null>(null);
  const [estimatedTotal, setEstimatedTotal] = React.useState(70); // ~35s phase1 + instant research + ~35s phase2/3
  const [etaRemaining, setEtaRemaining] = React.useState<number | null>(null);

  // Start Phase 1 on mount
  React.useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;
    setStartTime(Date.now());
    runPhase1();
  }, []);

  // Update estimated total when conditions are detected
  // Research phase is now instant (database lookup), so no per-condition time
  React.useEffect(() => {
    if (phase1Result?.conditions) {
      // ~35s phase1 + ~0s research (instant database lookup) + ~35s phase2/3
      setEstimatedTotal(70);
    }
  }, [phase1Result?.conditions]);

  // ETA countdown timer
  React.useEffect(() => {
    if (!startTime || currentPhase === "complete" || currentPhase === "error")
      return;

    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      const remaining = Math.max(0, estimatedTotal - elapsed);
      setEtaRemaining(Math.ceil(remaining));
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime, estimatedTotal, currentPhase]);

  // Run Phase 1: Assessment (skin_type, conditions, root_causes)
  const runPhase1 = async () => {
    try {
      const imageData = images.map((img) => ({
        base64: img.base64,
        type: img.file.type,
      }));

      // Build zone metadata for AI context
      const zoneMetadata = {
        capturedZones: {
          fullFace: zoneImages.fullFace !== null,
          tZone: zoneImages.tZone !== null,
          cheeks: zoneImages.cheeks !== null,
        },
        concernAreas: concernAreas.map((ca) => ({
          label: ca.label,
          customLabel: ca.customLabel,
        })),
      };

      const response = await fetch("/api/analyze-skin?phase=1", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images: imageData,
          questionnaire,
          zoneMetadata,
          preferences,
        }),
      });

      if (!response.ok) throw new Error("Phase 1 failed");
      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        fullText += decoder.decode(value, { stream: true });
        setPhase1Text(fullText);
      }

      // Parse Phase 1 JSON
      const phase1Data = extractPhase1Json(fullText);
      if (!phase1Data) {
        throw new Error("Could not parse Phase 1 results");
      }

      console.log("Phase 1 complete:", phase1Data);
      setPhase1Result(phase1Data);
      setCurrentPhase("research");
      runResearch(phase1Data);
    } catch (err) {
      console.error("Phase 1 error:", err);
      setError(err instanceof Error ? err.message : "Analysis failed");
      setCurrentPhase("error");
    }
  };

  // Run Research: Find evidence for conditions with streaming progress
  const runResearch = async (phase1: Phase1Result) => {
    const research: ResearchResult = { sources: [], ingredientEvidence: {} };

    // Initialize progress for each condition
    const initialProgress: ResearchProgress[] = phase1.conditions.map((c) => ({
      condition: c.name,
      status: "pending",
      sourcesFound: 0,
    }));
    setResearchProgress(initialProgress);

    try {
      const response = await fetch("/api/research-skin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phase1 }),
      });

      if (!response.ok) {
        console.warn("Research failed, continuing without research data");
        setResearchResult(research);
        setCurrentPhase("phase2");
        runPhase2(phase1, research);
        return;
      }

      if (!response.body) {
        console.warn("No response body, continuing without research data");
        setResearchResult(research);
        setCurrentPhase("phase2");
        runPhase2(phase1, research);
        return;
      }

      // Read SSE stream
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const event = JSON.parse(line.slice(6)) as ResearchStreamEvent;

              switch (event.type) {
                case "search_start":
                  setResearchProgress((prev) =>
                    prev.map((p) =>
                      p.condition === event.condition
                        ? { ...p, status: "searching" }
                        : p,
                    ),
                  );
                  break;

                case "search_complete":
                  setResearchProgress((prev) =>
                    prev.map((p) =>
                      p.condition === event.condition
                        ? {
                            ...p,
                            status: "complete",
                            sourcesFound: event.sourcesFound,
                          }
                        : p,
                    ),
                  );
                  break;

                case "sources":
                  research.sources = event.data;
                  break;

                case "ingredient_evidence":
                  research.ingredientEvidence = event.data;
                  break;

                case "error":
                  console.warn(
                    `Research error for ${event.condition}:`,
                    event.message,
                  );
                  if (event.condition !== "all") {
                    setResearchProgress((prev) =>
                      prev.map((p) =>
                        p.condition === event.condition
                          ? { ...p, status: "error" }
                          : p,
                      ),
                    );
                  }
                  break;

                case "complete":
                  console.log("Research complete:", research);
                  break;
              }
            } catch (parseError) {
              console.warn("Failed to parse SSE event:", parseError);
            }
          }
        }
      }
    } catch (err) {
      console.warn("Research stream error, continuing:", err);
    }

    setResearchResult(research);
    setCurrentPhase("phase2");
    runPhase2(phase1, research);
  };

  // Run Phase 2: Treatment Plan (treatments, products, routines)
  const runPhase2 = async (phase1: Phase1Result, research: ResearchResult) => {
    try {
      const response = await fetch("/api/analyze-skin?phase=2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phase1, research, questionnaire, preferences }),
      });

      if (!response.ok) throw new Error("Phase 2 failed");
      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        fullText += decoder.decode(value, { stream: true });
        setPhase2Text(fullText);
      }

      // Parse Phase 2 JSON
      const phase2Data = extractPhase2Json(fullText);
      if (!phase2Data) {
        throw new Error("Could not parse Phase 2 results");
      }

      console.log("Phase 2 complete:", phase2Data);
      setPhase2Result(phase2Data);

      // Always run Phase 3 for glass skin enhancement
      setCurrentPhase("phase3");
      runPhase3(phase1, phase2Data, research);
    } catch (err) {
      console.error("Phase 2 error:", err);
      setError(
        err instanceof Error ? err.message : "Treatment plan generation failed",
      );
      setCurrentPhase("error");
    }
  };

  // Run Phase 3: Glass Skin Enhancement (ALWAYS runs)
  const runPhase3 = async (
    phase1: Phase1Result,
    phase2Data: Phase2Result,
    research: ResearchResult,
  ) => {
    try {
      const response = await fetch("/api/analyze-skin?phase=3", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phase1,
          phase2Summary: phase2Data.summary,
          research: { sources: research.sources },
          preferences,
        }),
      });

      if (!response.ok) throw new Error("Phase 3 failed");
      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        fullText += decoder.decode(value, { stream: true });
        setPhase3Text(fullText);
      }

      // Parse Phase 3 JSON
      const phase3Data = extractPhase3Json(fullText);
      if (!phase3Data) {
        // Phase 3 is optional - continue without it
        console.warn("Could not parse Phase 3 results, continuing without");
      }

      console.log("Phase 3 complete:", phase3Data);
      setCurrentPhase("complete");

      // Combine Phase 1 + Phase 2 + Phase 3 + Research into final result
      const finalResult: EnhancedSkinAnalysisResult = {
        ...phase1,
        ...phase2Data,
        phase3: phase3Data || undefined,
        sources: research.sources,
      };

      onComplete(
        finalResult,
        phase1Text + "\n\n" + phase2Text + "\n\n" + fullText,
      );
    } catch (err) {
      console.error("Phase 3 error:", err);
      // Phase 3 failure is not critical - complete with Phase 1 + 2 results
      console.warn("Phase 3 failed, completing with Phase 1 + 2 results");
      setCurrentPhase("complete");

      const finalResult: EnhancedSkinAnalysisResult = {
        ...phase1,
        ...phase2Data,
        sources: research.sources,
      };

      onComplete(finalResult, phase1Text + "\n\n" + phase2Text);
    }
  };

  // Parse step markers from current phase text
  const parsedSteps = React.useMemo(() => {
    let text = phase1Text;
    if (
      currentPhase === "phase2" ||
      currentPhase === "phase3" ||
      currentPhase === "complete"
    ) {
      text += phase2Text;
    }
    if (currentPhase === "phase3" || currentPhase === "complete") {
      text += phase3Text;
    }
    return parseAnalysisSteps(text);
  }, [phase1Text, phase2Text, phase3Text, currentPhase]);

  // Build display steps with status and insights
  const analysisSteps = React.useMemo(() => {
    const parsedIds = new Set(parsedSteps.map((s) => s.stepId));

    return ANALYSIS_STEP_ORDER.map((stepId) => {
      const parsed = parsedSteps.find((s) => s.stepId === stepId);

      // Handle finalizing step specially - controlled by phase completion
      if (stepId === "finalizing") {
        // Show as in_progress once we're in late phase2
        const phase2StepCount = parsedSteps.filter((s) =>
          ["treatments", "products", "routines"].includes(s.stepId),
        ).length;
        const isNearComplete =
          currentPhase === "phase2" && phase2StepCount >= 2;

        return {
          label: ANALYSIS_STEP_TITLES.finalizing,
          status:
            currentPhase === "complete"
              ? ("completed" as const)
              : isNearComplete
                ? ("in_progress" as const)
                : ("pending" as const),
          insight:
            currentPhase === "complete"
              ? "Complete!"
              : "Generating your report...",
        };
      }

      // Handle research step specially with streaming progress
      if (stepId === "research") {
        if (currentPhase === "research") {
          // Build insight based on streaming progress (now instant database lookup)
          const completedConditions = researchProgress.filter(
            (p) => p.status === "complete",
          );
          const totalFound = completedConditions.reduce(
            (sum, p) => sum + p.sourcesFound,
            0,
          );

          let insight = "Loading evidence database...";
          if (totalFound > 0) {
            insight = `Found ${totalFound} peer-reviewed citations`;
          }

          return {
            label: ANALYSIS_STEP_TITLES.research,
            status: "in_progress" as const,
            insight,
          };
        } else if (currentPhase === "phase2" || currentPhase === "complete") {
          return {
            label: ANALYSIS_STEP_TITLES.research,
            status: "completed" as const,
            insight: researchResult
              ? `${researchResult.sources.length} peer-reviewed citations`
              : "Evidence loaded",
          };
        }
        return {
          label: ANALYSIS_STEP_TITLES.research,
          status: "pending" as const,
          insight: undefined,
        };
      }

      // For other steps, use parsed data
      if (parsed) {
        return {
          label: ANALYSIS_STEP_TITLES[stepId],
          status:
            parsed.status === "complete"
              ? ("completed" as const)
              : ("in_progress" as const),
          insight: parsed.insight,
        };
      }

      // Determine status based on phase
      let status: "pending" | "in_progress" | "completed" = "pending";
      const isPhase1Step = [
        "skin_type",
        "conditions",
        "root_causes",
        "glass_metrics",
      ].includes(stepId);
      const isPhase2Step = ["treatments", "products", "routines"].includes(
        stepId,
      );
      const isPhase3Step = ["glass_enhancement"].includes(stepId);

      if (
        isPhase1Step &&
        (currentPhase === "research" ||
          currentPhase === "phase2" ||
          currentPhase === "phase3" ||
          currentPhase === "complete")
      ) {
        status = "completed";
      } else if (
        isPhase2Step &&
        (currentPhase === "phase3" || currentPhase === "complete")
      ) {
        status = "completed";
      } else if (isPhase3Step && currentPhase === "complete") {
        status = "completed";
      } else if (isPhase3Step && currentPhase === "phase3") {
        status = "in_progress";
      }

      return {
        label: ANALYSIS_STEP_TITLES[stepId],
        status,
        insight: undefined,
      };
    });
  }, [parsedSteps, currentPhase, researchResult, researchProgress]);

  // Calculate progress percentage
  const completedCount = analysisSteps.filter(
    (s) => s.status === "completed",
  ).length;
  const progressPercent = (completedCount / ANALYSIS_STEP_ORDER.length) * 100;

  // Get phase-specific messaging
  const getPhaseMessage = () => {
    switch (currentPhase) {
      case "phase1":
        return {
          title: "Analyzing Your Skin...",
          subtitle: "AI is examining your photos to identify conditions",
        };
      case "research": {
        const completedCount = researchProgress.filter(
          (p) => p.status === "complete",
        ).length;
        const totalSources = researchProgress.reduce(
          (sum, p) => sum + p.sourcesFound,
          0,
        );

        let subtitle = "Loading evidence from curated database";
        if (completedCount > 0 && totalSources > 0) {
          subtitle = `Found ${totalSources} peer-reviewed citations`;
        }

        return {
          title: "Loading Research Evidence...",
          subtitle,
        };
      }
      case "phase2":
        return {
          title: "Building Treatment Plan...",
          subtitle: "Creating targeted recommendations based on research",
        };
      case "phase3":
        return {
          title: "Creating Glass Skin Plan...",
          subtitle: "Optimizing for luminosity, texture, and hydration",
        };
      case "complete":
        return {
          title: "Analysis Complete!",
          subtitle: "Your personalized glass skin plan is ready",
        };
      case "error":
        return {
          title: "Analysis Failed",
          subtitle: error || "Something went wrong",
        };
    }
  };

  const phaseMessage = getPhaseMessage();

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          {phaseMessage.title}
        </h1>
        <p className="text-sm text-[#666]">{phaseMessage.subtitle}</p>
      </div>

      {/* Image Preview */}
      <div className="flex justify-center gap-4 mb-8">
        {images.map((image, index) => (
          <img
            key={index}
            src={image.preview}
            alt={`Uploaded skin image ${index + 1}`}
            className="w-24 h-24 object-cover rounded-lg border border-[#eaeaea]"
          />
        ))}
      </div>

      {/* Error Display */}
      {currentPhase === "error" && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg mb-6">
          <p className="font-medium">Analysis failed</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Progress Section with AI Insights */}
      <div className="bg-[#fafafa] rounded-lg p-6 border border-[#eaeaea]">
        <AnalysisProgress steps={analysisSteps} className="mb-6" />
        <div className="flex items-center gap-4">
          <Progress value={progressPercent} className="flex-1" />
          {currentPhase !== "complete" && currentPhase !== "error" && (
            <span className="text-sm text-[#666] whitespace-nowrap">
              {Math.round(progressPercent)}%
              {etaRemaining !== null && etaRemaining > 0 && (
                <> · ~{etaRemaining}s remaining</>
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
