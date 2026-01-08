"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WizardNavigation } from "@/components/wizard";
import {
  type SkillCategory,
  SKILL_CATEGORY_LABELS,
} from "@/lib/types/practice-program";

interface Skill {
  skillName: string;
  skillCategory: SkillCategory | null;
}

interface StepSkillProps {
  skill: Skill;
  onSkillChange: (skill: Partial<Skill>) => void;
  onNext: () => void;
}

const categories: SkillCategory[] = [
  "music",
  "martial-arts",
  "visual-arts",
  "writing",
  "sports",
  "programming",
  "languages",
  "other",
];

export function StepSkill({ skill, onSkillChange, onNext }: StepSkillProps) {
  const isValid = skill.skillName.trim().length > 0;

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          What skill do you want to master?
        </h1>
        <p className="text-[#666]">
          Enter the skill you want to develop through deliberate practice
        </p>
      </div>

      <div className="mb-6">
        <Label htmlFor="skillName">Skill</Label>
        <Input
          id="skillName"
          type="text"
          placeholder='e.g., "Jazz Piano Improvisation", "Brazilian Jiu-Jitsu", "Oil Painting"'
          value={skill.skillName}
          onChange={(e) => onSkillChange({ skillName: e.target.value })}
          className="mt-1.5"
          autoFocus
        />
      </div>

      <div className="mb-8">
        <p className="text-xs font-medium text-[#999] uppercase tracking-wider mb-3">
          Category (optional)
        </p>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() =>
                onSkillChange({
                  skillCategory:
                    skill.skillCategory === category ? null : category,
                })
              }
              className={`px-4 py-2 text-sm rounded-md border transition-colors ${
                skill.skillCategory === category
                  ? "bg-black text-white border-black"
                  : "bg-white text-black border-[#eaeaea] hover:border-[#999]"
              }`}
            >
              {SKILL_CATEGORY_LABELS[category]}
            </button>
          ))}
        </div>
      </div>

      <WizardNavigation
        onNext={onNext}
        nextDisabled={!isValid}
        showBack={false}
      />
    </div>
  );
}
