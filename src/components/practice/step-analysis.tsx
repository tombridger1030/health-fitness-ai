"use client";

import * as React from "react";
import { Progress } from "@/components/ui/progress";
import {
  type PracticeProgram,
  type PracticeAnalysisStep,
  parsePracticeAnalysisSteps,
  getAllPracticeStepsWithStatus,
  extractProgramJson,
  PRACTICE_ANALYSIS_STEP_ORDER,
} from "@/lib/types/practice-program";
import { useUserPreferences } from "@/lib/hooks/use-preferences";
import { Check, Loader2 } from "lucide-react";

interface PracticeData {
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
}

interface StepAnalysisProps {
  data: PracticeData;
  onComplete: (result: PracticeProgram | null, rawText: string) => void;
}

function StepIndicator({ step }: { step: PracticeAnalysisStep }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`w-6 h-6 rounded-full flex items-center justify-center ${
          step.status === "complete"
            ? "bg-[#0ea371] text-white"
            : step.status === "in_progress"
              ? "bg-black text-white"
              : "bg-[#fafafa] text-[#999] border border-[#eaeaea]"
        }`}
      >
        {step.status === "complete" ? (
          <Check className="h-3.5 w-3.5" />
        ) : step.status === "in_progress" ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <span className="text-xs">
            {PRACTICE_ANALYSIS_STEP_ORDER.indexOf(step.stepId) + 1}
          </span>
        )}
      </div>
      <div className="flex-1">
        <p
          className={`text-sm font-medium ${
            step.status === "pending" ? "text-[#999]" : "text-black"
          }`}
        >
          {step.title}
        </p>
        {step.insight && step.status !== "pending" && (
          <p className="text-xs text-[#666] mt-0.5 line-clamp-1">
            {step.insight}
          </p>
        )}
      </div>
    </div>
  );
}

export function StepAnalysis({ data, onComplete }: StepAnalysisProps) {
  const { preferences } = useUserPreferences();
  const [streamedText, setStreamedText] = React.useState("");
  const [isStreaming, setIsStreaming] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const hasStarted = React.useRef(false);

  React.useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;

    const generateProgram = async () => {
      setIsStreaming(true);
      setError(null);

      try {
        const response = await fetch("/api/generate-program", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            skill: data.skill,
            level: data.level,
            goal: data.goal,
            schedule: data.schedule,
            resources: data.resources,
            preferences,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to generate program");
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error("No reader available");

        const decoder = new TextDecoder();
        let fullText = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          fullText += chunk;
          setStreamedText(fullText);
        }

        // Parse the final result
        const program = extractProgramJson(fullText);
        onComplete(program, fullText);
      } catch (err) {
        console.error("Program generation error:", err);
        setError("Failed to generate your practice program. Please try again.");
        setIsStreaming(false);
      }
    };

    generateProgram();
  }, []);

  const parsedSteps = parsePracticeAnalysisSteps(streamedText);
  const allSteps = getAllPracticeStepsWithStatus(parsedSteps);
  const completedCount = allSteps.filter((s) => s.status === "complete").length;
  const progress = (completedCount / allSteps.length) * 100;

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          Generating Your Program
        </h1>
        <p className="text-[#666]">
          Creating a 12-week deliberate practice plan for {data.skill.skillName}
        </p>
      </div>

      {error ? (
        <div className="p-6 rounded-lg border border-red-200 bg-red-50">
          <p className="text-red-800">{error}</p>
        </div>
      ) : (
        <>
          <div className="mb-6">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-[#666]">Progress</span>
              <span className="text-[#666]">
                {completedCount} of {allSteps.length} steps
              </span>
            </div>
            <Progress value={progress} className="h-1" />
          </div>

          <div className="rounded-lg border border-[#eaeaea] bg-white p-6">
            <div className="space-y-4">
              {allSteps.map((step) => (
                <StepIndicator key={step.stepId} step={step} />
              ))}
            </div>
          </div>

          {isStreaming && (
            <div className="mt-6 p-4 rounded-lg bg-[#fafafa] border border-[#eaeaea]">
              <p className="text-xs text-[#999] uppercase tracking-wider mb-2">
                Live Progress
              </p>
              <div className="text-sm text-[#666] font-mono max-h-32 overflow-y-auto whitespace-pre-wrap">
                {streamedText.slice(-500)}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
