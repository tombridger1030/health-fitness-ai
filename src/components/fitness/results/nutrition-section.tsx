"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { NutritionPlan, Macros } from "@/lib/types/fitness-analysis";
import { Flame, Droplet, Pill, UtensilsCrossed } from "lucide-react";

interface NutritionSectionProps {
  nutrition: NutritionPlan;
}

function calculateMacroPercentages(macros: Macros): {
  protein: number;
  carbs: number;
  fat: number;
} {
  // Each gram: protein = 4 cal, carbs = 4 cal, fat = 9 cal
  const proteinCals = macros.protein * 4;
  const carbsCals = macros.carbs * 4;
  const fatCals = macros.fat * 9;
  const totalCals = proteinCals + carbsCals + fatCals;

  return {
    protein: Math.round((proteinCals / totalCals) * 100),
    carbs: Math.round((carbsCals / totalCals) * 100),
    fat: Math.round((fatCals / totalCals) * 100),
  };
}

interface MacroBarProps {
  macros: Macros;
  percentages: { protein: number; carbs: number; fat: number };
}

function MacroBar({ macros, percentages }: MacroBarProps) {
  return (
    <div className="space-y-4">
      {/* Stacked bar visualization */}
      <div className="h-4 rounded-full overflow-hidden flex bg-[#eaeaea]">
        <div
          className="bg-[#0ea371] transition-all duration-500"
          style={{ width: `${percentages.protein}%` }}
        />
        <div
          className="bg-[#f59e0b] transition-all duration-500"
          style={{ width: `${percentages.carbs}%` }}
        />
        <div
          className="bg-[#3b82f6] transition-all duration-500"
          style={{ width: `${percentages.fat}%` }}
        />
      </div>

      {/* Macro breakdown cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 rounded-lg bg-[#0ea371]/10 border border-[#0ea371]/20">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-[#0ea371]" />
            <span className="text-xs text-[#666]">Protein</span>
          </div>
          <div className="text-xl font-bold text-black">{macros.protein}g</div>
          <span className="text-xs text-[#0ea371] font-medium">
            {percentages.protein}% of calories
          </span>
        </div>

        <div className="p-3 rounded-lg bg-[#f59e0b]/10 border border-[#f59e0b]/20">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-[#f59e0b]" />
            <span className="text-xs text-[#666]">Carbs</span>
          </div>
          <div className="text-xl font-bold text-black">{macros.carbs}g</div>
          <span className="text-xs text-[#f59e0b] font-medium">
            {percentages.carbs}% of calories
          </span>
        </div>

        <div className="p-3 rounded-lg bg-[#3b82f6]/10 border border-[#3b82f6]/20">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-[#3b82f6]" />
            <span className="text-xs text-[#666]">Fat</span>
          </div>
          <div className="text-xl font-bold text-black">{macros.fat}g</div>
          <span className="text-xs text-[#3b82f6] font-medium">
            {percentages.fat}% of calories
          </span>
        </div>
      </div>
    </div>
  );
}

export function NutritionSection({ nutrition }: NutritionSectionProps) {
  const macroPercentages = calculateMacroPercentages(nutrition.macros);

  return (
    <Card>
      <CardHeader className="pb-2">
        <p className="text-xs font-medium text-[#999] uppercase tracking-wider">
          Nutrition Plan
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Calorie Targets */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-[#fafafa] border border-[#eaeaea] text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Flame className="h-4 w-4 text-orange-500" />
              <span className="text-xs text-[#666]">Daily Target</span>
            </div>
            <div className="text-2xl font-bold text-black">
              {nutrition.dailyCalories.toLocaleString()}
            </div>
            <span className="text-xs text-[#666]">calories</span>
          </div>

          {nutrition.trainingDayCalories && (
            <div className="p-4 rounded-lg bg-[#fafafa] border border-[#eaeaea] text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <span className="text-xs text-[#666]">Training Days</span>
              </div>
              <div className="text-xl font-bold text-[#0ea371]">
                {nutrition.trainingDayCalories.toLocaleString()}
              </div>
              <span className="text-xs text-[#666]">calories</span>
            </div>
          )}

          {nutrition.restDayCalories && (
            <div className="p-4 rounded-lg bg-[#fafafa] border border-[#eaeaea] text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <span className="text-xs text-[#666]">Rest Days</span>
              </div>
              <div className="text-xl font-bold text-blue-500">
                {nutrition.restDayCalories.toLocaleString()}
              </div>
              <span className="text-xs text-[#666]">calories</span>
            </div>
          )}
        </div>

        {/* Macros */}
        <div>
          <h4 className="text-sm font-medium text-black mb-4">
            Daily Macronutrients
          </h4>
          <MacroBar macros={nutrition.macros} percentages={macroPercentages} />
        </div>

        {/* Meal Timing */}
        {nutrition.mealTiming && nutrition.mealTiming.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-black mb-3 flex items-center gap-2">
              <UtensilsCrossed className="h-4 w-4 text-[#0ea371]" />
              Meal Timing
            </h4>
            <div className="space-y-2">
              {nutrition.mealTiming.map((meal, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-[#fafafa] border border-[#eaeaea]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-black">
                      {meal.timing}
                    </span>
                    {meal.macroFocus && (
                      <span className="text-xs text-[#0ea371] font-medium">
                        {meal.macroFocus}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#666] mt-1">{meal.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Supplements */}
        {nutrition.supplements && nutrition.supplements.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-black mb-3 flex items-center gap-2">
              <Pill className="h-4 w-4 text-blue-500" />
              Supplements
            </h4>
            <div className="grid gap-2 sm:grid-cols-2">
              {nutrition.supplements.map((supp, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-[#fafafa] border border-[#eaeaea]"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-black">
                      {supp.name}
                    </span>
                    <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded">
                      {supp.dosage}
                    </span>
                  </div>
                  <p className="text-xs text-[#666]">
                    <span className="font-medium">When:</span> {supp.timing}
                  </p>
                  <p className="text-xs text-[#666] mt-1">{supp.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Hydration */}
        {nutrition.hydrationTarget && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 border border-blue-200">
            <Droplet className="h-4 w-4 text-blue-500" />
            <span className="text-sm text-blue-700">
              <span className="font-medium">Hydration Target:</span>{" "}
              {nutrition.hydrationTarget}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
