"use client";

import * as React from "react";
import { FileUpload, type ProcessedImage } from "@/components/ui/file-upload";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { WizardNavigation } from "@/components/wizard";

interface Goal {
  goalImage: ProcessedImage | null;
  goalDescription: string;
  targetWeight?: string;
  trainingFocus: "physique" | "sport";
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
  const isValid = goal.goalDescription.trim().length > 0 || goal.goalImage;

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          Your Goal Physique
        </h1>
        <p className="text-[#666]">
          Upload a reference image OR describe your goal below
        </p>
      </div>

      {/* Goal Image Upload */}
      <div className="mb-6">
        {goal.goalImage ? (
          <div className="relative inline-block">
            <img
              src={goal.goalImage.preview}
              alt="Goal physique"
              className="max-w-xs rounded-lg border border-[#eaeaea]"
            />
            <button
              onClick={() => onGoalChange({ goalImage: null })}
              className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white hover:bg-black/70"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        ) : (
          <FileUpload
            onUpload={(images) =>
              images.length > 0 && onGoalChange({ goalImage: images[0] })
            }
            maxFiles={1}
            maxSizeMB={10}
            label="Upload goal physique image"
            sublabel="(optional)"
          />
        )}
      </div>

      {/* Divider */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1 h-px bg-[#eaeaea]" />
        <span className="text-sm text-[#666]">Or describe your goal</span>
        <div className="flex-1 h-px bg-[#eaeaea]" />
      </div>

      {/* Goal Description */}
      <div className="mb-6">
        <Label htmlFor="goalDescription">Describe your goal physique</Label>
        <Textarea
          id="goalDescription"
          placeholder="e.g., Lean and athletic like Daniel Craig / Oliver Queen - defined abs, visible muscle definition, ~10-12% body fat"
          value={goal.goalDescription}
          onChange={(e) => onGoalChange({ goalDescription: e.target.value })}
          className="mt-1.5"
          rows={4}
        />
      </div>

      {/* Target Weight */}
      <div className="mb-6">
        <Label htmlFor="targetWeight">Target weight (optional)</Label>
        <Input
          id="targetWeight"
          type="number"
          placeholder="180"
          suffix="lbs"
          value={goal.targetWeight || ""}
          onChange={(e) => onGoalChange({ targetWeight: e.target.value })}
          className="mt-1.5 max-w-xs"
        />
      </div>

      {/* Training Focus Toggle */}
      <div className="mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="flex-1 h-px bg-[#eaeaea]" />
          <span className="text-sm text-[#666]">Training Priority</span>
          <div className="flex-1 h-px bg-[#eaeaea]" />
        </div>
        <p className="text-sm text-[#666] mb-4">What matters more to you?</p>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onGoalChange({ trainingFocus: "physique" })}
            className={`p-4 rounded-lg border-2 text-left transition-all ${
              goal.trainingFocus === "physique"
                ? "border-black bg-[#fafafa]"
                : "border-[#eaeaea] hover:border-[#999]"
            }`}
          >
            <div className="font-medium text-black mb-1">Physique</div>
            <div className="text-xs text-[#666]">
              Body transformation & aesthetics
            </div>
          </button>
          <button
            type="button"
            onClick={() => onGoalChange({ trainingFocus: "sport" })}
            className={`p-4 rounded-lg border-2 text-left transition-all ${
              goal.trainingFocus === "sport"
                ? "border-black bg-[#fafafa]"
                : "border-[#eaeaea] hover:border-[#999]"
            }`}
          >
            <div className="font-medium text-black mb-1">Sport</div>
            <div className="text-xs text-[#666]">Performance & competition</div>
          </button>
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
