"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { UserStage, SkinJourneyStage } from "@/lib/types/skin-analysis";
import { CheckCircle2, Circle, Sparkles, Star } from "lucide-react";

interface StageProgressProps {
  userStage: UserStage;
}

interface JourneyStageConfig {
  id: SkinJourneyStage | "perfect";
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const stages: JourneyStageConfig[] = [
  {
    id: "clear",
    label: "Clear",
    description: "Address skin conditions",
    icon: CheckCircle2,
  },
  {
    id: "glass",
    label: "Glass",
    description: "Optimize luminosity, texture, hydration",
    icon: Sparkles,
  },
  {
    id: "perfect",
    label: "Perfect",
    description: "Maintain and refine",
    icon: Star,
  },
];

function getStageIndex(stage: SkinJourneyStage): number {
  if (stage === "clear") return 0;
  if (stage === "glass") return 1;
  return 0;
}

export function StageProgress({ userStage }: StageProgressProps) {
  const currentIndex = getStageIndex(userStage.current);

  return (
    <Card>
      <CardHeader className="pb-3">
        <p className="text-xs font-medium text-[#999] uppercase tracking-wider">
          Your Glass Skin Journey
        </p>
      </CardHeader>
      <CardContent>
        {/* Stage indicators */}
        <div className="flex items-center justify-between mb-4">
          {stages.map((stage, index) => {
            const isComplete = index < currentIndex;
            const isCurrent = index === currentIndex;
            const isPending = index > currentIndex;

            const Icon = stage.icon;

            return (
              <React.Fragment key={stage.id}>
                {/* Connector line (before each stage except first) */}
                {index > 0 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 ${
                      index <= currentIndex ? "bg-purple-400" : "bg-[#e5e5e5]"
                    }`}
                  />
                )}

                {/* Stage circle */}
                <div className="flex flex-col items-center">
                  <div
                    className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                      isComplete
                        ? "bg-purple-500 text-white"
                        : isCurrent
                          ? "bg-gradient-to-br from-purple-400 to-pink-400 text-white ring-4 ring-purple-100"
                          : "bg-[#f5f5f5] text-[#999]"
                    }`}
                  >
                    {isComplete ? (
                      <CheckCircle2 className="h-6 w-6" />
                    ) : (
                      <Icon className="h-6 w-6" />
                    )}
                    {isCurrent && (
                      <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white" />
                    )}
                  </div>
                  <p
                    className={`text-sm font-medium mt-2 ${
                      isCurrent
                        ? "text-purple-600"
                        : isComplete
                          ? "text-black"
                          : "text-[#999]"
                    }`}
                  >
                    {stage.label}
                  </p>
                  <p className="text-xs text-[#999] text-center max-w-[100px] hidden sm:block">
                    {stage.description}
                  </p>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {/* Current stage message */}
        <div
          className={`p-3 rounded-lg ${
            userStage.current === "clear"
              ? "bg-amber-50 border border-amber-200"
              : "bg-purple-50 border border-purple-200"
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`p-1.5 rounded-md ${
                userStage.current === "clear"
                  ? "bg-amber-100 text-amber-600"
                  : "bg-purple-100 text-purple-600"
              }`}
            >
              {userStage.current === "clear" ? (
                <Circle className="h-4 w-4" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
            </div>
            <div>
              <p
                className={`text-sm font-medium ${
                  userStage.current === "clear"
                    ? "text-amber-800"
                    : "text-purple-800"
                }`}
              >
                {userStage.current === "clear"
                  ? "Stage 1: Clear Your Skin"
                  : "Stage 2: Achieve Glass Skin"}
              </p>
              <p
                className={`text-xs ${
                  userStage.current === "clear"
                    ? "text-amber-700"
                    : "text-purple-700"
                }`}
              >
                {userStage.clearingRequired
                  ? "Address skin conditions before optimizing for glass skin"
                  : "Ready to optimize luminosity, texture, and hydration"}
              </p>
              {userStage.estimatedTimeToGlass &&
                userStage.current === "clear" && (
                  <p className="text-xs text-amber-600 mt-1 font-medium">
                    Estimated time to glass skin:{" "}
                    {userStage.estimatedTimeToGlass}
                  </p>
                )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
