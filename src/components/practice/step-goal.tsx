"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { WizardNavigation } from "@/components/wizard";

interface Goal {
  winCondition: string;
  targetMaster: string;
  measurementCriteria: string;
}

interface StepGoalProps {
  goal: Goal;
  onGoalChange: (goal: Partial<Goal>) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepGoal({
  goal,
  onGoalChange,
  onBack,
  onNext,
}: StepGoalProps) {
  const isValid = goal.winCondition.trim().length > 0;

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          Define Your Win Condition
        </h1>
        <p className="text-[#666]">
          What specific outcome equals success? Be precise and measurable.
        </p>
      </div>

      <div className="mb-6">
        <Label htmlFor="winCondition">Win Condition</Label>
        <Textarea
          id="winCondition"
          placeholder="e.g., Play a 32-bar solo over a jazz standard at 120 BPM with correct chord tones and rhythmic variation"
          value={goal.winCondition}
          onChange={(e) => onGoalChange({ winCondition: e.target.value })}
          className="mt-1.5"
          rows={3}
        />
        <p className="text-xs text-[#999] mt-1.5">
          Describe the specific outcome that proves you&apos;ve mastered this
          skill
        </p>
      </div>

      <div className="rounded-lg border border-[#eaeaea] bg-[#fafafa] p-4 mb-6">
        <p className="text-xs font-medium text-[#999] uppercase tracking-wider mb-4">
          Optional Details
        </p>

        <div className="mb-4">
          <Label htmlFor="targetMaster">Master to emulate (optional)</Label>
          <Input
            id="targetMaster"
            type="text"
            placeholder='e.g., "Play like Bill Evans" or "Write like Hemingway"'
            value={goal.targetMaster}
            onChange={(e) => onGoalChange({ targetMaster: e.target.value })}
            className="mt-1.5"
          />
        </div>

        <div>
          <Label htmlFor="measurementCriteria">
            How will you measure success? (optional)
          </Label>
          <Input
            id="measurementCriteria"
            type="text"
            placeholder="e.g., Record myself and compare to reference, get feedback from instructor"
            value={goal.measurementCriteria}
            onChange={(e) =>
              onGoalChange({ measurementCriteria: e.target.value })
            }
            className="mt-1.5"
          />
        </div>
      </div>

      <WizardNavigation
        onBack={onBack}
        onNext={onNext}
        nextDisabled={!isValid}
      />
    </div>
  );
}
