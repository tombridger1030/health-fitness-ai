"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WizardNavigation } from "@/components/wizard";
import {
  type SessionDuration,
  type TimePreference,
  SESSION_DURATION_LABELS,
  TIME_PREFERENCE_LABELS,
} from "@/lib/types/practice-program";

interface Schedule {
  daysPerWeek: number;
  sessionDuration: SessionDuration;
  preferredTimes: TimePreference[];
  startDate: string;
}

interface StepScheduleProps {
  schedule: Schedule;
  onScheduleChange: (schedule: Partial<Schedule>) => void;
  onBack: () => void;
  onNext: () => void;
}

const durations: SessionDuration[] = ["15min", "25min", "45min", "60min"];
const timePreferences: TimePreference[] = [
  "morning",
  "afternoon",
  "evening",
  "flexible",
];

export function StepSchedule({
  schedule,
  onScheduleChange,
  onBack,
  onNext,
}: StepScheduleProps) {
  const isValid = schedule.daysPerWeek >= 3;

  const toggleTimePreference = (time: TimePreference) => {
    const current = schedule.preferredTimes;
    if (current.includes(time)) {
      onScheduleChange({
        preferredTimes: current.filter((t) => t !== time),
      });
    } else {
      onScheduleChange({
        preferredTimes: [...current, time],
      });
    }
  };

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          Set Your Practice Schedule
        </h1>
        <p className="text-[#666]">
          How much time can you dedicate to deliberate practice?
        </p>
      </div>

      <div className="mb-6">
        <Label htmlFor="daysPerWeek">Practice days per week</Label>
        <div className="flex gap-2 mt-2">
          {[3, 4, 5, 6, 7].map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => onScheduleChange({ daysPerWeek: days })}
              className={`w-12 h-12 rounded-md border text-sm font-medium transition-colors ${
                schedule.daysPerWeek === days
                  ? "bg-black text-white border-black"
                  : "bg-white text-black border-[#eaeaea] hover:border-[#999]"
              }`}
            >
              {days}
            </button>
          ))}
        </div>
        <p className="text-xs text-[#999] mt-1.5">
          Minimum 3 days recommended for effective practice
        </p>
      </div>

      <div className="mb-6">
        <p className="text-xs font-medium text-[#999] uppercase tracking-wider mb-3">
          Session Duration
        </p>
        <div className="flex flex-wrap gap-2">
          {durations.map((duration) => (
            <button
              key={duration}
              type="button"
              onClick={() => onScheduleChange({ sessionDuration: duration })}
              className={`px-4 py-2 text-sm rounded-md border transition-colors ${
                schedule.sessionDuration === duration
                  ? "bg-black text-white border-black"
                  : "bg-white text-black border-[#eaeaea] hover:border-[#999]"
              }`}
            >
              {SESSION_DURATION_LABELS[duration]}
            </button>
          ))}
        </div>
        <p className="text-xs text-[#999] mt-1.5">
          25 minutes is optimal for focused attention
        </p>
      </div>

      <div className="mb-6">
        <p className="text-xs font-medium text-[#999] uppercase tracking-wider mb-3">
          Preferred Practice Times (optional)
        </p>
        <div className="flex flex-wrap gap-2">
          {timePreferences.map((time) => (
            <button
              key={time}
              type="button"
              onClick={() => toggleTimePreference(time)}
              className={`px-4 py-2 text-sm rounded-md border transition-colors ${
                schedule.preferredTimes.includes(time)
                  ? "bg-black text-white border-black"
                  : "bg-white text-black border-[#eaeaea] hover:border-[#999]"
              }`}
            >
              {TIME_PREFERENCE_LABELS[time]}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <Label htmlFor="startDate">Start date (optional)</Label>
        <Input
          id="startDate"
          type="date"
          value={schedule.startDate}
          onChange={(e) => onScheduleChange({ startDate: e.target.value })}
          className="mt-1.5 max-w-xs"
        />
      </div>

      <WizardNavigation
        onBack={onBack}
        onNext={onNext}
        nextDisabled={!isValid}
      />
    </div>
  );
}
