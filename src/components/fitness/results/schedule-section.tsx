"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { ScheduleDay, RecoveryPlan } from "@/lib/types/fitness-analysis";
import { Calendar, Moon, Heart, Shield, Dumbbell, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface ScheduleSectionProps {
  schedule: ScheduleDay[];
  recovery: RecoveryPlan;
}

// Day abbreviation mapping
const DAY_ABBREV: Record<string, string> = {
  Monday: "Mon",
  Tuesday: "Tue",
  Wednesday: "Wed",
  Thursday: "Thu",
  Friday: "Fri",
  Saturday: "Sat",
  Sunday: "Sun",
};

interface DayCardProps {
  day: ScheduleDay;
}

function DayCard({ day }: DayCardProps) {
  const abbrev = DAY_ABBREV[day.day] || day.day.slice(0, 3);

  return (
    <div
      className={cn(
        "p-3 rounded-lg border text-center flex flex-col items-center justify-center min-h-[100px]",
        day.isRestDay
          ? "bg-blue-50 border-blue-200"
          : "bg-[#fafafa] border-[#eaeaea]",
      )}
    >
      <span className="text-xs font-medium text-[#666] mb-1">{abbrev}</span>
      {day.isRestDay ? (
        <>
          <Moon className="h-5 w-5 text-blue-500 mb-1" />
          <span className="text-xs text-blue-600 font-medium">Rest</span>
        </>
      ) : (
        <>
          <Dumbbell className="h-5 w-5 text-[#0ea371] mb-1" />
          <span className="text-xs text-black font-medium leading-tight">
            {day.activity}
          </span>
          {day.duration && (
            <span className="text-[10px] text-[#666] mt-0.5">
              {day.duration}
            </span>
          )}
        </>
      )}
    </div>
  );
}

export function ScheduleSection({ schedule, recovery }: ScheduleSectionProps) {
  // Sort schedule by day of week
  const dayOrder = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  const sortedSchedule = [...schedule].sort(
    (a, b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day),
  );

  return (
    <div className="space-y-4">
      {/* Weekly Schedule */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#0ea371]" />
            <p className="text-xs font-medium text-[#999] uppercase tracking-wider">
              Weekly Schedule
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
            {sortedSchedule.map((day, idx) => (
              <DayCard key={idx} day={day} />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recovery Plan */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-red-500" />
            <p className="text-xs font-medium text-[#999] uppercase tracking-wider">
              Recovery Plan
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Sleep Target */}
          <div className="flex items-center gap-3 p-3 rounded-lg bg-[#fafafa] border border-[#eaeaea]">
            <Moon className="h-5 w-5 text-indigo-500" />
            <div>
              <span className="text-sm font-medium text-black">
                Sleep Target
              </span>
              <p className="text-xs text-[#666]">{recovery.sleepTarget}</p>
            </div>
          </div>

          {/* Rest Days */}
          {recovery.restDays && recovery.restDays.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-black mb-2">Rest Days</h4>
              <div className="flex flex-wrap gap-2">
                {recovery.restDays.map((day, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded"
                  >
                    {day}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Recovery Protocols */}
          {recovery.protocols && recovery.protocols.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-black mb-2">
                Recovery Protocols
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {recovery.protocols.map((protocol, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2 py-1 bg-[#fafafa] border border-[#eaeaea] text-[#666] rounded"
                  >
                    {protocol}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Warm-up Routine */}
          {recovery.warmupRoutine && recovery.warmupRoutine.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-black mb-2">
                Warm-up Routine
              </h4>
              <ol className="space-y-1">
                {recovery.warmupRoutine.map((step, idx) => (
                  <li
                    key={idx}
                    className="text-xs text-[#666] flex items-start gap-2"
                  >
                    <span className="text-[#0ea371] font-medium">
                      {idx + 1}.
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Cool-down Routine */}
          {recovery.cooldownRoutine && recovery.cooldownRoutine.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-black mb-2">
                Cool-down Routine
              </h4>
              <ol className="space-y-1">
                {recovery.cooldownRoutine.map((step, idx) => (
                  <li
                    key={idx}
                    className="text-xs text-[#666] flex items-start gap-2"
                  >
                    <span className="text-blue-500 font-medium">
                      {idx + 1}.
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Injury Prevention */}
          {recovery.injuryPrevention &&
            recovery.injuryPrevention.length > 0 && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="h-4 w-4 text-amber-600" />
                  <span className="text-sm font-medium text-amber-800">
                    Injury Prevention
                  </span>
                </div>
                <ul className="space-y-1">
                  {recovery.injuryPrevention.map((tip, idx) => (
                    <li
                      key={idx}
                      className="text-xs text-amber-700 flex items-start gap-1.5"
                    >
                      <span>•</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}
        </CardContent>
      </Card>

      {/* Sport-Specific Warmups */}
      {recovery.sportWarmups && recovery.sportWarmups.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-orange-500" />
              <p className="text-xs font-medium text-[#999] uppercase tracking-wider">
                Sport-Specific Warmups
              </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {recovery.sportWarmups.map((warmup, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-semibold text-orange-800">
                    {warmup.sport} Warmup
                  </h4>
                  <span className="text-xs px-2 py-0.5 bg-orange-100 text-orange-700 rounded">
                    {warmup.duration}
                  </span>
                </div>
                <ol className="space-y-1.5 mb-2">
                  {warmup.exercises.map((exercise, exIdx) => (
                    <li
                      key={exIdx}
                      className="text-xs text-orange-700 flex items-start gap-2"
                    >
                      <span className="text-orange-500 font-medium min-w-[16px]">
                        {exIdx + 1}.
                      </span>
                      {exercise}
                    </li>
                  ))}
                </ol>
                {warmup.notes && (
                  <p className="text-xs text-orange-600 italic border-t border-orange-200 pt-2">
                    {warmup.notes}
                  </p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
