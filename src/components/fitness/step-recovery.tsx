"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, type SelectOption } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { WizardNavigation } from "@/components/wizard";

interface Recovery {
  injuries: string;
  age: string;
  sleepHours: string;
  stressLevel: "low" | "moderate" | "high";
  recoveryTools: string[];
}

interface StepRecoveryProps {
  recovery: Recovery;
  onRecoveryChange: (recovery: Partial<Recovery>) => void;
  onBack: () => void;
  onNext: () => void;
}

const SLEEP_OPTIONS: SelectOption[] = [
  { value: "5", label: "5 hours/night" },
  { value: "6", label: "6 hours/night" },
  { value: "7", label: "7 hours/night" },
  { value: "8", label: "8 hours/night" },
  { value: "9", label: "9+ hours/night" },
];

const STRESS_LEVELS = [
  { value: "low", label: "Low" },
  { value: "moderate", label: "Moderate" },
  { value: "high", label: "High" },
];

const RECOVERY_TOOLS = ["Sauna", "Foam Roller", "Massage Gun", "Cold Plunge"];

export function StepRecovery({
  recovery,
  onRecoveryChange,
  onBack,
  onNext,
}: StepRecoveryProps) {
  const isValid = recovery.age.trim().length > 0;

  const toggleRecoveryTool = (tool: string) => {
    const newTools = recovery.recoveryTools.includes(tool)
      ? recovery.recoveryTools.filter((t) => t !== tool)
      : [...recovery.recoveryTools, tool];
    onRecoveryChange({ recoveryTools: newTools });
  };

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          Injuries & Recovery Factors
        </h1>
      </div>

      {/* Injuries */}
      <div className="bg-white rounded-lg p-6 border border-[#eaeaea] mb-6">
        <Label htmlFor="injuries">Any current or past injuries?</Label>
        <Textarea
          id="injuries"
          placeholder="e.g., Previous low back tension - resolved but need to be careful with heavy deadlifts"
          value={recovery.injuries}
          onChange={(e) => onRecoveryChange({ injuries: e.target.value })}
          className="mt-1.5"
          rows={3}
        />
      </div>

      {/* Recovery Factors */}
      <div className="bg-white rounded-lg p-6 border border-[#eaeaea] mb-6">
        <p className="text-sm font-medium text-black mb-4">Recovery factors</p>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <Label htmlFor="age">Age</Label>
            <Input
              id="age"
              type="number"
              placeholder="25"
              value={recovery.age}
              onChange={(e) => onRecoveryChange({ age: e.target.value })}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="sleep">Sleep</Label>
            <Select
              options={SLEEP_OPTIONS}
              value={recovery.sleepHours}
              onChange={(value) => onRecoveryChange({ sleepHours: value })}
              className="mt-1.5"
            />
          </div>
        </div>

        {/* Stress Level */}
        <div>
          <Label className="mb-3 block">Stress level</Label>
          <div className="flex gap-4">
            {STRESS_LEVELS.map((level) => (
              <label key={level.value} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="stressLevel"
                  value={level.value}
                  checked={recovery.stressLevel === level.value}
                  onChange={() =>
                    onRecoveryChange({
                      stressLevel: level.value as Recovery["stressLevel"],
                    })
                  }
                  className="h-4 w-4 text-black focus:ring-[#0070f3]"
                />
                <span className="text-sm text-[#666]">{level.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Recovery Tools */}
      <div className="bg-[#fafafa] rounded-lg p-6 border border-[#eaeaea]">
        <Label className="mb-4 block">Recovery tools available</Label>
        <div className="flex flex-wrap gap-4">
          {RECOVERY_TOOLS.map((tool) => (
            <Checkbox
              key={tool}
              checked={recovery.recoveryTools.includes(tool)}
              onChange={() => toggleRecoveryTool(tool)}
              label={tool}
            />
          ))}
        </div>
      </div>

      <WizardNavigation
        onBack={onBack}
        onNext={onNext}
        nextLabel="Start Analysis"
        nextDisabled={!isValid}
      />
    </div>
  );
}
