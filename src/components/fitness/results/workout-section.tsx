"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import type {
  TrainingProgram,
  Exercise,
  WorkoutDay,
  FitnessResearchSource,
  ExerciseJustification,
} from "@/lib/types/fitness-analysis";
import {
  Dumbbell,
  Clock,
  Target,
  Info,
  ChevronDown,
  ChevronUp,
  BookOpen,
  ExternalLink,
  Trophy,
  Quote,
} from "lucide-react";

interface WorkoutSectionProps {
  program: TrainingProgram;
  researchSources?: FitnessResearchSource[];
}

interface ExerciseCardProps {
  exercise: Exercise;
  index: number;
  researchSources?: FitnessResearchSource[];
}

// Category labels for source badges
const SOURCE_CATEGORY_LABELS: Record<string, { label: string; color: string }> =
  {
    hypertrophy: { label: "Muscle", color: "bg-purple-100 text-purple-700" },
    bodyComp: { label: "Body Comp", color: "bg-orange-100 text-orange-700" },
    sport: { label: "Sport", color: "bg-blue-100 text-blue-700" },
    recovery: { label: "Recovery", color: "bg-green-100 text-green-700" },
  };

// Component to display an evidence citation with the actual paper info
interface EvidenceCitationProps {
  claim: string;
  quote: string;
  sourceId: string;
  researchSources?: FitnessResearchSource[];
}

function EvidenceCitation({
  claim,
  quote,
  sourceId,
  researchSources,
}: EvidenceCitationProps) {
  const source = researchSources?.find((s) => s.id === sourceId);
  const categoryStyle = source
    ? SOURCE_CATEGORY_LABELS[source.category] || {
        label: "Research",
        color: "bg-gray-100 text-gray-700",
      }
    : { label: "Source", color: "bg-gray-100 text-gray-700" };

  return (
    <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
      {/* Quote */}
      <div className="flex gap-2 mb-2">
        <Quote className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-emerald-800 italic">&ldquo;{quote}&rdquo;</p>
      </div>

      {/* Paper Info */}
      {source ? (
        <div className="ml-5 pt-2 border-t border-emerald-200">
          <div className="flex items-center gap-2 mb-1">
            <BookOpen className="h-3 w-3 text-emerald-600" />
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded ${categoryStyle.color}`}
            >
              {categoryStyle.label}
            </span>
            {source.year && (
              <span className="text-[10px] text-emerald-600">
                {source.year}
              </span>
            )}
            <span className="text-[10px] text-emerald-500">[{sourceId}]</span>
          </div>
          {source.url ? (
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-emerald-700 font-medium hover:text-emerald-900 transition-colors flex items-start gap-1 group"
            >
              <span className="flex-1">{source.title}</span>
              <ExternalLink className="h-2.5 w-2.5 flex-shrink-0 mt-0.5 text-emerald-500 group-hover:text-emerald-700" />
            </a>
          ) : (
            <p className="text-xs text-emerald-700 font-medium">
              {source.title}
            </p>
          )}
          {(source.authors || source.journal) && (
            <p className="text-[10px] text-emerald-600 mt-0.5">
              {source.authors}
              {source.authors && source.journal && " — "}
              {source.journal}
            </p>
          )}
        </div>
      ) : (
        <p className="ml-5 text-[10px] text-emerald-500">
          Source: [{sourceId}]
        </p>
      )}
    </div>
  );
}

function ExerciseCard({ exercise, index, researchSources }: ExerciseCardProps) {
  const [formTipsExpanded, setFormTipsExpanded] = React.useState(false);

  // Get the linked sources for this exercise (from legacy sourceIds)
  const linkedSources = React.useMemo(() => {
    if (!exercise.sourceIds || !researchSources) return [];
    return exercise.sourceIds
      .map((id) => researchSources.find((s) => s.id === id))
      .filter((s): s is FitnessResearchSource => s !== undefined);
  }, [exercise.sourceIds, researchSources]);

  const hasJustification = !!exercise.justification;
  const hasResearchBacking =
    linkedSources.length > 0 ||
    (exercise.justification?.evidence?.length ?? 0) > 0;

  return (
    <div className="p-4 rounded-lg bg-[#fafafa] border border-[#eaeaea]">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#0ea371] text-white text-xs font-semibold mt-0.5">
            {index + 1}
          </span>
          <div>
            <h4 className="font-medium text-black flex items-center gap-2">
              {exercise.name}
              {hasResearchBacking && (
                <span
                  className="flex items-center gap-1 text-[10px] px-1.5 py-0.5 bg-emerald-100 text-emerald-700 rounded-full"
                  title="Research-backed exercise"
                >
                  <BookOpen className="h-2.5 w-2.5" />
                  {exercise.justification?.evidence?.length ||
                    linkedSources.length}
                </span>
              )}
            </h4>
            <div className="flex items-center gap-3 mt-1 text-sm text-[#666]">
              <span>
                {exercise.sets} sets × {exercise.reps}
              </span>
              {exercise.rpe && (
                <span className="text-xs px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded">
                  RPE {exercise.rpe}
                </span>
              )}
              {exercise.restSeconds && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {exercise.restSeconds}s rest
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Target Muscle */}
      <div className="mt-2 flex items-center gap-2">
        <Target className="h-3 w-3 text-[#0ea371]" />
        <span className="text-xs text-[#0ea371] font-medium capitalize">
          {exercise.targetsMuscle}
        </span>
      </div>

      {/* JUSTIFICATION SECTION - Always visible if present */}
      {hasJustification && exercise.justification && (
        <div className="mt-4 pt-3 border-t border-[#eaeaea]">
          {/* Why This Is The Best Choice Header */}
          <div className="flex items-center gap-2 mb-3">
            <Trophy className="h-4 w-4 text-amber-500" />
            <span className="text-xs font-semibold text-amber-700 uppercase tracking-wide">
              Why This Is The Best Choice
            </span>
          </div>

          {/* Priority Connection */}
          <p className="text-sm text-black mb-3">
            {exercise.justification.priorityConnection}
          </p>

          {/* Why This Variation */}
          <p className="text-sm text-[#444] mb-3">
            {exercise.justification.whyThisVariation}
          </p>

          {/* Evidence Citations */}
          {exercise.justification.evidence &&
            exercise.justification.evidence.length > 0 && (
              <div className="space-y-2 mb-3">
                {exercise.justification.evidence.map((ev) => (
                  <EvidenceCitation
                    key={`${ev.sourceId}-${ev.claim.slice(0, 20)}`}
                    claim={ev.claim}
                    quote={ev.quote}
                    sourceId={ev.sourceId}
                    researchSources={researchSources}
                  />
                ))}
              </div>
            )}

          {/* Vs Alternatives */}
          {exercise.justification.vsAlternatives && (
            <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
              <p className="text-xs font-medium text-blue-700 mb-1">
                Why This Over Alternatives?
              </p>
              <p className="text-sm text-blue-800">
                {exercise.justification.vsAlternatives}
              </p>
            </div>
          )}
        </div>
      )}

      {/* LEGACY: Why Included (fallback if no justification) */}
      {!hasJustification && exercise.whyIncluded && (
        <div className="mt-3 pt-3 border-t border-[#eaeaea]">
          <div className="flex items-start gap-2">
            <Info className="h-3.5 w-3.5 text-[#666] mt-0.5" />
            <p className="text-sm text-[#666]">{exercise.whyIncluded}</p>
          </div>

          {/* Legacy Research Sources */}
          {linkedSources.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-medium text-black mb-2 flex items-center gap-1">
                <BookOpen className="h-3 w-3 text-emerald-600" />
                Research Backing
              </p>
              <div className="space-y-2">
                {linkedSources.map((source) => {
                  const categoryStyle = SOURCE_CATEGORY_LABELS[
                    source.category
                  ] || {
                    label: "Research",
                    color: "bg-gray-100 text-gray-700",
                  };
                  return (
                    <div
                      key={source.id}
                      className="p-2 rounded-lg bg-white border border-[#eaeaea]"
                    >
                      <div className="flex items-start gap-2">
                        <BookOpen className="h-3 w-3 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded ${categoryStyle.color}`}
                            >
                              {categoryStyle.label}
                            </span>
                            {source.year && (
                              <span className="text-[10px] text-[#999]">
                                {source.year}
                              </span>
                            )}
                          </div>
                          {source.url ? (
                            <a
                              href={source.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-black font-medium hover:text-emerald-600 transition-colors flex items-start gap-1 group"
                            >
                              <span className="flex-1">{source.title}</span>
                              <ExternalLink className="h-2.5 w-2.5 flex-shrink-0 mt-0.5 text-[#999] group-hover:text-emerald-600" />
                            </a>
                          ) : (
                            <p className="text-xs text-black font-medium">
                              {source.title}
                            </p>
                          )}
                          {(source.authors || source.journal) && (
                            <p className="text-[10px] text-[#888] italic">
                              {source.authors}
                              {source.authors && source.journal && " — "}
                              {source.journal}
                            </p>
                          )}
                          {source.keyFinding && (
                            <p className="text-[11px] text-[#666] mt-1 line-clamp-2">
                              {source.keyFinding}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Form Tips - Collapsible */}
      {exercise.formTips && exercise.formTips.length > 0 && (
        <div className="mt-3 pt-3 border-t border-[#eaeaea]">
          <button
            onClick={() => setFormTipsExpanded(!formTipsExpanded)}
            className="flex items-center gap-2 text-xs font-medium text-[#666] hover:text-black transition-colors"
          >
            {formTipsExpanded ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
            Form Tips ({exercise.formTips.length})
          </button>
          {formTipsExpanded && (
            <ul className="mt-2 space-y-1">
              {exercise.formTips.map((tip) => (
                <li
                  key={tip}
                  className="text-xs text-[#666] flex items-start gap-1.5"
                >
                  <span className="text-[#0ea371]">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

interface WorkoutTabContentProps {
  workout: WorkoutDay;
  researchSources?: FitnessResearchSource[];
}

function WorkoutTabContent({
  workout,
  researchSources,
}: WorkoutTabContentProps) {
  return (
    <div className="space-y-4">
      {/* Workout Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Dumbbell className="h-4 w-4 text-[#0ea371]" />
          <span className="text-sm font-medium text-black">
            {workout.focus.join(", ")}
          </span>
        </div>
        <span className="text-xs text-[#666] flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {workout.duration}
        </span>
      </div>

      {/* Exercises */}
      <div className="space-y-3">
        {workout.exercises.map((exercise, idx) => (
          <ExerciseCard
            key={`${exercise.name}-${exercise.targetsMuscle}`}
            exercise={exercise}
            index={idx}
            researchSources={researchSources}
          />
        ))}
      </div>
    </div>
  );
}

export function WorkoutSection({
  program,
  researchSources,
}: WorkoutSectionProps) {
  if (!program.workouts || program.workouts.length === 0) {
    return null;
  }

  const firstWorkout = program.workouts[0];

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-[#999] uppercase tracking-wider">
            Training Program
          </p>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-[#666]">
              Split:{" "}
              <span className="text-black font-medium">{program.split}</span>
            </span>
            <span className="text-[#666]">
              Days/Week:{" "}
              <span className="text-black font-medium">
                {program.daysPerWeek}
              </span>
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={firstWorkout.day}>
          <TabsList className="mb-4 flex-wrap">
            {program.workouts.map((workout) => (
              <TabsTrigger key={workout.day} value={workout.day}>
                {workout.day}
              </TabsTrigger>
            ))}
          </TabsList>

          {program.workouts.map((workout) => (
            <TabsContent key={workout.day} value={workout.day}>
              <WorkoutTabContent
                workout={workout}
                researchSources={researchSources}
              />
            </TabsContent>
          ))}
        </Tabs>

        {/* Progression Strategy */}
        {program.progressionStrategy && (
          <div className="mt-6 p-3 rounded-lg bg-blue-50 border border-blue-200">
            <p className="text-xs font-medium text-blue-800 mb-1">
              Progression Strategy
            </p>
            <p className="text-sm text-blue-700">
              {program.progressionStrategy}
            </p>
          </div>
        )}

        {/* Deload Frequency */}
        {program.deloadFrequency && (
          <p className="mt-3 text-xs text-[#666]">
            <span className="font-medium">Deload:</span>{" "}
            {program.deloadFrequency}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
