"use client";

import * as React from "react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { WizardNavigation } from "@/components/wizard";
import {
  type SkillLevel,
  SKILL_LEVEL_LABELS,
} from "@/lib/types/practice-program";

interface Level {
  currentLevel: SkillLevel | null;
  experienceDescription: string;
  knownTechniques: string[];
}

interface StepLevelProps {
  level: Level;
  onLevelChange: (level: Partial<Level>) => void;
  onBack: () => void;
  onNext: () => void;
}

const levels: SkillLevel[] = [
  "complete-beginner",
  "some-experience",
  "intermediate",
  "advanced",
];

export function StepLevel({
  level,
  onLevelChange,
  onBack,
  onNext,
}: StepLevelProps) {
  const isValid = level.currentLevel !== null;

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          What&apos;s your current level?
        </h1>
        <p className="text-[#666]">
          Help us calibrate your practice program to your experience
        </p>
      </div>

      <div className="mb-6">
        <p className="text-xs font-medium text-[#999] uppercase tracking-wider mb-3">
          Experience Level
        </p>
        <div className="grid grid-cols-1 gap-3">
          {levels.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => onLevelChange({ currentLevel: lvl })}
              className={`p-4 text-left rounded-lg border transition-colors ${
                level.currentLevel === lvl
                  ? "bg-black text-white border-black"
                  : "bg-white text-black border-[#eaeaea] hover:border-[#999]"
              }`}
            >
              <div className="font-medium">{SKILL_LEVEL_LABELS[lvl].label}</div>
              <div
                className={`text-sm mt-1 ${
                  level.currentLevel === lvl ? "text-white/70" : "text-[#666]"
                }`}
              >
                {SKILL_LEVEL_LABELS[lvl].description}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <Label htmlFor="experienceDescription">
          Describe your experience (optional)
        </Label>
        <Textarea
          id="experienceDescription"
          placeholder="e.g., Played piano for 2 years but never improvised. Can read sheet music and play basic classical pieces."
          value={level.experienceDescription}
          onChange={(e) =>
            onLevelChange({ experienceDescription: e.target.value })
          }
          className="mt-1.5"
          rows={3}
        />
      </div>

      <WizardNavigation
        onBack={onBack}
        onNext={onNext}
        nextDisabled={!isValid}
      />
    </div>
  );
}
