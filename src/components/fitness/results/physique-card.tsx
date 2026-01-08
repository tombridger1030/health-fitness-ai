"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type {
  CurrentPhysique,
  DevelopmentLevel,
} from "@/lib/types/fitness-analysis";
import { cn } from "@/lib/utils";
import { Target, TrendingUp, AlertCircle } from "lucide-react";

interface PhysiqueCardProps {
  physique: CurrentPhysique;
}

// Development level to percentage mapping
const DEVELOPMENT_PERCENTAGES: Record<DevelopmentLevel, number> = {
  underdeveloped: 20,
  needs_work: 40,
  balanced: 60,
  well_developed: 80,
  strong: 100,
};

// Development level labels
const DEVELOPMENT_LABELS: Record<DevelopmentLevel, string> = {
  underdeveloped: "Underdeveloped",
  needs_work: "Needs Work",
  balanced: "Balanced",
  well_developed: "Well Developed",
  strong: "Strong",
};

// Colors for development levels (background and text)
const DEVELOPMENT_STYLES: Record<
  DevelopmentLevel,
  { bar: string; bg: string; text: string }
> = {
  underdeveloped: {
    bar: "bg-red-500",
    bg: "bg-red-50",
    text: "text-red-700",
  },
  needs_work: {
    bar: "bg-orange-500",
    bg: "bg-orange-50",
    text: "text-orange-700",
  },
  balanced: {
    bar: "bg-yellow-500",
    bg: "bg-yellow-50",
    text: "text-yellow-700",
  },
  well_developed: {
    bar: "bg-green-500",
    bg: "bg-green-50",
    text: "text-green-700",
  },
  strong: {
    bar: "bg-emerald-600",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
  },
};

// Body type descriptions
const BODY_TYPE_INFO: Record<
  string,
  { description: string; icon: string; training: string }
> = {
  ectomorph: {
    description: "Lean build with fast metabolism",
    icon: "🏃",
    training: "Focus on compound lifts, higher calories",
  },
  mesomorph: {
    description: "Athletic build, gains muscle easily",
    icon: "💪",
    training: "Responds well to varied training",
  },
  endomorph: {
    description: "Wider frame, stores fat easily",
    icon: "🏋️",
    training: "Include more cardio, watch portions",
  },
};

interface MuscleBarProps {
  name: string;
  development: DevelopmentLevel;
  priority?: number;
  notes?: string;
}

function MuscleBar({ name, development, priority, notes }: MuscleBarProps) {
  const percentage = DEVELOPMENT_PERCENTAGES[development];
  const label = DEVELOPMENT_LABELS[development];
  const styles = DEVELOPMENT_STYLES[development];

  return (
    <div
      className={cn(
        "p-3 rounded-lg border transition-all",
        priority && priority <= 3
          ? "border-[#0ea371]/30 bg-[#0ea371]/5"
          : "border-[#eaeaea] bg-white",
      )}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-black capitalize">
            {name}
          </span>
          {priority && priority <= 3 && (
            <span className="text-[10px] px-1.5 py-0.5 bg-[#0ea371] text-white rounded-full font-medium flex items-center gap-1">
              <Target className="h-2.5 w-2.5" />#{priority}
            </span>
          )}
        </div>
        <span
          className={cn(
            "text-xs px-2 py-0.5 rounded-full font-medium",
            styles.bg,
            styles.text,
          )}
        >
          {label}
        </span>
      </div>
      <div className="h-2 bg-[#eaeaea] rounded-full overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            styles.bar,
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {notes && (
        <p className="text-xs text-[#666] mt-2 leading-relaxed">{notes}</p>
      )}
    </div>
  );
}

export function PhysiqueCard({ physique }: PhysiqueCardProps) {
  const bodyTypeInfo = BODY_TYPE_INFO[physique.bodyType] || {
    description: "Mixed characteristics",
    icon: "🏃",
    training: "Personalized approach recommended",
  };

  // Sort muscles by priority (prioritized ones first)
  const muscleEntries = Object.entries(physique.muscleAssessment) as [
    string,
    { development: DevelopmentLevel; priority?: number; notes?: string },
  ][];

  const sortedMuscles = muscleEntries.sort((a, b) => {
    const aPriority = a[1].priority ?? 999;
    const bPriority = b[1].priority ?? 999;
    return aPriority - bPriority;
  });

  // Count priority muscles
  const priorityCount = sortedMuscles.filter(
    ([, a]) => a.priority && a.priority <= 3,
  ).length;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0ea371] to-[#0d8a63] flex items-center justify-center">
            <span className="text-lg">{bodyTypeInfo.icon}</span>
          </div>
          <div>
            <p className="text-xs font-medium text-[#999] uppercase tracking-wider">
              Current Physique
            </p>
            <p className="text-sm font-semibold text-black capitalize">
              {physique.bodyType} Build
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Body Type & Body Fat */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 rounded-xl bg-gradient-to-br from-[#fafafa] to-white border border-[#eaeaea]">
            <p className="text-xs text-[#999] mb-1">Body Type</p>
            <p className="text-sm text-[#666] mb-2">
              {bodyTypeInfo.description}
            </p>
            <p className="text-xs text-[#0ea371] font-medium">
              💡 {bodyTypeInfo.training}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-br from-[#fafafa] to-white border border-[#eaeaea]">
            <p className="text-xs text-[#999] mb-1">Estimated Body Fat</p>
            <div className="text-3xl font-bold text-black">
              {physique.estimatedBodyFat}
            </div>
          </div>
        </div>

        {/* Priority Muscles Summary */}
        {priorityCount > 0 && (
          <div className="p-3 rounded-lg bg-[#0ea371]/5 border border-[#0ea371]/20">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-[#0ea371]" />
              <span className="text-sm font-medium text-[#0ea371]">
                {priorityCount} priority muscle
                {priorityCount > 1 ? "s" : ""} identified for focus
              </span>
            </div>
          </div>
        )}

        {/* Muscle Development */}
        <div>
          <h4 className="text-sm font-semibold text-black mb-3 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#0ea371]" />
            Muscle Assessment
          </h4>
          <div className="space-y-2">
            {sortedMuscles.map(([muscle, assessment]) => (
              <MuscleBar
                key={muscle}
                name={muscle}
                development={assessment.development}
                priority={assessment.priority}
                notes={assessment.notes}
              />
            ))}
          </div>
        </div>

        {/* Posture Issues */}
        {physique.posture && physique.posture.length > 0 && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <h4 className="text-sm font-medium text-amber-800">
                Posture Observations
              </h4>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {physique.posture.map((issue, idx) => (
                <span
                  key={idx}
                  className="text-xs px-2 py-1 bg-white border border-amber-200 text-amber-700 rounded"
                >
                  {issue}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Strengths & Areas to Improve */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {physique.strengths && physique.strengths.length > 0 && (
            <div className="p-3 rounded-lg bg-green-50 border border-green-200">
              <h4 className="text-sm font-medium text-green-800 mb-2 flex items-center gap-1">
                <span className="text-green-600">✓</span> Strengths
              </h4>
              <ul className="space-y-1.5">
                {physique.strengths.map((strength, idx) => (
                  <li
                    key={idx}
                    className="text-xs text-green-700 flex items-start gap-1.5"
                  >
                    <span className="text-green-500 mt-0.5">+</span>
                    {strength}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {physique.areasToImprove && physique.areasToImprove.length > 0 && (
            <div className="p-3 rounded-lg bg-orange-50 border border-orange-200">
              <h4 className="text-sm font-medium text-orange-800 mb-2 flex items-center gap-1">
                <span className="text-orange-600">→</span> Focus Areas
              </h4>
              <ul className="space-y-1.5">
                {physique.areasToImprove.map((area, idx) => (
                  <li
                    key={idx}
                    className="text-xs text-orange-700 flex items-start gap-1.5"
                  >
                    <span className="text-orange-500 mt-0.5">•</span>
                    {area}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
