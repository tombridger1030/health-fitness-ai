"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  FileText,
  RotateCcw,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import type { EnhancedSkinAnalysisResult } from "@/lib/types/skin-analysis";
import {
  SkinTypeCard,
  ConditionCard,
  ProductSection,
  TreatmentSection,
  RoutineSection,
  SourcesSection,
  RootCausesSection,
} from "./results";
import { GlassSkinMetricsCard } from "./results/glass-skin-metrics-card";
import { StageProgress } from "./results/stage-progress";
import { GlassSkinEnhancementSection } from "./results/glass-skin-enhancement-section";

interface StepResultsProps {
  result: EnhancedSkinAnalysisResult | null;
  rawText: string | null;
  onReset: () => void;
}

export function StepResults({ result, rawText, onReset }: StepResultsProps) {
  const [showRawText, setShowRawText] = React.useState(false);

  const handleDownloadPDF = () => {
    // Create a formatted text download
    const content = rawText || JSON.stringify(result, null, 2);
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `skin-analysis-${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Fallback if no structured result
  if (!result) {
    return (
      <div>
        <div className="flex items-center justify-center gap-2 text-[#0ea371] mb-6">
          <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
          <span className="font-medium">Analysis Complete</span>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
            Your Skin Analysis Report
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

        <div className="flex justify-center gap-4 mb-8">
          <Button onClick={handleDownloadPDF} className="gap-2">
            <FileText className="h-4 w-4" />
            Download Report
          </Button>
          <Button variant="secondary" onClick={onReset} className="gap-2">
            <RotateCcw className="h-4 w-4" />
            New Analysis
          </Button>
        </div>

        {rawText && (
          <Card className="p-6 mb-6">
            <pre className="whitespace-pre-wrap font-mono text-sm text-[#666]">
              {rawText}
            </pre>
          </Card>
        )}

        <div className="bg-[#fafafa] rounded-lg p-4 border border-[#eaeaea]">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-4 w-4 text-[#999] flex-shrink-0 mt-0.5" />
            <p className="text-xs text-[#666]">
              This is AI-generated advice for informational purposes only.
              Always consult a dermatologist for medical concerns.
            </p>
          </div>
        </div>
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
        <span className="font-medium">Analysis Complete</span>
      </div>

      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          Your Skin Analysis Report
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
        <Button onClick={handleDownloadPDF} className="gap-2">
          <FileText className="h-4 w-4" />
          Download Report
        </Button>
        <Button variant="secondary" onClick={onReset} className="gap-2">
          <RotateCcw className="h-4 w-4" />
          New Analysis
        </Button>
      </div>

      {/* Summary */}
      {result.summary && (
        <Card className="mb-6 bg-gradient-to-r from-[#fafafa] to-white">
          <CardContent className="pt-6">
            <p className="text-sm text-[#666] leading-relaxed">
              {result.summary}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Structured Results */}
      <div className="space-y-6">
        {/* Glass Skin Journey Stage */}
        {result.userStage && <StageProgress userStage={result.userStage} />}

        {/* Glass Skin Metrics */}
        {result.glassSkinMetrics && (
          <GlassSkinMetricsCard metrics={result.glassSkinMetrics} />
        )}

        {/* Skin Type */}
        <SkinTypeCard skinType={result.skinType} />

        {/* Detected Conditions */}
        <ConditionCard conditions={result.conditions} />

        {/* Root Causes */}
        <RootCausesSection rootCauses={result.rootCauses} />

        {/* Treatment Plan */}
        <TreatmentSection treatments={result.treatments} />

        {/* Products */}
        <ProductSection products={result.products} />

        {/* Routine */}
        <RoutineSection
          morningRoutine={result.morningRoutine}
          eveningRoutine={result.eveningRoutine}
        />

        {/* Research Sources */}
        <SourcesSection sources={result.sources} />

        {/* Phase 3: Glass Skin Enhancement */}
        {result.phase3 && (
          <GlassSkinEnhancementSection phase3={result.phase3} />
        )}
      </div>

      {/* Raw Text Toggle */}
      {rawText && (
        <div className="mt-6">
          <button
            onClick={() => setShowRawText(!showRawText)}
            className="flex items-center gap-2 text-sm text-[#666] hover:text-black transition-colors mb-4"
          >
            {showRawText ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
            {showRawText ? "Hide" : "Show"} Full Analysis Text
          </button>
          {showRawText && (
            <Card className="p-6">
              <pre className="whitespace-pre-wrap font-mono text-xs text-[#666]">
                {rawText}
              </pre>
            </Card>
          )}
        </div>
      )}

      {/* Disclaimer */}
      <div className="mt-6 bg-[#fafafa] rounded-lg p-4 border border-[#eaeaea]">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-4 w-4 text-[#999] flex-shrink-0 mt-0.5" />
          <p className="text-xs text-[#666]">
            This is AI-generated advice for informational purposes only. Always
            consult a dermatologist for medical concerns. Individual results may
            vary.
          </p>
        </div>
      </div>
    </div>
  );
}
