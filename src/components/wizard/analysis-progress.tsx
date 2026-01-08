"use client";

import * as React from "react";
import { Check, Circle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnalysisStep {
  label: string;
  status: "pending" | "in_progress" | "completed";
  insight?: string;
}

interface AnalysisProgressProps {
  steps: AnalysisStep[];
  className?: string;
}

export function AnalysisProgress({ steps, className }: AnalysisProgressProps) {
  return (
    <div className={cn("space-y-3", className)}>
      {steps.map((step, index) => (
        <div
          key={index}
          className={cn(
            "flex gap-3 transition-all duration-300",
            step.status === "pending" && "opacity-50",
          )}
        >
          <div className="flex-shrink-0 pt-0.5">
            {step.status === "completed" ? (
              <div className="w-5 h-5 rounded-full bg-[#0ea371] flex items-center justify-center">
                <Check className="h-3 w-3 text-white" />
              </div>
            ) : step.status === "in_progress" ? (
              <Loader2 className="w-5 h-5 text-[#0070f3] animate-spin" />
            ) : (
              <Circle className="w-5 h-5 text-[#ccc]" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <span
              className={cn(
                "text-sm font-medium block",
                step.status === "completed" && "text-[#0ea371]",
                step.status === "in_progress" && "text-[#0070f3]",
                step.status === "pending" && "text-[#999]",
              )}
            >
              {step.label}
              {step.status === "in_progress" && "..."}
            </span>
            {step.insight && (
              <p
                className={cn(
                  "text-xs mt-0.5 leading-relaxed",
                  step.status === "completed" && "text-[#666]",
                  step.status === "in_progress" && "text-[#0070f3]/70",
                )}
              >
                {step.insight}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
