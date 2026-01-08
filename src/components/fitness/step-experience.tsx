"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { WizardNavigation } from "@/components/wizard";

interface Experience {
  level: "beginner" | "intermediate" | "advanced";
  benchPress?: string;
  squat?: string;
  deadlift?: string;
  equipment: string[];
}

interface StepExperienceProps {
  experience: Experience;
  onExperienceChange: (experience: Partial<Experience>) => void;
  onBack: () => void;
  onNext: () => void;
}

const EXPERIENCE_LEVELS = [
  { value: "beginner", label: "Beginner", description: "< 1 year" },
  { value: "intermediate", label: "Intermediate", description: "1-3 years" },
  { value: "advanced", label: "Advanced", description: "3+ years" },
];

const EQUIPMENT_OPTIONS = [
  "Dumbbells",
  "Barbell + Plates",
  "Squat Rack",
  "Adjustable Bench",
  "Pull-up / Dip Bar",
  "Weighted Belt",
  "Cable Machine",
  "Leg Press",
  "Other machines",
];

export function StepExperience({
  experience,
  onExperienceChange,
  onBack,
  onNext,
}: StepExperienceProps) {
  const toggleEquipment = (item: string) => {
    const newEquipment = experience.equipment.includes(item)
      ? experience.equipment.filter((e) => e !== item)
      : [...experience.equipment, item];
    onExperienceChange({ equipment: newEquipment });
  };

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          Training Experience & Equipment
        </h1>
      </div>

      {/* Experience Level */}
      <div className="bg-white rounded-lg p-6 border border-[#eaeaea] mb-6">
        <Label className="mb-4 block">Your experience level</Label>
        <div className="grid grid-cols-3 gap-3">
          {EXPERIENCE_LEVELS.map((level) => (
            <button
              key={level.value}
              onClick={() =>
                onExperienceChange({
                  level: level.value as Experience["level"],
                })
              }
              className={`p-4 rounded-lg border text-center transition-colors ${
                experience.level === level.value
                  ? "bg-black text-white border-black"
                  : "bg-white text-black border-[#eaeaea] hover:border-[#999]"
              }`}
            >
              <p className="font-medium">{level.label}</p>
              <p
                className={`text-xs ${experience.level === level.value ? "text-white/70" : "text-[#666]"}`}
              >
                {level.description}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Lift Numbers */}
      <div className="bg-[#fafafa] rounded-lg p-6 border border-[#eaeaea] mb-6">
        <p className="text-sm font-medium text-black mb-4">
          Current lift numbers (optional)
        </p>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label htmlFor="bench">Bench Press</Label>
            <Input
              id="bench"
              type="number"
              placeholder="185"
              suffix="lbs"
              value={experience.benchPress || ""}
              onChange={(e) =>
                onExperienceChange({ benchPress: e.target.value })
              }
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="squat">Squat</Label>
            <Input
              id="squat"
              type="number"
              placeholder="225"
              suffix="lbs"
              value={experience.squat || ""}
              onChange={(e) => onExperienceChange({ squat: e.target.value })}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="deadlift">Deadlift</Label>
            <Input
              id="deadlift"
              type="number"
              placeholder="285"
              suffix="lbs"
              value={experience.deadlift || ""}
              onChange={(e) => onExperienceChange({ deadlift: e.target.value })}
              className="mt-1.5"
            />
          </div>
        </div>
      </div>

      {/* Equipment */}
      <div className="bg-white rounded-lg p-6 border border-[#eaeaea]">
        <Label className="mb-4 block">Available equipment</Label>
        <div className="space-y-3">
          {EQUIPMENT_OPTIONS.map((item) => (
            <Checkbox
              key={item}
              checked={experience.equipment.includes(item)}
              onChange={() => toggleEquipment(item)}
              label={item}
            />
          ))}
        </div>
      </div>

      <WizardNavigation onBack={onBack} onNext={onNext} />
    </div>
  );
}
