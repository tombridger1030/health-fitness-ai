"use client";

import * as React from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface WizardNavigationProps {
  onBack?: () => void;
  onNext?: () => void;
  backLabel?: string;
  nextLabel?: string;
  nextDisabled?: boolean;
  showBack?: boolean;
  showNext?: boolean;
  className?: string;
}

export function WizardNavigation({
  onBack,
  onNext,
  backLabel = "Back",
  nextLabel = "Continue",
  nextDisabled = false,
  showBack = true,
  showNext = true,
  className,
}: WizardNavigationProps) {
  return (
    <div className={cn("flex justify-between items-center pt-8", className)}>
      {showBack ? (
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          {backLabel}
        </Button>
      ) : (
        <div />
      )}
      {showNext && (
        <Button onClick={onNext} disabled={nextDisabled}>
          {nextLabel} →
        </Button>
      )}
    </div>
  );
}
