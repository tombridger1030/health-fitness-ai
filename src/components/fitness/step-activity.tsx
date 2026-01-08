"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { WizardNavigation } from "@/components/wizard";
import { Plus, X, ChevronDown, ChevronUp } from "lucide-react";
import type { Sport } from "@/lib/types/fitness-analysis";

interface Activity {
  sports: Sport[];
  gymSessionsPerWeek: number;
  targetDeadline?: string;
}

const DAYS_OF_WEEK = [
  { short: "Mon", full: "Monday" },
  { short: "Tue", full: "Tuesday" },
  { short: "Wed", full: "Wednesday" },
  { short: "Thu", full: "Thursday" },
  { short: "Fri", full: "Friday" },
  { short: "Sat", full: "Saturday" },
  { short: "Sun", full: "Sunday" },
];

interface StepActivityProps {
  activity: Activity;
  onActivityChange: (activity: Partial<Activity>) => void;
  onBack: () => void;
  onNext: () => void;
}

const GYM_OPTIONS = [1, 2, 3, 4, 5, 6];

export function StepActivity({
  activity,
  onActivityChange,
  onBack,
  onNext,
}: StepActivityProps) {
  const [newSport, setNewSport] = React.useState("");
  const [newFrequency, setNewFrequency] = React.useState("");
  const [expandedSport, setExpandedSport] = React.useState<number | null>(null);

  const addSport = () => {
    if (newSport.trim() && newFrequency.trim()) {
      onActivityChange({
        sports: [
          ...activity.sports,
          { name: newSport.trim(), frequency: newFrequency.trim() },
        ],
      });
      setNewSport("");
      setNewFrequency("");
    }
  };

  const removeSport = (index: number) => {
    const newSports = [...activity.sports];
    newSports.splice(index, 1);
    onActivityChange({ sports: newSports });
    if (expandedSport === index) setExpandedSport(null);
  };

  const toggleDay = (sportIndex: number, dayFull: string) => {
    const newSports = [...activity.sports];
    const sport = newSports[sportIndex];
    const currentDays = sport.preferredDays || [];

    if (currentDays.includes(dayFull)) {
      sport.preferredDays = currentDays.filter((d) => d !== dayFull);
    } else {
      sport.preferredDays = [...currentDays, dayFull];
    }

    // Clear if empty
    if (sport.preferredDays.length === 0) {
      delete sport.preferredDays;
    }

    onActivityChange({ sports: newSports });
  };

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          Sports & Physical Activities
        </h1>
      </div>

      {/* Sports Section */}
      <div className="bg-white rounded-lg p-6 border border-[#eaeaea] mb-6">
        <Label className="mb-4 block">
          What sports or activities do you regularly do?
        </Label>

        {/* Add Sport Form */}
        <div className="flex gap-2 mb-4">
          <Input
            placeholder="Sport/Activity (e.g., BJJ, Running)"
            value={newSport}
            onChange={(e) => setNewSport(e.target.value)}
            className="flex-1"
          />
          <Input
            placeholder="Frequency (e.g., 3x/week)"
            value={newFrequency}
            onChange={(e) => setNewFrequency(e.target.value)}
            className="w-32"
          />
          <Button
            variant="secondary"
            onClick={addSport}
            disabled={!newSport.trim() || !newFrequency.trim()}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        {/* Sport List */}
        {activity.sports.length > 0 && (
          <div className="space-y-2">
            {activity.sports.map((sport, index) => (
              <div
                key={index}
                className="bg-[#fafafa] rounded-md overflow-hidden"
              >
                {/* Sport Header */}
                <div className="flex items-center justify-between px-4 py-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        setExpandedSport(expandedSport === index ? null : index)
                      }
                      className="text-[#666] hover:text-black"
                    >
                      {expandedSport === index ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                    <span className="text-sm">
                      {sport.name} - {sport.frequency}
                      {sport.preferredDays &&
                        sport.preferredDays.length > 0 && (
                          <span className="text-xs text-[#666] ml-2">
                            (
                            {sport.preferredDays
                              .map((d) => d.slice(0, 3))
                              .join(", ")}
                            )
                          </span>
                        )}
                    </span>
                  </div>
                  <button
                    onClick={() => removeSport(index)}
                    className="text-[#999] hover:text-black"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Expanded Day Picker */}
                {expandedSport === index && (
                  <div className="px-4 pb-3 pt-1 border-t border-[#eaeaea]">
                    <p className="text-xs text-[#666] mb-2">
                      Preferred days (optional - AI will suggest if not set):
                    </p>
                    <div className="flex gap-1.5 flex-wrap">
                      {DAYS_OF_WEEK.map(({ short, full }) => {
                        const isSelected = sport.preferredDays?.includes(full);
                        return (
                          <button
                            key={full}
                            onClick={() => toggleDay(index, full)}
                            className={`px-2.5 py-1 text-xs rounded-md border transition-colors ${
                              isSelected
                                ? "bg-black text-white border-black"
                                : "bg-white text-[#666] border-[#eaeaea] hover:border-[#999]"
                            }`}
                          >
                            {short}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Gym Sessions */}
      <div className="bg-white rounded-lg p-6 border border-[#eaeaea] mb-6">
        <Label className="mb-4 block">
          How many gym sessions can you commit to per week?
        </Label>
        <div className="flex gap-2">
          {GYM_OPTIONS.map((num) => (
            <button
              key={num}
              onClick={() => onActivityChange({ gymSessionsPerWeek: num })}
              className={`w-12 h-12 rounded-md border text-sm font-medium transition-colors ${
                activity.gymSessionsPerWeek === num
                  ? "bg-black text-white border-black"
                  : "bg-white text-black border-[#eaeaea] hover:border-[#999]"
              }`}
            >
              {num}
            </button>
          ))}
        </div>
      </div>

      {/* Target Deadline */}
      <div className="bg-white rounded-lg p-6 border border-[#eaeaea]">
        <Label htmlFor="deadline">Target deadline (optional)</Label>
        <Input
          id="deadline"
          type="date"
          min={new Date().toISOString().split("T")[0]}
          value={activity.targetDeadline || ""}
          onChange={(e) => onActivityChange({ targetDeadline: e.target.value })}
          className="mt-1.5 max-w-xs"
        />
        <p className="text-xs text-[#666] mt-1.5">
          When do you want to achieve your fitness goals?
        </p>
      </div>

      <WizardNavigation onBack={onBack} onNext={onNext} />
    </div>
  );
}
