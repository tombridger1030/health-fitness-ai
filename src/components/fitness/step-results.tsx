"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FileText, RotateCcw, AlertTriangle, Loader2 } from "lucide-react";
import type { FitnessAnalysisResult } from "@/lib/types/fitness-analysis";
import {
  PhysiqueCard,
  GoalCard,
  WorkoutSection,
  NutritionSection,
  ScheduleSection,
  SourcesSection,
} from "./results";
import { generateFitnessPDF } from "./pdf/FitnessPlanPDF";

interface StepResultsProps {
  result: FitnessAnalysisResult | null;
  rawText: string;
  onReset: () => void;
}

export function StepResults({ result, rawText, onReset }: StepResultsProps) {
  const [isGeneratingPDF, setIsGeneratingPDF] = React.useState(false);

  const handleDownloadPDF = async () => {
    if (!result) {
      // Fallback to text download if no structured result
      const blob = new Blob([rawText], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `fitness-plan-${new Date().toISOString().split("T")[0]}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      return;
    }

    setIsGeneratingPDF(true);
    try {
      const pdfBlob = await generateFitnessPDF(result);
      const url = URL.createObjectURL(pdfBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `fitness-plan-${new Date().toISOString().split("T")[0]}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to generate PDF:", error);
      // Fallback to text download
      const blob = new Blob([rawText], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `fitness-plan-${new Date().toISOString().split("T")[0]}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // Fallback if no structured result
  if (!result) {
    return (
      <div>
        <div className="flex items-center justify-center gap-2 text-amber-500 mb-6">
          <AlertTriangle className="h-5 w-5" />
          <span className="font-medium">Partial Results</span>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
            Your Fitness Transformation Plan
          </h1>
          <p className="text-sm text-[#666]">
            Could not parse structured data. Displaying raw text.
          </p>
        </div>

        <div className="flex justify-center gap-4 mb-8">
          <Button onClick={handleDownloadPDF} className="gap-2">
            <FileText className="h-4 w-4" />
            Download Plan
          </Button>
          <Button variant="secondary" onClick={onReset} className="gap-2">
            <RotateCcw className="h-4 w-4" />
            New Plan
          </Button>
        </div>

        <Card className="p-6">
          <pre className="whitespace-pre-wrap font-mono text-sm text-[#666]">
            {rawText}
          </pre>
        </Card>
      </div>
    );
  }

  return (
    <div>
      {/* Success Header */}
      <div className="flex items-center justify-center gap-2 text-[#0ea371] mb-6">
        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
            clipRule="evenodd"
          />
        </svg>
        <span className="font-medium">Plan Complete</span>
      </div>

      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          Your Fitness Transformation Plan
        </h1>
        <p className="text-sm text-[#666]">
          Generated{" "}
          {new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center gap-4 mb-8">
        <Button
          onClick={handleDownloadPDF}
          disabled={isGeneratingPDF}
          className="gap-2"
        >
          {isGeneratingPDF ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <FileText className="h-4 w-4" />
              Download PDF
            </>
          )}
        </Button>
        <Button variant="secondary" onClick={onReset} className="gap-2">
          <RotateCcw className="h-4 w-4" />
          New Plan
        </Button>
      </div>

      {/* Summary */}
      {result.summary && (
        <Card className="p-6 mb-6">
          <p className="text-sm text-[#666]">{result.summary}</p>
        </Card>
      )}

      {/* Structured Results */}
      <div className="space-y-6">
        {/* Physique Assessment & Goal Analysis */}
        <div className="grid gap-6 md:grid-cols-2">
          <PhysiqueCard physique={result.currentPhysique} />
          <GoalCard goal={result.goalAnalysis} />
        </div>

        {/* Training Program */}
        <WorkoutSection
          program={result.trainingProgram}
          researchSources={result.researchSources}
        />

        {/* Nutrition Plan */}
        <NutritionSection nutrition={result.nutrition} />

        {/* Weekly Schedule & Recovery */}
        <ScheduleSection
          schedule={result.weeklySchedule}
          recovery={result.recovery}
        />

        {/* Research Sources */}
        {result.researchSources && result.researchSources.length > 0 && (
          <SourcesSection sources={result.researchSources} />
        )}
      </div>

      {/* Disclaimer */}
      <div className="bg-[#fafafa] rounded-lg p-4 border border-[#eaeaea] mt-8">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-4 w-4 text-[#999] flex-shrink-0 mt-0.5" />
          <p className="text-xs text-[#666]">
            This is AI-generated advice for informational purposes only. Always
            consult a certified personal trainer or physician before starting a
            new fitness program.
          </p>
        </div>
      </div>
    </div>
  );
}
