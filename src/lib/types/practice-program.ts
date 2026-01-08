// Types for Deliberate Practice Program Generator

// Skill Categories
export type SkillCategory =
  | "music"
  | "martial-arts"
  | "visual-arts"
  | "writing"
  | "sports"
  | "programming"
  | "languages"
  | "other";

// Skill Levels
export type SkillLevel =
  | "complete-beginner"
  | "some-experience"
  | "intermediate"
  | "advanced";

// Session Duration Options
export type SessionDuration = "15min" | "25min" | "45min" | "60min";

// Time Preferences
export type TimePreference = "morning" | "afternoon" | "evening" | "flexible";

// Resource Types
export type ResourceType =
  | "book"
  | "course"
  | "video-series"
  | "tutorial"
  | "article";

// Session Types
export type SessionType = "study" | "practice" | "review" | "test";

// Labels for display
export const SKILL_CATEGORY_LABELS: Record<SkillCategory, string> = {
  music: "Music",
  "martial-arts": "Martial Arts",
  "visual-arts": "Visual Arts",
  writing: "Writing",
  sports: "Sports",
  programming: "Programming",
  languages: "Languages",
  other: "Other",
};

export const SKILL_LEVEL_LABELS: Record<
  SkillLevel,
  { label: string; description: string }
> = {
  "complete-beginner": {
    label: "Complete Beginner",
    description: "No prior experience with this skill",
  },
  "some-experience": {
    label: "Some Experience",
    description: "Tried it a few times, know the basics",
  },
  intermediate: {
    label: "Intermediate",
    description: "Solid foundation, looking to advance",
  },
  advanced: {
    label: "Advanced",
    description: "High competency, refining specific areas",
  },
};

export const SESSION_DURATION_LABELS: Record<SessionDuration, string> = {
  "15min": "15 minutes",
  "25min": "25 minutes",
  "45min": "45 minutes",
  "60min": "60 minutes",
};

export const TIME_PREFERENCE_LABELS: Record<TimePreference, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
  flexible: "Flexible",
};

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  book: "Book",
  course: "Course",
  "video-series": "Video Series",
  tutorial: "Tutorial",
  article: "Article",
};

// Chapter within Resource
export interface Chapter {
  id: string;
  name: string;
  duration: string;
  included: boolean;
}

// Learning Resource
export interface Resource {
  id: string;
  type: ResourceType;
  title: string;
  author: string;
  url?: string;
  totalDuration: string;
  aiSuggested: boolean;
  chapters: Chapter[];
}

// Technique in Chain
export interface TechniqueNode {
  id: string;
  name: string;
  description: string;
  weekRange: string;
  dependencies: string[];
  level: number;
}

// Individual Session
export interface Session {
  id: string;
  weekNumber: number;
  dayOfWeek: number;
  sessionType: SessionType;
  duration: number;
  techniqueFocus: string;
  qualityMarker: string;
  quantityGoal: string;
  resourceReference: {
    resourceId: string;
    resourceTitle: string;
    chapterName: string;
    pageRange?: string;
  };
  completed: boolean;
}

// Week Structure
export interface Week {
  weekNumber: number;
  phase: 1 | 2 | 3;
  focus: string;
  studySessions: number;
  practiceSessions: number;
  sessions: Session[];
}

// Phase Configuration
export interface Phase {
  number: 1 | 2 | 3;
  name: string;
  weeks: number[];
  studyRatio: number;
  practiceRatio: number;
  focus: string;
}

// Master Recommendation
export interface Master {
  name: string;
  domain: string;
  whyStudy: string;
  recommendedWorks: string[];
  techniquesToLearn: string[];
}

// Complete Program
export interface PracticeProgram {
  skillName: string;
  winCondition: string;
  startDate: string;
  endDate: string;
  techniqueChain: TechniqueNode[];
  masters: Master[];
  phases: Phase[];
  weeks: Week[];
  totalStudyTime: string;
  totalPracticeTime: string;
}

// Wizard Data Structure
export interface SkillInfo {
  skillName: string;
  skillCategory: SkillCategory | null;
}

export interface LevelInfo {
  currentLevel: SkillLevel | null;
  experienceDescription: string;
  knownTechniques: string[];
}

export interface GoalInfo {
  winCondition: string;
  targetMaster: string;
  measurementCriteria: string;
}

export interface ScheduleInfo {
  daysPerWeek: number;
  sessionDuration: SessionDuration;
  preferredTimes: TimePreference[];
  startDate: string;
}

// Resource search result from API
export interface ResourceSearchResult {
  resources: Resource[];
  mastersIdentified: string[];
  searchSummary: string;
}

// Analysis step types for progress display
export type PracticeAnalysisStepId =
  | "masters"
  | "technique_chain"
  | "resource_mapping"
  | "phase_distribution"
  | "session_packing"
  | "schedule_generation"
  | "finalizing";

export interface PracticeAnalysisStep {
  stepId: PracticeAnalysisStepId;
  status: "pending" | "in_progress" | "complete";
  title: string;
  insight: string;
}

export const PRACTICE_ANALYSIS_STEP_TITLES: Record<
  PracticeAnalysisStepId,
  string
> = {
  masters: "Identifying masters to study",
  technique_chain: "Building technique chain",
  resource_mapping: "Mapping resources to chain",
  phase_distribution: "Distributing across phases",
  session_packing: "Packing sessions",
  schedule_generation: "Generating schedule",
  finalizing: "Finalizing your program",
};

export const PRACTICE_ANALYSIS_STEP_ORDER: PracticeAnalysisStepId[] = [
  "masters",
  "technique_chain",
  "resource_mapping",
  "phase_distribution",
  "session_packing",
  "schedule_generation",
  "finalizing",
];

// Step markers for streaming
export const PRACTICE_STEP_START_REGEX = /<STEP id="(\w+)">/g;
export const PRACTICE_STEP_END_MARKER = "</STEP>";

// Parse analysis steps from streaming text
export function parsePracticeAnalysisSteps(
  text: string,
): PracticeAnalysisStep[] {
  const steps: PracticeAnalysisStep[] = [];
  const stepPattern = /<STEP id="(\w+)">([\s\S]*?)(?:<\/STEP>|$)/g;

  let match;
  while ((match = stepPattern.exec(text)) !== null) {
    const stepId = match[1] as PracticeAnalysisStepId;
    const insight = match[2].trim();
    const isComplete = text.includes(
      `</STEP>`,
      match.index + match[0].length - 10,
    );

    if (PRACTICE_ANALYSIS_STEP_ORDER.includes(stepId)) {
      steps.push({
        stepId,
        status: isComplete ? "complete" : "in_progress",
        title: PRACTICE_ANALYSIS_STEP_TITLES[stepId],
        insight,
      });
    }
  }

  return steps;
}

// Get all steps with their current status
export function getAllPracticeStepsWithStatus(
  parsedSteps: PracticeAnalysisStep[],
): PracticeAnalysisStep[] {
  const parsedIds = new Set(parsedSteps.map((s) => s.stepId));
  const lastParsedIndex =
    parsedSteps.length > 0
      ? PRACTICE_ANALYSIS_STEP_ORDER.indexOf(
          parsedSteps[parsedSteps.length - 1].stepId,
        )
      : -1;

  return PRACTICE_ANALYSIS_STEP_ORDER.map((stepId, index) => {
    const parsed = parsedSteps.find((s) => s.stepId === stepId);
    if (parsed) return parsed;

    return {
      stepId,
      status: index <= lastParsedIndex ? "complete" : "pending",
      title: PRACTICE_ANALYSIS_STEP_TITLES[stepId],
      insight: "",
    } as PracticeAnalysisStep;
  });
}

// JSON markers for parsing streamed response
export const PRACTICE_JSON_START_MARKER = "<PRACTICE_PROGRAM_JSON>";
export const PRACTICE_JSON_END_MARKER = "</PRACTICE_PROGRAM_JSON>";

// Helper to extract JSON from streamed response
export function extractProgramJson(text: string): PracticeProgram | null {
  // Try primary markers first
  let startIndex = text.indexOf(PRACTICE_JSON_START_MARKER);
  let endIndex = text.indexOf(PRACTICE_JSON_END_MARKER);

  if (startIndex !== -1 && endIndex !== -1) {
    const jsonString = text.substring(
      startIndex + PRACTICE_JSON_START_MARKER.length,
      endIndex,
    );
    try {
      return JSON.parse(jsonString.trim());
    } catch {
      console.error(
        "Failed to parse practice program JSON with primary markers",
      );
    }
  }

  // Try alternative markers (json code block)
  const jsonBlockMatch = text.match(/```json\s*([\s\S]*?)```/);
  if (jsonBlockMatch) {
    try {
      return JSON.parse(jsonBlockMatch[1].trim());
    } catch {
      console.error(
        "Failed to parse practice program JSON with code block markers",
      );
    }
  }

  // Try to find any JSON object in the text
  const jsonObjectMatch = text.match(/\{[\s\S]*"skillName"[\s\S]*\}/);
  if (jsonObjectMatch) {
    try {
      return JSON.parse(jsonObjectMatch[0]);
    } catch {
      console.error("Failed to parse practice program JSON from raw match");
    }
  }

  return null;
}

// Helper to get readable text (before JSON block)
export function extractPracticeReadableText(text: string): string {
  // Try primary marker
  let startIndex = text.indexOf(PRACTICE_JSON_START_MARKER);
  if (startIndex !== -1) {
    return text.substring(0, startIndex).trim();
  }

  // Try json code block
  startIndex = text.indexOf("```json");
  if (startIndex !== -1) {
    return text.substring(0, startIndex).trim();
  }

  // Try finding JSON object start
  const jsonStart = text.search(/\{\s*"skillName"/);
  if (jsonStart !== -1) {
    return text.substring(0, jsonStart).trim();
  }

  return text;
}

// Default phase configuration
export const DEFAULT_PHASES: Phase[] = [
  {
    number: 1,
    name: "Foundation",
    weeks: [1, 2, 3, 4],
    studyRatio: 60,
    practiceRatio: 40,
    focus: "Build mental representations through studying masters",
  },
  {
    number: 2,
    name: "Connection",
    weeks: [5, 6, 7, 8],
    studyRatio: 50,
    practiceRatio: 50,
    focus: "Link techniques into fluid chains",
  },
  {
    number: 3,
    name: "Pressure Testing",
    weeks: [9, 10, 11, 12],
    studyRatio: 30,
    practiceRatio: 70,
    focus: "Execute under competition conditions",
  },
];

// ============================================
// Resource Search Streaming Types
// ============================================

// Step IDs for resource search streaming
export type ResourceSearchStepId =
  | "understanding_skill"
  | "identifying_masters"
  | "searching_resources"
  | "structuring_chapters"
  | "finalizing";

export interface ResourceSearchStep {
  stepId: ResourceSearchStepId;
  status: "pending" | "in_progress" | "complete";
  title: string;
  insight: string;
}

export const RESOURCE_SEARCH_STEP_TITLES: Record<ResourceSearchStepId, string> =
  {
    understanding_skill: "Understanding skill domain",
    identifying_masters: "Identifying masters in the field",
    searching_resources: "Curating learning resources",
    structuring_chapters: "Structuring chapter breakdowns",
    finalizing: "Finalizing recommendations",
  };

export const RESOURCE_SEARCH_STEP_ORDER: ResourceSearchStepId[] = [
  "understanding_skill",
  "identifying_masters",
  "searching_resources",
  "structuring_chapters",
  "finalizing",
];

// JSON markers for resource search
export const RESOURCE_SEARCH_JSON_START = "<RESOURCE_SEARCH_JSON>";
export const RESOURCE_SEARCH_JSON_END = "</RESOURCE_SEARCH_JSON>";

// Parse resource search steps from streaming text
export function parseResourceSearchSteps(text: string): ResourceSearchStep[] {
  const steps: ResourceSearchStep[] = [];
  const stepPattern = /<STEP id="(\w+)">([\s\S]*?)(?:<\/STEP>|$)/g;

  let match;
  while ((match = stepPattern.exec(text)) !== null) {
    const stepId = match[1] as ResourceSearchStepId;
    const insight = match[2].trim();
    const isComplete = text.includes(
      `</STEP>`,
      match.index + match[0].length - 10,
    );

    if (RESOURCE_SEARCH_STEP_ORDER.includes(stepId)) {
      steps.push({
        stepId,
        status: isComplete ? "complete" : "in_progress",
        title: RESOURCE_SEARCH_STEP_TITLES[stepId],
        insight,
      });
    }
  }

  return steps;
}

// Get all resource search steps with their current status
export function getAllResourceSearchStepsWithStatus(
  parsedSteps: ResourceSearchStep[],
): ResourceSearchStep[] {
  const lastParsedIndex =
    parsedSteps.length > 0
      ? RESOURCE_SEARCH_STEP_ORDER.indexOf(
          parsedSteps[parsedSteps.length - 1].stepId,
        )
      : -1;

  return RESOURCE_SEARCH_STEP_ORDER.map((stepId, index) => {
    const parsed = parsedSteps.find((s) => s.stepId === stepId);
    if (parsed) return parsed;

    return {
      stepId,
      status: index <= lastParsedIndex ? "complete" : "pending",
      title: RESOURCE_SEARCH_STEP_TITLES[stepId],
      insight: "",
    } as ResourceSearchStep;
  });
}

// Extract resource search JSON from streamed response
export function extractResourceSearchJson(
  text: string,
): ResourceSearchResult | null {
  // Try primary markers first
  const startIndex = text.indexOf(RESOURCE_SEARCH_JSON_START);
  const endIndex = text.indexOf(RESOURCE_SEARCH_JSON_END);

  if (startIndex !== -1 && endIndex !== -1) {
    const jsonString = text.substring(
      startIndex + RESOURCE_SEARCH_JSON_START.length,
      endIndex,
    );
    try {
      return JSON.parse(jsonString.trim());
    } catch {
      console.error(
        "Failed to parse resource search JSON with primary markers",
      );
    }
  }

  // Try alternative markers (json code block)
  const jsonBlockMatch = text.match(/```json\s*([\s\S]*?)```/);
  if (jsonBlockMatch) {
    try {
      return JSON.parse(jsonBlockMatch[1].trim());
    } catch {
      console.error("Failed to parse resource search JSON with code block");
    }
  }

  // Try to find any JSON object with resources array
  const jsonObjectMatch = text.match(/\{[\s\S]*"resources"[\s\S]*\}/);
  if (jsonObjectMatch) {
    try {
      return JSON.parse(jsonObjectMatch[0]);
    } catch {
      console.error("Failed to parse resource search JSON from raw match");
    }
  }

  return null;
}
