"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { WizardProgress } from "./wizard-progress";
import { cn } from "@/lib/utils";

interface WizardHeaderProps {
  currentStep: number;
  totalSteps: number;
  backHref?: string;
  backLabel?: string;
  className?: string;
}

export function WizardHeader({
  currentStep,
  totalSteps,
  backHref = "/",
  backLabel = "Back to Home",
  className,
}: WizardHeaderProps) {
  return (
    <div className={cn("space-y-6 mb-12", className)}>
      <div className="flex justify-between items-center">
        <Link
          href={backHref}
          className="flex items-center gap-2 text-sm text-[#666] hover:text-black transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {backLabel}
        </Link>
        <span className="text-sm text-[#666]">
          Step {currentStep} of {totalSteps}
        </span>
      </div>
      <WizardProgress currentStep={currentStep} totalSteps={totalSteps} />
    </div>
  );
}
