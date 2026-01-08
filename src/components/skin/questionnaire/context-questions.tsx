"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import type {
  QuestionnaireData,
  DurationOption,
  HairProductUsage,
  LifestyleFactor,
  PhysicalActivity,
} from "@/lib/types/skin-analysis";
import {
  DURATION_LABELS,
  HAIR_PRODUCT_LABELS,
  LIFESTYLE_FACTOR_LABELS,
  PHYSICAL_ACTIVITY_LABELS,
} from "@/lib/types/skin-analysis";
import { cn } from "@/lib/utils";

interface ContextQuestionsProps {
  data: QuestionnaireData;
  onChange: (updates: Partial<QuestionnaireData>) => void;
}

const DURATION_OPTIONS: DurationOption[] = [
  "less_than_1_month",
  "1_to_6_months",
  "6_to_12_months",
  "1_to_2_years",
  "more_than_2_years",
];

const HAIR_PRODUCT_OPTIONS: HairProductUsage[] = [
  "none",
  "occasional",
  "daily",
];

const LIFESTYLE_OPTIONS: LifestyleFactor[] = [
  "high_stress",
  "poor_sleep",
  "high_sugar_diet",
  "dairy",
  "smoking",
];

const PHYSICAL_ACTIVITY_OPTIONS: PhysicalActivity[] = [
  "bjj_wrestling",
  "gym_weightlifting",
  "swimming",
  "running_cycling",
  "team_sports",
];

export function ContextQuestions({ data, onChange }: ContextQuestionsProps) {
  const handleDurationChange = (duration: DurationOption) => {
    onChange({ duration });
  };

  const handleHairProductChange = (usage: HairProductUsage) => {
    onChange({ hairProductUsage: usage });
  };

  const handleLifestyleToggle = (factor: LifestyleFactor) => {
    const current = data.lifestyleFactors;
    const updated = current.includes(factor)
      ? current.filter((f) => f !== factor)
      : [...current, factor];
    onChange({ lifestyleFactors: updated });
  };

  const handleActivityToggle = (activity: PhysicalActivity) => {
    const current = data.physicalActivities;
    const updated = current.includes(activity)
      ? current.filter((a) => a !== activity)
      : [...current, activity];
    onChange({ physicalActivities: updated });
  };

  return (
    <div className="space-y-6">
      {/* Duration Question */}
      <div>
        <Label className="text-sm font-medium text-black mb-3 block">
          How long have you had these skin concerns?
        </Label>
        <div className="flex flex-wrap gap-2">
          {DURATION_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => handleDurationChange(option)}
              className={cn(
                "px-3 py-2 text-sm rounded-lg border transition-colors",
                data.duration === option
                  ? "bg-black text-white border-black"
                  : "bg-white text-[#666] border-[#eaeaea] hover:border-[#ccc]",
              )}
            >
              {DURATION_LABELS[option]}
            </button>
          ))}
        </div>
      </div>

      {/* Age Question */}
      <div>
        <Label
          htmlFor="age"
          className="text-sm font-medium text-black mb-2 block"
        >
          Your age
        </Label>
        <Input
          id="age"
          type="number"
          min="13"
          max="99"
          placeholder="e.g., 25"
          value={data.age}
          onChange={(e) => onChange({ age: e.target.value })}
          className="max-w-[120px]"
        />
        <p className="text-xs text-[#999] mt-1">
          Age helps determine hormonal factors and product recommendations
        </p>
      </div>

      {/* Current Products Question */}
      <div>
        <Label
          htmlFor="products"
          className="text-sm font-medium text-black mb-2 block"
        >
          What skincare products are you currently using?
        </Label>
        <Textarea
          id="products"
          placeholder="e.g., CeraVe cleanser, The Ordinary niacinamide serum, SPF 30 sunscreen..."
          value={data.currentProducts}
          onChange={(e) => onChange({ currentProducts: e.target.value })}
          rows={3}
        />
        <p className="text-xs text-[#999] mt-1">
          This helps us avoid recommending products you already use
        </p>
      </div>

      {/* Hair Products Question */}
      <div>
        <Label className="text-sm font-medium text-black mb-3 block">
          Do you use hair products that may contact your face?
        </Label>
        <p className="text-xs text-[#666] mb-2">
          (oils, pomades, gels, hairsprays)
        </p>
        <div className="flex gap-2">
          {HAIR_PRODUCT_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => handleHairProductChange(option)}
              className={cn(
                "px-4 py-2 text-sm rounded-lg border transition-colors",
                data.hairProductUsage === option
                  ? "bg-black text-white border-black"
                  : "bg-white text-[#666] border-[#eaeaea] hover:border-[#ccc]",
              )}
            >
              {HAIR_PRODUCT_LABELS[option]}
            </button>
          ))}
        </div>
      </div>

      {/* Lifestyle Factors Question */}
      <div>
        <Label className="text-sm font-medium text-black mb-3 block">
          Do any of these apply to you? (select all that apply)
        </Label>
        <Card className="p-4">
          <div className="space-y-3">
            {LIFESTYLE_OPTIONS.map((factor) => (
              <Checkbox
                key={factor}
                label={LIFESTYLE_FACTOR_LABELS[factor]}
                checked={data.lifestyleFactors.includes(factor)}
                onChange={() => handleLifestyleToggle(factor)}
              />
            ))}
          </div>
        </Card>
        <p className="text-xs text-[#999] mt-2">
          These factors can contribute to skin issues and affect treatment
          recommendations
        </p>
      </div>

      {/* Physical Activities Question */}
      <div>
        <Label className="text-sm font-medium text-black mb-3 block">
          Do you regularly do any of these activities? (select all that apply)
        </Label>
        <Card className="p-4">
          <div className="space-y-3">
            {PHYSICAL_ACTIVITY_OPTIONS.map((activity) => {
              const { label, description } = PHYSICAL_ACTIVITY_LABELS[activity];
              return (
                <Checkbox
                  key={activity}
                  label={
                    <span>
                      {label}
                      <span className="text-[#999] ml-2 text-xs">
                        {description}
                      </span>
                    </span>
                  }
                  checked={data.physicalActivities.includes(activity)}
                  onChange={() => handleActivityToggle(activity)}
                />
              );
            })}
          </div>
        </Card>
        <p className="text-xs text-[#999] mt-2">
          Physical activities can contribute to acne through sweat, friction,
          and equipment contact
        </p>
      </div>
    </div>
  );
}
