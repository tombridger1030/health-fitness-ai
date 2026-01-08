"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface WizardProgressProps {
  currentStep: number;
  totalSteps: number;
  className?: string;
}

export function WizardProgress({
  currentStep,
  totalSteps,
  className,
}: WizardProgressProps) {
  const progress = (currentStep / totalSteps) * 100;

  return (
    <div className={cn("w-full", className)}>
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm text-[#666]">
          Step {currentStep} of {totalSteps}
        </span>
      </div>
      <div className="h-1 w-full bg-[#eaeaea] rounded-full overflow-hidden">
        <div
          className="h-full bg-black transition-all duration-300 ease-out rounded-full"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
