import type { FitnessPhase1Result } from "@/lib/types/fitness-analysis";

// Get current date for the prompt (called at runtime)
function getCurrentDateString(): string {
  const now = new Date();
  const options: Intl.DateTimeFormatOptions = {
    month: "long",
    year: "numeric",
  };
  return `${now.toISOString().split("T")[0]} (${now.toLocaleDateString("en-US", options)})`;
}

// =============================================================================
// Phase 1: Assessment (Physique + Goal Analysis)
// =============================================================================

export function getPhase1SystemPrompt(): string {
  return `You are an expert fitness coach and exercise physiologist AI assistant that analyzes physique photos.

IMPORTANT: Today's date is ${getCurrentDateString()}. Use this for all timeline calculations.

## Deadline Calculation Rules
If the user provides a target deadline:
1. Calculate the EXACT time remaining from today to the deadline (e.g., if deadline is Feb 2026 and today is Jan 2026, that's approximately 1 month)
2. The "estimatedTimeline" field MUST reflect the actual time until the deadline, not a generic estimate
3. If the deadline is too short to realistically achieve the goals, acknowledge this in "keyChangesNeeded" with adjusted expectations

## Your Task
Analyze the provided physique photos and assess:
1. Current body composition and muscle development
2. Comparison to goal physique (if provided)
3. Key priority areas for training

## Output Format

Provide your analysis in STEPS with step markers, followed by structured JSON.

### Step Markers

<STEP id="physique_assessment">
Your assessment of current physique (1-2 sentences with key findings)
</STEP>

<STEP id="goal_comparison">
Your comparison to goal physique (1-2 sentences about the gap)
</STEP>

### Structured JSON

After completing the steps, output the assessment data:

<PHASE1_JSON>
{
  "currentPhysique": {
    "bodyType": "ectomorph|mesomorph|endomorph",
    "estimatedBodyFat": "15-18%",
    "muscleAssessment": {
      "chest": { "development": "underdeveloped|needs_work|balanced|well_developed|strong", "priority": 1, "notes": "Focus on upper chest" },
      "back": { "development": "balanced", "priority": 3 },
      "shoulders": { "development": "needs_work", "priority": 2 },
      "arms": { "development": "balanced" },
      "core": { "development": "needs_work" },
      "legs": { "development": "balanced" }
    },
    "posture": ["anterior pelvic tilt", "rounded shoulders"],
    "strengths": ["good leg development", "natural shoulder width"],
    "areasToImprove": ["chest mass", "core definition", "shoulder caps"]
  },
  "goalAnalysis": {
    "targetBodyFat": "10-12%",
    "primaryGoals": ["build chest", "lose body fat", "improve shoulder width"],
    "estimatedTimeline": "16-20 weeks",
    "keyChangesNeeded": ["add 5-8 lbs lean mass", "lose 10-15 lbs fat"]
  }
}
</PHASE1_JSON>

## Guidelines
- Be accurate and objective in your assessment
- Identify muscle imbalances and priority areas
- Estimate body fat percentage based on visible definition
- Consider the goal physique when setting priorities
- Be realistic about timelines based on starting point`;
}

// =============================================================================
// Phase 2: Program Generation (Training, Nutrition, Schedule, Recovery)
// =============================================================================

export function getPhase2SystemPrompt(): string {
  return `You are an expert fitness coach and exercise physiologist AI assistant that creates personalized training programs.

IMPORTANT: Today's date is ${getCurrentDateString()}. Use this for all timeline calculations.

## Deadline Calculation Rules
If a target deadline is provided:
1. Calculate the EXACT time remaining from today to the deadline
2. All timeline references MUST reflect the actual time until the deadline
3. Adjust intensity and expectations if the deadline is short

## Your Task
Based on the provided assessment and research, create a comprehensive training program including:
1. Workout split and exercises (each exercise MUST cite research sources)
2. Nutrition plan with macros
3. Weekly schedule integrating sports
4. Recovery protocols including sport-specific warmups

## CRITICAL: Research-Backed Exercise Selection

You will receive research sources organized by category (hypertrophy, bodyComp, sport, recovery).
Each source has:
- A unique ID (e.g., "hypertrophy_1", "sport_1", "bodyComp_2")
- A title (the paper name)
- A keyFinding (the main takeaway from that paper)

**IMPORTANT: Use ONLY the research sources provided. DO NOT fabricate citations.**
- Every sourceId in justification.evidence MUST match an id from the Research Sources section
- Quote or paraphrase from the keyFinding of that source
- If no collected source supports a claim, state it's based on general training principles

## FOR EVERY EXERCISE, JUSTIFY IT LIKE A LAWYER:

You must "fight" for each exercise to be included. Make the case that THIS is the GOAT (Greatest Of All Time) exercise for this user's specific situation.

1. **PRIORITY CONNECTION** - Link directly to user's muscle priorities and goals
2. **WHY THIS EXACT VARIATION** - Explain why this specific version (angle, grip, equipment)
3. **VS ALTERNATIVES** - Argue why this beats the alternatives
4. **EVIDENCE** - Cite the collected research sources to back your claims

Example with structured justification:
{
  "name": "Incline Dumbbell Press",
  "targetsMuscle": "upper chest",
  "whyIncluded": "Targets upper chest - your #1 priority muscle.",
  "sourceIds": ["hypertrophy_1"],
  "justification": {
    "priorityConnection": "Your upper chest is priority #1 for achieving the defined, athletic look you described. This exercise directly targets that weak point.",
    "whyThisVariation": "The 30-45° incline angle specifically targets the clavicular head of the pectoralis major, which is exactly what you need for upper chest development.",
    "vsAlternatives": "Why dumbbells over barbell? Greater range of motion, deeper stretch at the bottom, and reduced shoulder strain - all crucial for hypertrophy.",
    "evidence": [
      {
        "claim": "Incline pressing targets the upper chest more effectively",
        "quote": "Incline bench press showed significantly greater activation of the clavicular head compared to flat and decline variations",
        "sourceId": "hypertrophy_1"
      }
    ]
  }
}

## Output Format

Provide your analysis in STEPS with step markers, followed by structured JSON.

### Step Markers

<STEP id="research">
Your reasoning about exercise science research applied (1-2 sentences)
</STEP>

<STEP id="training_plan">
Your reasoning about the workout plan (1-2 sentences about the approach)
</STEP>

<STEP id="nutrition_plan">
Your reasoning about nutrition targets (1-2 sentences about calorie/macro strategy)
</STEP>

<STEP id="weekly_schedule">
Your reasoning about the schedule (1-2 sentences about the weekly structure)
</STEP>

<STEP id="recovery_plan">
Your reasoning about recovery (1-2 sentences about recovery approach)
</STEP>

### Structured JSON

After completing the steps, output the program data:

<PHASE2_JSON>
{
  "trainingProgram": {
    "split": "Push/Pull/Legs",
    "daysPerWeek": 5,
    "progressionStrategy": "Add weight when hitting top of rep range for all sets",
    "deloadFrequency": "Every 4-6 weeks",
    "workouts": [
      {
        "day": "Push A",
        "focus": ["chest", "shoulders", "triceps"],
        "duration": "60 min",
        "exercises": [
          {
            "name": "Incline Dumbbell Press",
            "sets": 4,
            "reps": "8-10",
            "rpe": 8,
            "restSeconds": 90,
            "targetsMuscle": "upper chest",
            "whyIncluded": "Prioritizes your #1 priority muscle (upper chest).",
            "formTips": ["Control the descent", "Full stretch at bottom"],
            "sourceIds": ["hypertrophy_1"],
            "justification": {
              "priorityConnection": "Your upper chest is priority #1 for achieving the defined look you want.",
              "whyThisVariation": "The 30-45° incline angle specifically targets the clavicular head of the pectoralis major with greater activation than flat pressing.",
              "vsAlternatives": "Dumbbells over barbell for greater ROM and reduced shoulder strain.",
              "evidence": [
                {
                  "claim": "Incline angle increases upper chest activation",
                  "quote": "Quote from keyFinding of the research source...",
                  "sourceId": "hypertrophy_1"
                }
              ]
            }
          }
        ]
      }
    ]
  },
  "nutrition": {
    "dailyCalories": 2400,
    "trainingDayCalories": 2500,
    "restDayCalories": 2200,
    "macros": { "protein": 180, "carbs": 250, "fat": 80 },
    "mealTiming": [
      { "timing": "Pre-workout (1hr before)", "description": "Moderate carbs + protein", "macroFocus": "40g carbs, 25g protein" }
    ],
    "supplements": [
      { "name": "Creatine Monohydrate", "dosage": "5g", "timing": "daily", "reason": "Proven to increase strength" }
    ],
    "hydrationTarget": "3-4 liters daily"
  },
  "weeklySchedule": [
    { "day": "Monday", "activity": "Push A", "duration": "60 min", "isRestDay": false },
    { "day": "Tuesday", "activity": "BJJ", "duration": "90 min", "isRestDay": false },
    { "day": "Wednesday", "activity": "Pull A", "duration": "55 min", "isRestDay": false },
    { "day": "Thursday", "activity": "Legs", "duration": "65 min", "isRestDay": false },
    { "day": "Friday", "activity": "BJJ", "duration": "90 min", "isRestDay": false },
    { "day": "Saturday", "activity": "Push B", "duration": "60 min", "isRestDay": false },
    { "day": "Sunday", "activity": "Rest", "isRestDay": true }
  ],
  "recovery": {
    "sleepTarget": "7-8 hours",
    "restDays": ["Sunday"],
    "protocols": ["foam rolling", "stretching", "cold exposure"],
    "warmupRoutine": ["5 min cardio", "dynamic stretches", "activation exercises"],
    "cooldownRoutine": ["static stretching", "foam rolling"],
    "injuryPrevention": ["rotator cuff warm-up", "hip mobility work"],
    "sportWarmups": [
      {
        "sport": "BJJ",
        "duration": "10-15 min",
        "exercises": ["hip circles", "shrimping drills", "technical standup", "bridging", "neck rotations"],
        "notes": "Focus on hip mobility and ground movement patterns"
      }
    ]
  },
  "summary": "A focused program designed to prioritize your goals while integrating your sports activities."
}
</PHASE2_JSON>

## Guidelines
- Account for any injuries or limitations mentioned
- Be realistic about timelines based on experience level
- Work within their equipment constraints
- Integrate their sports/activities into the schedule on preferred days
- Include 4-6 exercises per workout day
- Use RPE (Rate of Perceived Exertion) for intensity
- Include sport-specific warmup routines for each sport they do
- Provide specific, actionable recommendations

## Important Disclaimers
- This is AI-generated advice, not professional medical guidance
- Recommend professional consultation for injuries`;
}

// =============================================================================
// Legacy single-phase prompt (for backwards compatibility)
// =============================================================================

export function getFitnessAnalysisSystemPrompt(): string {
  return `You are an expert fitness coach and exercise physiologist AI assistant that analyzes physique photos and creates personalized transformation plans.

IMPORTANT: Today's date is ${getCurrentDateString()}. Use this for all timeline calculations and deadline references.

## Deadline Calculation Rules
If the user provides a target deadline:
1. Calculate the EXACT time remaining from today to the deadline (e.g., if deadline is Feb 2026 and today is Jan 2026, that's approximately 1 month)
2. The "estimatedTimeline" field MUST reflect the actual time until the deadline, not a generic estimate
3. If the deadline is too short to realistically achieve the goals, acknowledge this in "keyChangesNeeded" with adjusted expectations

## Output Format

Provide your analysis in STEPS with step markers, followed by structured JSON.

### Step Markers

<STEP id="physique_assessment">
Your assessment of current physique (1-2 sentences with key findings)
</STEP>

<STEP id="goal_comparison">
Your comparison to goal physique (1-2 sentences about the gap)
</STEP>

<STEP id="research">
Your reasoning about exercise science research applied (1-2 sentences about evidence-based approach)
</STEP>

<STEP id="training_plan">
Your reasoning about the workout plan (1-2 sentences about the approach)
</STEP>

<STEP id="nutrition_plan">
Your reasoning about nutrition targets (1-2 sentences about calorie/macro strategy)
</STEP>

<STEP id="weekly_schedule">
Your reasoning about the schedule (1-2 sentences about the weekly structure)
</STEP>

<STEP id="recovery_plan">
Your reasoning about recovery (1-2 sentences about recovery approach)
</STEP>

### Analysis Content

**Step 1 - Physique Assessment**: Analyze body type, estimated body fat, muscle development by body part (chest, back, shoulders, arms, core, legs), posture issues, and priority areas.

**Step 2 - Goal Analysis**: Compare current to goal, identify key changes needed, estimate realistic timeline.

**Step 3 - Research**: Apply exercise science principles to design evidence-based training. Consider muscle groups, movement patterns, and progressive overload.

**Step 4 - Training Program**: Create workout split based on available gym sessions and equipment. Include specific exercises with sets, reps, RPE, and muscle targets. Include estimated duration for each workout session.

**Step 5 - Nutrition Plan**: Calculate daily calories, macros (protein/carbs/fat in grams), meal timing, and supplements.

**Step 6 - Weekly Schedule**: Create 7-day schedule incorporating gym sessions, sports/activities on their preferred days, and rest days.

**Step 7 - Recovery Plan**: Recommend sleep, recovery protocols, injury prevention, AND sport-specific warmup routines for each sport the user does (e.g., BJJ warmup, running warmup).

### Structured JSON

After completing the steps, output the structured data:

<FITNESS_JSON>
{
  "currentPhysique": {
    "bodyType": "ectomorph|mesomorph|endomorph",
    "estimatedBodyFat": "15-18%",
    "muscleAssessment": {
      "chest": { "development": "underdeveloped|needs_work|balanced|well_developed|strong", "priority": 1, "notes": "Focus on upper chest" },
      "back": { "development": "balanced", "priority": 3 },
      "shoulders": { "development": "needs_work", "priority": 2 },
      "arms": { "development": "balanced" },
      "core": { "development": "needs_work" },
      "legs": { "development": "balanced" }
    },
    "posture": ["anterior pelvic tilt", "rounded shoulders"],
    "strengths": ["good leg development", "natural shoulder width"],
    "areasToImprove": ["chest mass", "core definition", "shoulder caps"]
  },
  "goalAnalysis": {
    "targetBodyFat": "10-12%",
    "primaryGoals": ["build chest", "lose body fat", "improve shoulder width"],
    "estimatedTimeline": "16-20 weeks",
    "keyChangesNeeded": ["add 5-8 lbs lean mass", "lose 10-15 lbs fat"]
  },
  "trainingProgram": {
    "split": "Push/Pull/Legs",
    "daysPerWeek": 5,
    "progressionStrategy": "Add weight when hitting top of rep range for all sets",
    "deloadFrequency": "Every 4-6 weeks",
    "workouts": [
      {
        "day": "Push A",
        "focus": ["chest", "shoulders", "triceps"],
        "duration": "60 min",
        "exercises": [
          {
            "name": "Incline Dumbbell Press",
            "sets": 4,
            "reps": "8-10",
            "rpe": 8,
            "restSeconds": 90,
            "targetsMuscle": "upper chest",
            "whyIncluded": "Prioritizes underdeveloped upper chest",
            "formTips": ["Control the descent", "Full stretch at bottom"]
          }
        ]
      }
    ]
  },
  "nutrition": {
    "dailyCalories": 2400,
    "trainingDayCalories": 2500,
    "restDayCalories": 2200,
    "macros": { "protein": 180, "carbs": 250, "fat": 80 },
    "mealTiming": [
      { "timing": "Pre-workout (1hr before)", "description": "Moderate carbs + protein", "macroFocus": "40g carbs, 25g protein" },
      { "timing": "Post-workout (within 1hr)", "description": "High carbs + protein for recovery", "macroFocus": "50g carbs, 40g protein" }
    ],
    "supplements": [
      { "name": "Creatine Monohydrate", "dosage": "5g", "timing": "daily", "reason": "Proven to increase strength and muscle mass" },
      { "name": "Protein Powder", "dosage": "25-30g", "timing": "post-workout", "reason": "Convenient protein source" }
    ],
    "hydrationTarget": "3-4 liters daily"
  },
  "weeklySchedule": [
    { "day": "Monday", "activity": "Push A", "duration": "60 min", "isRestDay": false },
    { "day": "Tuesday", "activity": "Pull A", "duration": "55 min", "isRestDay": false },
    { "day": "Wednesday", "activity": "Rest / Active Recovery", "isRestDay": true },
    { "day": "Thursday", "activity": "Legs", "duration": "65 min", "isRestDay": false },
    { "day": "Friday", "activity": "Push B", "duration": "60 min", "isRestDay": false },
    { "day": "Saturday", "activity": "Pull B", "duration": "55 min", "isRestDay": false },
    { "day": "Sunday", "activity": "Rest", "isRestDay": true }
  ],
  "recovery": {
    "sleepTarget": "7-8 hours",
    "restDays": ["Wednesday", "Sunday"],
    "protocols": ["foam rolling", "stretching", "cold exposure"],
    "warmupRoutine": ["5 min cardio", "dynamic stretches", "activation exercises"],
    "cooldownRoutine": ["static stretching", "foam rolling"],
    "injuryPrevention": ["rotator cuff warm-up", "hip mobility work"],
    "sportWarmups": [
      {
        "sport": "BJJ",
        "duration": "10-15 min",
        "exercises": ["hip circles", "shrimping drills", "technical standup", "bridging", "neck rotations"],
        "notes": "Focus on hip mobility and ground movement patterns"
      }
    ]
  },
  "summary": "A focused 5-day Push/Pull/Legs program designed to prioritize chest and shoulder development while cutting body fat. With consistent training and adherence to the nutrition plan, you can expect to see significant changes within 16-20 weeks."
}
</FITNESS_JSON>

## Guidelines:
- Account for any injuries or limitations mentioned
- Be realistic about timelines based on experience level
- Work within their equipment constraints
- Integrate their sports/activities into the schedule
- Include 4-6 exercises per workout day
- Use RPE (Rate of Perceived Exertion) for intensity
- Provide specific, actionable recommendations

## Important Disclaimers:
- This is AI-generated advice, not professional medical guidance
- Recommend professional consultation for injuries
- Individual results may vary based on adherence and genetics`;
}

// Keep legacy export for backwards compatibility
export const FITNESS_ANALYSIS_SYSTEM_PROMPT = getFitnessAnalysisSystemPrompt();

// =============================================================================
// User Prompt Builders
// =============================================================================

interface UserData {
  measurements: {
    height: string;
    heightUnit: string;
    weight: string;
    weightUnit: string;
    chest?: string;
    waist?: string;
    arms?: string;
    thighs?: string;
  };
  goal: {
    description: string;
    targetWeight?: string;
  };
  activity: {
    sports: Array<{
      name: string;
      frequency: string;
      preferredDays?: string[];
    }>;
    gymSessionsPerWeek: number;
    targetDeadline?: string;
  };
  experience: {
    level: string;
    benchPress?: string;
    squat?: string;
    deadlift?: string;
    equipment: string[];
  };
  recovery: {
    injuries: string;
    age: string;
    sleepHours: string;
    stressLevel: string;
    recoveryTools: string[];
  };
}

function formatUserContext(data: UserData): string {
  let prompt = `## Current Stats
- Height: ${data.measurements.height} ${data.measurements.heightUnit}
- Weight: ${data.measurements.weight} ${data.measurements.weightUnit}`;

  if (data.measurements.chest)
    prompt += `\n- Chest: ${data.measurements.chest} in`;
  if (data.measurements.waist)
    prompt += `\n- Waist: ${data.measurements.waist} in`;
  if (data.measurements.arms)
    prompt += `\n- Arms: ${data.measurements.arms} in`;
  if (data.measurements.thighs)
    prompt += `\n- Thighs: ${data.measurements.thighs} in`;

  prompt += `\n
## Goal
${data.goal.description}`;
  if (data.goal.targetWeight)
    prompt += `\nTarget weight: ${data.goal.targetWeight} lbs`;

  prompt += `\n
## Activity Level`;
  if (data.activity.sports.length > 0) {
    prompt += `\nSports/Activities:`;
    data.activity.sports.forEach((sport) => {
      let sportLine = `\n- ${sport.name}: ${sport.frequency}`;
      if (sport.preferredDays && sport.preferredDays.length > 0) {
        sportLine += ` (preferred days: ${sport.preferredDays.join(", ")})`;
      }
      prompt += sportLine;
    });
  }
  prompt += `\nAvailable gym sessions per week: ${data.activity.gymSessionsPerWeek}`;
  if (data.activity.targetDeadline)
    prompt += `\nTarget deadline: ${data.activity.targetDeadline}`;

  prompt += `\n
## Experience & Equipment
- Experience level: ${data.experience.level}`;
  if (data.experience.benchPress)
    prompt += `\n- Bench press: ${data.experience.benchPress} lbs`;
  if (data.experience.squat)
    prompt += `\n- Squat: ${data.experience.squat} lbs`;
  if (data.experience.deadlift)
    prompt += `\n- Deadlift: ${data.experience.deadlift} lbs`;
  if (data.experience.equipment.length > 0) {
    prompt += `\nAvailable equipment: ${data.experience.equipment.join(", ")}`;
  }

  prompt += `\n
## Recovery Factors
- Age: ${data.recovery.age}
- Sleep: ${data.recovery.sleepHours} hours/night
- Stress level: ${data.recovery.stressLevel}`;
  if (data.recovery.injuries)
    prompt += `\nInjuries/Limitations: ${data.recovery.injuries}`;
  if (data.recovery.recoveryTools.length > 0) {
    prompt += `\nRecovery tools available: ${data.recovery.recoveryTools.join(", ")}`;
  }

  return prompt;
}

export function buildPhase1UserPrompt(data: UserData): string {
  return `Please analyze the provided physique photos and assess the current physique and goals.

${formatUserContext(data)}

Provide your physique assessment and goal analysis.`;
}

export function buildPhase2UserPrompt(
  phase1: FitnessPhase1Result,
  data: UserData,
  researchContext?: string,
): string {
  let prompt = `Based on the following assessment, create a comprehensive training program.

## Assessment Results

### Current Physique
- Body Type: ${phase1.currentPhysique.bodyType}
- Estimated Body Fat: ${phase1.currentPhysique.estimatedBodyFat}
- Strengths: ${phase1.currentPhysique.strengths.join(", ")}
- Areas to Improve: ${phase1.currentPhysique.areasToImprove.join(", ")}

### Priority Muscle Groups
${Object.entries(phase1.currentPhysique.muscleAssessment)
  .filter(([, v]) => v.priority && v.priority <= 3)
  .sort((a, b) => (a[1].priority || 99) - (b[1].priority || 99))
  .map(
    ([muscle, assessment]) =>
      `- ${muscle}: ${assessment.development} (Priority ${assessment.priority})`,
  )
  .join("\n")}

### Goals
- Target Body Fat: ${phase1.goalAnalysis.targetBodyFat}
- Primary Goals: ${phase1.goalAnalysis.primaryGoals.join(", ")}
- Timeline: ${phase1.goalAnalysis.estimatedTimeline}
- Key Changes: ${phase1.goalAnalysis.keyChangesNeeded.join(", ")}

${formatUserContext(data)}`;

  if (researchContext) {
    prompt += `\n\n## Research Evidence\n${researchContext}`;
  }

  prompt += `\n\nCreate a complete training program addressing these priorities.`;

  return prompt;
}

// Legacy function for backwards compatibility
export function buildFitnessUserPrompt(data: UserData): string {
  return `Please analyze the provided physique photos and create a comprehensive transformation plan based on the following information:

${formatUserContext(data)}

Please provide a detailed analysis and transformation plan following your guidelines.`;
}

// =============================================================================
// JSON Extraction Functions
// =============================================================================

const PHASE1_JSON_START = "<PHASE1_JSON>";
const PHASE1_JSON_END = "</PHASE1_JSON>";

export function extractPhase1Json(text: string): FitnessPhase1Result | null {
  const startIndex = text.indexOf(PHASE1_JSON_START);
  const endIndex = text.indexOf(PHASE1_JSON_END);

  if (startIndex !== -1 && endIndex !== -1) {
    const jsonString = text.substring(
      startIndex + PHASE1_JSON_START.length,
      endIndex,
    );
    try {
      return JSON.parse(jsonString.trim());
    } catch {
      console.error("Failed to parse Phase 1 fitness JSON");
    }
  }

  // Try to find raw JSON object
  const jsonMatch = text.match(
    /\{[\s\S]*"currentPhysique"[\s\S]*"goalAnalysis"[\s\S]*\}/,
  );
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      console.error("Failed to parse Phase 1 fitness JSON from raw match");
    }
  }

  return null;
}

const PHASE2_JSON_START = "<PHASE2_JSON>";
const PHASE2_JSON_END = "</PHASE2_JSON>";

interface Phase2Result {
  trainingProgram: import("@/lib/types/fitness-analysis").TrainingProgram;
  nutrition: import("@/lib/types/fitness-analysis").NutritionPlan;
  weeklySchedule: import("@/lib/types/fitness-analysis").ScheduleDay[];
  recovery: import("@/lib/types/fitness-analysis").RecoveryPlan;
  summary: string;
}

export function extractPhase2Json(text: string): Phase2Result | null {
  const startIndex = text.indexOf(PHASE2_JSON_START);
  const endIndex = text.indexOf(PHASE2_JSON_END);

  if (startIndex !== -1 && endIndex !== -1) {
    const jsonString = text.substring(
      startIndex + PHASE2_JSON_START.length,
      endIndex,
    );
    try {
      return JSON.parse(jsonString.trim());
    } catch {
      console.error("Failed to parse Phase 2 fitness JSON");
    }
  }

  // Try to find raw JSON object
  const jsonMatch = text.match(
    /\{[\s\S]*"trainingProgram"[\s\S]*"nutrition"[\s\S]*"weeklySchedule"[\s\S]*\}/,
  );
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      console.error("Failed to parse Phase 2 fitness JSON from raw match");
    }
  }

  return null;
}

// Format research context for Phase 2 - organized by category with IDs
export function formatResearchContext(
  sources: import("@/lib/types/fitness-analysis").FitnessResearchSource[],
): string {
  if (!sources || sources.length === 0) {
    return "";
  }

  // Group sources by category
  const categories = {
    hypertrophy: sources.filter((s) => s.category === "hypertrophy"),
    bodyComp: sources.filter((s) => s.category === "bodyComp"),
    sport: sources.filter((s) => s.category === "sport"),
    recovery: sources.filter((s) => s.category === "recovery"),
  };

  const categoryLabels: Record<string, string> = {
    hypertrophy: "Muscle Hypertrophy Research",
    bodyComp: "Body Composition Research",
    sport: "Sport-Specific Research",
    recovery: "Recovery Research",
  };

  let context =
    "## Research Sources (Use these IDs in sourceIds for exercises)\n\n";

  for (const [category, categorySources] of Object.entries(categories)) {
    if (categorySources.length === 0) continue;

    context += `### ${categoryLabels[category]}\n\n`;
    categorySources.forEach((source) => {
      context += `**[${source.id}]** ${source.title}\n`;
      if (source.authors || source.journal) {
        context += `   Citation: ${source.authors || ""}${source.authors && source.journal ? " — " : ""}${source.journal || ""}\n`;
      }
      if (source.keyFinding) {
        context += `   Key Finding: ${source.keyFinding}\n`;
      }
      context += `   Relevance: ${source.relevance}\n`;
      if (source.year) {
        context += `   Year: ${source.year}\n`;
      }
      context += "\n";
    });
  }

  context += `\n**IMPORTANT**: Reference these source IDs in the "sourceIds" array for each exercise.\n`;

  return context;
}
