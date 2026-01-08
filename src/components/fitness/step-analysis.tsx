"use client";

import * as React from "react";
import { type ProcessedImage } from "@/components/ui/file-upload";
import { Progress } from "@/components/ui/progress";
import { AnalysisProgress } from "@/components/wizard";
import {
  extractPhase1Json,
  extractPhase2Json,
} from "@/lib/ai/prompts/fitness-analysis";
import {
  parseFitnessSteps,
  FITNESS_STEP_TITLES,
  FITNESS_STEP_ORDER,
  type FitnessAnalysisResult,
  type FitnessAnalysisStepId,
  type FitnessPhase1Result,
  type FitnessResearchSource,
  type ExerciseEvidence,
} from "@/lib/types/fitness-analysis";
import { useUserPreferences } from "@/lib/hooks/use-preferences";

interface Photos {
  frontRelaxed: ProcessedImage | null;
  frontFlexed: ProcessedImage | null;
  sideRelaxed: ProcessedImage | null;
  sideFlexed: ProcessedImage | null;
  backRelaxed: ProcessedImage | null;
  backFlexed: ProcessedImage | null;
}

interface FitnessData {
  photos: Photos;
  measurements: {
    height: string;
    heightUnit: "ft" | "cm";
    weight: string;
    weightUnit: "lbs" | "kg";
    chest?: string;
    waist?: string;
    arms?: string;
    thighs?: string;
  };
  goal: {
    goalImage: ProcessedImage | null;
    goalDescription: string;
    targetWeight?: string;
    trainingFocus: "physique" | "sport";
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
    level: "beginner" | "intermediate" | "advanced";
    benchPress?: string;
    squat?: string;
    deadlift?: string;
    equipment: string[];
  };
  recovery: {
    injuries: string;
    age: string;
    sleepHours: string;
    stressLevel: "low" | "moderate" | "high";
    recoveryTools: string[];
  };
}

interface StepAnalysisProps {
  data: FitnessData;
  onComplete: (result: FitnessAnalysisResult | null, rawText: string) => void;
}

type AnalysisPhase = "phase1" | "research" | "phase2" | "complete" | "error";

interface ResearchResult {
  sources: FitnessResearchSource[];
  exerciseEvidence: Record<string, ExerciseEvidence>;
  sportWarmupProtocols: Record<string, string[]>;
}

export function StepAnalysis({ data, onComplete }: StepAnalysisProps) {
  const { preferences } = useUserPreferences();
  const [currentPhase, setCurrentPhase] =
    React.useState<AnalysisPhase>("phase1");
  const [phase1Text, setPhase1Text] = React.useState("");
  const [phase1Result, setPhase1Result] =
    React.useState<FitnessPhase1Result | null>(null);
  const [researchResult, setResearchResult] =
    React.useState<ResearchResult | null>(null);
  const [phase2Text, setPhase2Text] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const hasStarted = React.useRef(false);

  // Prepare request body data
  const prepareRequestBody = React.useCallback(() => {
    const photoImages = Object.entries(data.photos)
      .filter(([, photo]) => photo !== null)
      .map(([key, photo]) => ({
        key,
        base64: photo!.base64,
        type: photo!.file.type,
      }));

    const goalImageData = data.goal.goalImage
      ? {
          base64: data.goal.goalImage.base64,
          type: data.goal.goalImage.file.type,
        }
      : undefined;

    return {
      photos: photoImages,
      goalImage: goalImageData,
      measurements: data.measurements,
      goal: {
        description: data.goal.goalDescription,
        targetWeight: data.goal.targetWeight,
      },
      activity: data.activity,
      experience: data.experience,
      recovery: data.recovery,
      preferences,
    };
  }, [data, preferences]);

  // Start Phase 1 on mount
  React.useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;
    runPhase1();
  }, []);

  // Run Phase 1: Physique Assessment
  const runPhase1 = async () => {
    try {
      const requestBody = prepareRequestBody();

      const response = await fetch("/api/analyze-fitness?phase=1", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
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

  // Run Research: Find exercise science evidence
  const runResearch = async (phase1: FitnessPhase1Result) => {
    let research: ResearchResult = {
      sources: [],
      exerciseEvidence: {},
      sportWarmupProtocols: {},
    };

    try {
      // Pass sports and goal context for better research targeting
      const sports = data.activity.sports.map((s) => s.name);
      const goalDescription = data.goal.goalDescription;
      const trainingFocus = data.goal.trainingFocus;

      const response = await fetch("/api/research-fitness", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phase1,
          sports,
          goalDescription,
          trainingFocus,
        }),
      });

      if (!response.ok) {
        console.warn("Research failed, continuing without research data");
      } else {
        research = await response.json();
        console.log("Research complete:", research);
      }
    } catch (err) {
      console.warn("Research error, continuing:", err);
    }

    setResearchResult(research);
    setCurrentPhase("phase2");
    runPhase2(phase1, research);
  };

  // Run Phase 2: Program Generation
  const runPhase2 = async (
    phase1: FitnessPhase1Result,
    research: ResearchResult,
  ) => {
    try {
      const requestBody = prepareRequestBody();

      const response = await fetch("/api/analyze-fitness?phase=2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phase1,
          research,
          userData: {
            measurements: requestBody.measurements,
            goal: requestBody.goal,
            activity: requestBody.activity,
            experience: requestBody.experience,
            recovery: requestBody.recovery,
          },
          preferences,
        }),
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
      setCurrentPhase("complete");

      // Combine Phase 1 + Phase 2 + Research into final result
      const finalResult: FitnessAnalysisResult = {
        currentPhysique: phase1.currentPhysique,
        goalAnalysis: phase1.goalAnalysis,
        trainingProgram: phase2Data.trainingProgram,
        nutrition: phase2Data.nutrition,
        weeklySchedule: phase2Data.weeklySchedule,
        recovery: phase2Data.recovery,
        summary: phase2Data.summary,
        researchSources: research.sources,
        exerciseEvidence: research.exerciseEvidence,
      };

      onComplete(finalResult, phase1Text + "\n\n" + fullText);
    } catch (err) {
      console.error("Phase 2 error:", err);
      setError(
        err instanceof Error ? err.message : "Program generation failed",
      );
      setCurrentPhase("error");
    }
  };

  // Parse step markers from current phase text
  const parsedSteps = React.useMemo(() => {
    const text =
      currentPhase === "phase1" || currentPhase === "research"
        ? phase1Text
        : phase1Text + phase2Text;
    return parseFitnessSteps(text);
  }, [phase1Text, phase2Text, currentPhase]);

  // Build display steps with status and insights
  const analysisSteps = React.useMemo(() => {
    const parsedIds = new Set(parsedSteps.map((s) => s.stepId));

    return FITNESS_STEP_ORDER.map((stepId) => {
      const parsed = parsedSteps.find((s) => s.stepId === stepId);

      // Handle finalizing step specially - controlled by phase completion
      if (stepId === "finalizing") {
        const phase2StepCount = parsedSteps.filter((s) =>
          [
            "training_plan",
            "nutrition_plan",
            "weekly_schedule",
            "recovery_plan",
          ].includes(s.stepId),
        ).length;
        const isNearComplete =
          currentPhase === "phase2" && phase2StepCount >= 3;

        return {
          label: FITNESS_STEP_TITLES.finalizing,
          status:
            currentPhase === "complete"
              ? ("completed" as const)
              : isNearComplete
                ? ("in_progress" as const)
                : ("pending" as const),
          insight:
            currentPhase === "complete"
              ? "Complete!"
              : "Generating your plan...",
        };
      }

      // Handle research step specially
      if (stepId === "research") {
        if (currentPhase === "research") {
          return {
            label: FITNESS_STEP_TITLES.research,
            status: "in_progress" as const,
            insight: "Searching for exercise science evidence...",
          };
        } else if (currentPhase === "phase2" || currentPhase === "complete") {
          return {
            label: FITNESS_STEP_TITLES.research,
            status: "completed" as const,
            insight: researchResult
              ? `Found ${researchResult.sources.length} research sources`
              : "Research complete",
          };
        }
        return {
          label: FITNESS_STEP_TITLES.research,
          status: "pending" as const,
          insight: undefined,
        };
      }

      // For other steps, use parsed data
      if (parsed) {
        return {
          label: FITNESS_STEP_TITLES[stepId],
          status:
            parsed.status === "complete"
              ? ("completed" as const)
              : ("in_progress" as const),
          insight: parsed.insight,
        };
      }

      // Determine status based on phase
      let status: "pending" | "in_progress" | "completed" = "pending";
      const isPhase1Step = ["physique_assessment", "goal_comparison"].includes(
        stepId,
      );
      const isPhase2Step = [
        "training_plan",
        "nutrition_plan",
        "weekly_schedule",
        "recovery_plan",
      ].includes(stepId);

      if (
        isPhase1Step &&
        (currentPhase === "research" ||
          currentPhase === "phase2" ||
          currentPhase === "complete")
      ) {
        status = "completed";
      } else if (isPhase2Step && currentPhase === "complete") {
        status = "completed";
      }

      return {
        label: FITNESS_STEP_TITLES[stepId],
        status,
        insight: undefined,
      };
    });
  }, [parsedSteps, currentPhase, researchResult]);

  // Calculate progress percentage
  const completedCount = analysisSteps.filter(
    (s) => s.status === "completed",
  ).length;
  const progressPercent = (completedCount / FITNESS_STEP_ORDER.length) * 100;

  // Get phase-specific messaging
  const getPhaseMessage = () => {
    switch (currentPhase) {
      case "phase1":
        return {
          title: "Analyzing Your Physique...",
          subtitle: "AI is examining your photos to assess current condition",
        };
      case "research":
        return {
          title: "Finding Research Sources...",
          subtitle: "Searching for exercise science evidence",
        };
      case "phase2":
        return {
          title: "Building Your Program...",
          subtitle: "Creating personalized training plan based on research",
        };
      case "complete":
        return {
          title: "Plan Complete!",
          subtitle: "Your transformation plan is ready",
        };
      case "error":
        return {
          title: "Analysis Failed",
          subtitle: error || "Something went wrong",
        };
    }
  };

  const phaseMessage = getPhaseMessage();

  // Get photo previews
  const photoEntries = Object.entries(data.photos).filter(
    ([, photo]) => photo !== null,
  );

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          {phaseMessage.title}
        </h1>
        <p className="text-sm text-[#666]">{phaseMessage.subtitle}</p>
      </div>

      {/* Photo Previews */}
      <div className="flex justify-center gap-2 flex-wrap mb-8">
        {photoEntries.map(([key, photo]) => (
          <img
            key={key}
            src={photo!.preview}
            alt={key}
            className="w-16 h-16 object-cover rounded-lg border border-[#eaeaea]"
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

      {/* Progress Section */}
      <div className="bg-[#fafafa] rounded-lg p-6 border border-[#eaeaea]">
        <AnalysisProgress steps={analysisSteps} className="mb-6" />
        <Progress value={progressPercent} />
      </div>
    </div>
  );
}
