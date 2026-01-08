"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { GoalAnalysis } from "@/lib/types/fitness-analysis";
import { Target, Clock, TrendingUp, Zap, CheckCircle2 } from "lucide-react";

interface GoalCardProps {
  goal: GoalAnalysis;
}

export function GoalCard({ goal }: GoalCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
            <Target className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#999] uppercase tracking-wider">
              Goal Analysis
            </p>
            <p className="text-sm font-semibold text-black">
              Your Transformation Targets
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Target & Timeline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 rounded-xl bg-gradient-to-br from-[#0ea371]/10 to-[#0ea371]/5 border border-[#0ea371]/20">
            <div className="flex items-center gap-2 mb-2">
              <Target className="h-4 w-4 text-[#0ea371]" />
              <span className="text-xs text-[#666] font-medium">
                Target Body Fat
              </span>
            </div>
            <div className="text-3xl font-bold text-[#0ea371]">
              {goal.targetBodyFat}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-blue-500/5 border border-blue-500/20">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4 text-blue-500" />
              <span className="text-xs text-[#666] font-medium">
                Estimated Timeline
              </span>
            </div>
            <div className="text-2xl font-bold text-blue-600">
              {goal.estimatedTimeline}
            </div>
          </div>
        </div>

        {/* Primary Goals */}
        {goal.primaryGoals && goal.primaryGoals.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-black mb-3 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#0ea371]" />
              Primary Goals
            </h4>
            <div className="space-y-2">
              {goal.primaryGoals.map((goalItem, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-r from-[#fafafa] to-white border border-[#eaeaea] hover:border-[#0ea371]/30 transition-colors"
                >
                  <span className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-br from-[#0ea371] to-[#0d8a63] text-white text-xs font-bold shadow-sm">
                    {idx + 1}
                  </span>
                  <span className="text-sm text-black font-medium capitalize">
                    {goalItem}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Key Changes Needed */}
        {goal.keyChangesNeeded && goal.keyChangesNeeded.length > 0 && (
          <div className="p-4 rounded-lg bg-[#fafafa] border border-[#eaeaea]">
            <h4 className="text-sm font-semibold text-black mb-3 flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber-500" />
              Key Changes Required
            </h4>
            <ul className="space-y-2">
              {goal.keyChangesNeeded.map((change, idx) => (
                <li
                  key={idx}
                  className="text-sm text-[#666] flex items-start gap-2"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#0ea371] mt-0.5 flex-shrink-0" />
                  <span>{change}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
