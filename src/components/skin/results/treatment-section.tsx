"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { EnhancedSkinAnalysisResult } from "@/lib/types/skin-analysis";
import { Beaker, ExternalLink, FileText } from "lucide-react";

type EnhancedTreatment = EnhancedSkinAnalysisResult["treatments"][number];

interface TreatmentSectionProps {
  treatments: EnhancedTreatment[];
}

interface SingleTreatmentProps {
  treatment: EnhancedTreatment;
  index: number;
}

function SingleTreatment({ treatment, index }: SingleTreatmentProps) {
  const hasResearchLinks =
    treatment.researchLinks && treatment.researchLinks.length > 0;
  const hasConditionTargeting =
    treatment.targetsConditions && treatment.targetsConditions.length > 0;

  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm font-medium">
          {index + 1}
        </div>
        <div className="flex-1 w-px bg-[#eaeaea] mt-2" />
      </div>
      <div className="flex-1 pb-6">
        <div className="flex items-center gap-2 mb-1">
          <Beaker className="h-4 w-4 text-[#666]" />
          <h4 className="font-medium text-black">{treatment.ingredient}</h4>
        </div>
        <p className="text-sm font-medium text-[#666] mb-1">
          {treatment.purpose}
        </p>

        {/* Condition Targeting - NEW */}
        {hasConditionTargeting && (
          <div className="mb-2 flex flex-wrap items-center gap-1">
            <span className="text-[10px] text-[#999] uppercase tracking-wider">
              Targets:
            </span>
            {treatment.targetsConditions?.map((condition, idx) => (
              <span
                key={idx}
                className="text-xs px-2 py-0.5 bg-black text-white rounded-full capitalize"
              >
                {condition}
              </span>
            ))}
          </div>
        )}

        {/* Mechanism - NEW */}
        {treatment.mechanism && (
          <p className="text-xs text-[#0ea371] mb-2">
            How it works: {treatment.mechanism}
          </p>
        )}

        <p className="text-sm text-[#999] mb-2">{treatment.howToUse}</p>

        {treatment.scientificBasis && (
          <p className="text-xs text-[#999] italic mb-2">
            {treatment.scientificBasis}
          </p>
        )}

        {/* Research Links */}
        {hasResearchLinks && (
          <div className="mt-2 space-y-1">
            {treatment.researchLinks?.map((link, idx) => (
              <a
                key={idx}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 transition-colors"
              >
                <FileText className="h-3 w-3" />
                <span className="underline">{link.title}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function TreatmentSection({ treatments }: TreatmentSectionProps) {
  if (treatments.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <p className="text-xs font-medium text-[#999] uppercase tracking-wider">
          Treatment Plan
        </p>
      </CardHeader>
      <CardContent>
        <div className="mt-2">
          {treatments.map((treatment, idx) => (
            <SingleTreatment key={idx} treatment={treatment} index={idx} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
