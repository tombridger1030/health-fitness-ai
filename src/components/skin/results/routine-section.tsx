"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { RoutineStep } from "@/lib/types/skin-analysis";
import { Sun, Moon, Clock, Lightbulb } from "lucide-react";

interface RoutineSectionProps {
  morningRoutine: RoutineStep[];
  eveningRoutine: RoutineStep[];
}

interface RoutineStepItemProps {
  step: RoutineStep;
  isLast: boolean;
}

function RoutineStepItem({ step, isLast }: RoutineStepItemProps) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className="w-6 h-6 rounded-full bg-[#f5f5f5] border border-[#eaeaea] flex items-center justify-center text-xs font-medium text-[#666]">
          {step.step}
        </div>
        {!isLast && <div className="flex-1 w-px bg-[#eaeaea] mt-2" />}
      </div>
      <div className={`flex-1 ${isLast ? "" : "pb-4"}`}>
        <p className="font-medium text-black text-sm">{step.action}</p>
        {step.product && (
          <p className="text-sm text-[#666] mt-0.5">{step.product}</p>
        )}
        {step.duration && (
          <div className="flex items-center gap-1 mt-1 text-xs text-[#999]">
            <Clock className="h-3 w-3" />
            {step.duration}
          </div>
        )}
        {step.tip && (
          <div className="flex items-start gap-1 mt-2 p-2 bg-[#fafafa] rounded-md border border-[#eaeaea]">
            <Lightbulb className="h-3 w-3 text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-[#666]">{step.tip}</p>
          </div>
        )}
      </div>
    </div>
  );
}

interface RoutineCardProps {
  title: string;
  icon: React.ReactNode;
  steps: RoutineStep[];
  accentColor: string;
}

function RoutineCard({ title, icon, steps, accentColor }: RoutineCardProps) {
  if (steps.length === 0) {
    return null;
  }

  return (
    <div className="flex-1">
      <div className={`flex items-center gap-2 mb-4 ${accentColor}`}>
        {icon}
        <h4 className="font-semibold text-black">{title}</h4>
      </div>
      <div className="space-y-0">
        {steps.map((step, idx) => (
          <RoutineStepItem
            key={idx}
            step={step}
            isLast={idx === steps.length - 1}
          />
        ))}
      </div>
    </div>
  );
}

export function RoutineSection({
  morningRoutine,
  eveningRoutine,
}: RoutineSectionProps) {
  if (morningRoutine.length === 0 && eveningRoutine.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <p className="text-xs font-medium text-[#999] uppercase tracking-wider">
          Daily Skincare Routine
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-8">
          <RoutineCard
            title="Morning Routine"
            icon={<Sun className="h-5 w-5 text-amber-500" />}
            steps={morningRoutine}
            accentColor="text-amber-500"
          />
          <RoutineCard
            title="Evening Routine"
            icon={<Moon className="h-5 w-5 text-indigo-500" />}
            steps={eveningRoutine}
            accentColor="text-indigo-500"
          />
        </div>
      </CardContent>
    </Card>
  );
}
