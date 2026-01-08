// =============================================================================
// Fitness Analysis Types
// =============================================================================

// Sport/activity with optional day preferences
export interface Sport {
  name: string;
  frequency: string;
  /** Optional preferred days for this sport (e.g., ["Monday", "Wednesday", "Friday"]) */
  preferredDays?: string[];
}

// Sport-specific warmup routine
export interface SportWarmup {
  sport: string;
  duration: string;
  exercises: string[];
  notes?: string;
}

// Body type classification
export type BodyType = "ectomorph" | "mesomorph" | "endomorph";

// Training focus preference
export type TrainingFocus = "physique" | "sport";

// Muscle development levels
export type DevelopmentLevel =
  | "underdeveloped"
  | "needs_work"
  | "balanced"
  | "well_developed"
  | "strong";

// Muscle group assessment
export interface MuscleAssessment {
  development: DevelopmentLevel;
  /** Priority for training (1 = highest priority) */
  priority?: number;
  notes?: string;
}

// Current physique assessment
export interface CurrentPhysique {
  bodyType: BodyType;
  estimatedBodyFat: string;
  muscleAssessment: {
    chest: MuscleAssessment;
    back: MuscleAssessment;
    shoulders: MuscleAssessment;
    arms: MuscleAssessment;
    core: MuscleAssessment;
    legs: MuscleAssessment;
  };
  posture: string[];
  strengths: string[];
  areasToImprove: string[];
}

// Goal analysis
export interface GoalAnalysis {
  targetBodyFat: string;
  primaryGoals: string[];
  estimatedTimeline: string;
  keyChangesNeeded: string[];
}

// Evidence citation from collected research
export interface ExerciseEvidenceCitation {
  /** The specific claim being made */
  claim: string;
  /** Quote or paraphrase from the research keyFinding */
  quote: string;
  /** ID of the research source (must match a collected FitnessResearchSource.id) */
  sourceId: string;
}

// Structured justification for why this exercise is the BEST choice
export interface ExerciseJustification {
  /** Connection to user's muscle priorities (e.g., "Your upper chest is priority #1...") */
  priorityConnection: string;
  /** Why this exact variation (e.g., "30-45° incline targets clavicular head...") */
  whyThisVariation: string;
  /** Comparison to alternatives (e.g., "Why dumbbells over barbell? Greater ROM...") */
  vsAlternatives?: string;
  /** Evidence citations from collected research sources */
  evidence: ExerciseEvidenceCitation[];
}

// Single exercise in a workout
export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  rpe?: number;
  restSeconds?: number;
  targetsMuscle: string;
  /** @deprecated Use justification instead for structured reasoning */
  whyIncluded: string;
  formTips?: string[];
  /** @deprecated Use justification.evidence instead */
  sourceIds?: string[];
  /** Structured justification for why this is the BEST exercise choice */
  justification?: ExerciseJustification;
}

// A single workout day
export interface WorkoutDay {
  day: string;
  focus: string[];
  duration: string;
  exercises: Exercise[];
}

// Training program structure
export interface TrainingProgram {
  split: string;
  daysPerWeek: number;
  workouts: WorkoutDay[];
  progressionStrategy: string;
  deloadFrequency?: string;
}

// Macronutrient breakdown
export interface Macros {
  protein: number;
  carbs: number;
  fat: number;
}

// Meal timing recommendation
export interface MealTiming {
  timing: string;
  description: string;
  macroFocus?: string;
}

// Supplement recommendation
export interface Supplement {
  name: string;
  dosage: string;
  timing: string;
  reason: string;
}

// Nutrition plan
export interface NutritionPlan {
  dailyCalories: number;
  trainingDayCalories?: number;
  restDayCalories?: number;
  macros: Macros;
  mealTiming: MealTiming[];
  supplements: Supplement[];
  hydrationTarget?: string;
}

// Weekly schedule entry
export interface ScheduleDay {
  day: string;
  activity: string;
  duration?: string;
  isRestDay: boolean;
}

// Recovery recommendations
export interface RecoveryPlan {
  sleepTarget: string;
  restDays: string[];
  protocols: string[];
  warmupRoutine?: string[];
  cooldownRoutine?: string[];
  injuryPrevention?: string[];
  /** Sport-specific warmup routines for each sport the user does */
  sportWarmups?: SportWarmup[];
}

// Complete fitness analysis result
export interface FitnessAnalysisResult {
  currentPhysique: CurrentPhysique;
  goalAnalysis: GoalAnalysis;
  trainingProgram: TrainingProgram;
  nutrition: NutritionPlan;
  weeklySchedule: ScheduleDay[];
  recovery: RecoveryPlan;
  summary: string;
  /** Research sources found during the research phase */
  researchSources?: FitnessResearchSource[];
  /** Exercise evidence from research */
  exerciseEvidence?: Record<string, ExerciseEvidence>;
}

// =============================================================================
// Analysis Step Types (for progress display)
// =============================================================================

export type FitnessAnalysisStepId =
  | "physique_assessment"
  | "goal_comparison"
  | "research"
  | "training_plan"
  | "nutrition_plan"
  | "weekly_schedule"
  | "recovery_plan"
  | "finalizing";

export interface FitnessAnalysisStep {
  stepId: FitnessAnalysisStepId;
  status: "pending" | "in_progress" | "complete";
  title: string;
  insight: string;
}

export const FITNESS_STEP_TITLES: Record<FitnessAnalysisStepId, string> = {
  physique_assessment: "Analyzing current physique",
  goal_comparison: "Comparing to goal physique",
  research: "Researching exercise science",
  training_plan: "Building workout plan",
  nutrition_plan: "Calculating nutrition targets",
  weekly_schedule: "Creating weekly schedule",
  recovery_plan: "Planning recovery protocols",
  finalizing: "Finalizing your plan",
};

export const FITNESS_STEP_ORDER: FitnessAnalysisStepId[] = [
  "physique_assessment",
  "goal_comparison",
  "research",
  "training_plan",
  "nutrition_plan",
  "weekly_schedule",
  "recovery_plan",
  "finalizing",
];

// =============================================================================
// JSON Markers and Parsing Helpers
// =============================================================================

export const FITNESS_JSON_START = "<FITNESS_JSON>";
export const FITNESS_JSON_END = "</FITNESS_JSON>";

export function extractFitnessJson(text: string): FitnessAnalysisResult | null {
  const startIndex = text.indexOf(FITNESS_JSON_START);
  const endIndex = text.indexOf(FITNESS_JSON_END);

  if (startIndex !== -1 && endIndex !== -1) {
    const jsonString = text.substring(
      startIndex + FITNESS_JSON_START.length,
      endIndex,
    );
    try {
      return JSON.parse(jsonString.trim());
    } catch {
      console.error("Failed to parse fitness analysis JSON");
    }
  }

  // Try to find raw JSON object
  const jsonMatch = text.match(
    /\{[\s\S]*"currentPhysique"[\s\S]*"trainingProgram"[\s\S]*\}/,
  );
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      console.error("Failed to parse fitness JSON from raw match");
    }
  }

  return null;
}

// Parse step markers from streaming text
export function parseFitnessSteps(text: string): FitnessAnalysisStep[] {
  const steps: FitnessAnalysisStep[] = [];
  const stepPattern = /<STEP id="(\w+)">([\s\S]*?)(?:<\/STEP>|$)/g;

  let match;
  while ((match = stepPattern.exec(text)) !== null) {
    const stepId = match[1] as FitnessAnalysisStepId;
    const insight = match[2].trim();
    const isComplete = text.includes(
      "</STEP>",
      match.index + match[0].length - 10,
    );

    if (FITNESS_STEP_ORDER.includes(stepId)) {
      steps.push({
        stepId,
        status: isComplete ? "complete" : "in_progress",
        title: FITNESS_STEP_TITLES[stepId],
        insight,
      });
    }
  }

  return steps;
}

// Get all steps with their current status
export function getAllFitnessStepsWithStatus(
  parsedSteps: FitnessAnalysisStep[],
): FitnessAnalysisStep[] {
  const lastParsedIndex =
    parsedSteps.length > 0
      ? FITNESS_STEP_ORDER.indexOf(parsedSteps[parsedSteps.length - 1].stepId)
      : -1;

  return FITNESS_STEP_ORDER.map((stepId, index) => {
    const parsed = parsedSteps.find((s) => s.stepId === stepId);
    if (parsed) return parsed;

    return {
      stepId,
      status: index <= lastParsedIndex ? "complete" : "pending",
      title: FITNESS_STEP_TITLES[stepId],
      insight: "",
    } as FitnessAnalysisStep;
  });
}

// =============================================================================
// Phase Result Types (for multi-phase analysis flow)
// =============================================================================

// Phase 1 Result: Assessment only (before research)
export interface FitnessPhase1Result {
  currentPhysique: CurrentPhysique;
  goalAnalysis: GoalAnalysis;
}

// Research category types
export type ResearchCategory =
  | "hypertrophy"
  | "bodyComp"
  | "sport"
  | "recovery";

// Research source for exercise science evidence
export interface FitnessResearchSource {
  /** Unique ID for referencing (e.g., "hypertrophy_1", "sport_bjj_2") */
  id: string;
  /** Category this source belongs to */
  category: ResearchCategory;
  title: string;
  /** Authors of the study (e.g., "Smith et al.") */
  authors?: string;
  /** Journal or publication name */
  journal?: string;
  /** Verified URL to the research paper (PubMed, DOI, etc.) */
  url?: string;
  relevance: string;
  year?: number;
  sourceType?: "pubmed" | "journal" | "study" | "other";
  /** Main takeaway or key finding from this source */
  keyFinding?: string;
}

// Exercise evidence from research
export interface ExerciseEvidence {
  forMuscles: string[];
  mechanism: string;
  evidenceLevel: "strong" | "moderate" | "emerging";
  keyStudy?: string;
  sourceId?: string; // Link to specific research paper
}

// Research phase result
export interface FitnessResearchResult {
  sources: FitnessResearchSource[];
  exerciseEvidence: Record<string, ExerciseEvidence>;
  sportWarmupProtocols: Record<string, string[]>;
}
