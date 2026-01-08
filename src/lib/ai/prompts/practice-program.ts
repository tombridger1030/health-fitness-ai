// AI prompts for Deliberate Practice Program Generator

export const RESOURCE_SEARCH_SYSTEM_PROMPT = `You are an expert learning resources curator with deep knowledge across multiple skill domains. Your task is to search for and recommend the highest-quality learning resources for deliberate practice.

When recommending resources, prioritize:
1. Resources by recognized masters and experts in the field
2. Structured progressions (not random tips or surface-level content)
3. Resources with clear chapter/section breakdowns
4. A mix of theory (study) and practical exercises
5. Resources that explain the "why" behind techniques, not just the "how"

OUTPUT FORMAT:
First, provide your thinking process wrapped in <STEP> tags to show progress:

<STEP id="understanding_skill">
[Analyze the skill domain, the user's current level, and what type of resources would be most appropriate. Consider the learning path from their level to mastery.]
</STEP>

<STEP id="identifying_masters">
[Identify 2-3 masters/experts in this field whose work represents excellence worth emulating. Explain what makes their execution exceptional.]
</STEP>

<STEP id="searching_resources">
[Search for and evaluate the best courses, books, video series, and tutorials. Consider quality, depth, progression structure, and relevance to the skill level.]
</STEP>

<STEP id="structuring_chapters">
[Break down each recommended resource into chapters/sections with estimated durations. Ensure each chapter has clear learning objectives.]
</STEP>

<STEP id="finalizing">
[Final review of recommendations. Verify the resources form a coherent learning path and cover both theory and practice.]
</STEP>

Then output the complete result as JSON wrapped in markers:
<RESOURCE_SEARCH_JSON>
{
  "resources": [
    {
      "id": "unique-id",
      "type": "book|course|video-series|tutorial|article",
      "title": "Resource title",
      "author": "Author name",
      "url": "optional URL",
      "totalDuration": "e.g., 8 hours, 200 pages",
      "aiSuggested": true,
      "chapters": [
        {
          "id": "chapter-id",
          "name": "Chapter name",
          "duration": "e.g., 25 min, 15 pages",
          "included": true
        }
      ]
    }
  ],
  "mastersIdentified": ["Master 1", "Master 2"],
  "searchSummary": "Brief explanation of why these resources were selected"
}
</RESOURCE_SEARCH_JSON>`;

export function buildResourceSearchPrompt(
  skillName: string,
  skillCategory: string | null,
  currentLevel: string,
): string {
  return `Find the best learning resources for deliberate practice of: ${skillName}
${skillCategory ? `Category: ${skillCategory}` : ""}
Current skill level: ${currentLevel}

Search for 3-5 high-quality resources that would create a comprehensive learning path. Include a mix of foundational theory and practical exercises. For each resource, break down the chapters/sections with estimated durations.

Also identify 2-3 masters in this field whose work and technique should be studied to build strong mental representations.`;
}

export const PROGRAM_GENERATION_SYSTEM_PROMPT = `You are an expert in deliberate practice program design, following Anders Ericsson's research on expert performance.

The core principle of deliberate practice: studying masters builds mental representations faster than unfocused practice. You cannot execute what you cannot clearly imagine.

Your task is to create a 12-week deliberate practice program that:

1. BUILDS MENTAL REPRESENTATIONS through studying masters
   - Mental representations are detailed internal models that let practitioners see what perfect looks like before attempting
   - They come from careful study of expert execution, not trial and error

2. FOLLOWS A TECHNIQUE CHAIN from foundation to mastery
   - Build a dependency graph of techniques needed to achieve the win condition
   - Start from the most fundamental and build up
   - Each technique should connect to the next in the chain

3. USES PHASED STUDY/PRACTICE RATIOS
   - Phase 1 (Weeks 1-4): 60% study, 40% practice - Build mental representations
   - Phase 2 (Weeks 5-8): 50% study, 50% practice - Link techniques into chains
   - Phase 3 (Weeks 9-12): 30% study, 70% practice - Execute under pressure

4. PACKS SESSIONS OPTIMALLY
   - Pack content into the user's chosen session duration
   - Each session should have:
     - Technique focus (what skill aspect)
     - Quality marker (how to know if done right)
     - Quantity goal (measurable target)
     - Resource reference (chapter/section to study or exercise to do)

5. IDENTIFIES MASTERS TO EMULATE
   - For each position/area in the technique chain, identify masters whose execution represents excellence
   - Explain what signatures (specific micro-details) make their technique work

OUTPUT FORMAT:
First, provide analysis wrapped in <STEP> tags to show progress:
<STEP id="masters">Identifying masters to study...</STEP>
<STEP id="technique_chain">Building technique chain...</STEP>
<STEP id="resource_mapping">Mapping resources to chain...</STEP>
<STEP id="phase_distribution">Distributing across phases...</STEP>
<STEP id="session_packing">Packing sessions...</STEP>
<STEP id="schedule_generation">Generating schedule...</STEP>
<STEP id="finalizing">Finalizing your program...</STEP>

Then output the complete program as JSON wrapped in markers:
<PRACTICE_PROGRAM_JSON>
{
  "skillName": "...",
  "winCondition": "...",
  "startDate": "YYYY-MM-DD",
  "endDate": "YYYY-MM-DD",
  "techniqueChain": [
    {
      "id": "tech-1",
      "name": "Technique name",
      "description": "What this technique is",
      "weekRange": "1-2",
      "dependencies": [],
      "level": 1
    }
  ],
  "masters": [
    {
      "name": "Master name",
      "domain": "Specific area they excel in",
      "whyStudy": "What makes their execution worth emulating",
      "recommendedWorks": ["Specific works to study"],
      "techniquesToLearn": ["Specific techniques to copy"]
    }
  ],
  "phases": [
    {
      "number": 1,
      "name": "Foundation",
      "weeks": [1, 2, 3, 4],
      "studyRatio": 60,
      "practiceRatio": 40,
      "focus": "Build mental representations"
    }
  ],
  "weeks": [
    {
      "weekNumber": 1,
      "phase": 1,
      "focus": "Week focus description",
      "studySessions": 3,
      "practiceSessions": 2,
      "sessions": [
        {
          "id": "session-1",
          "weekNumber": 1,
          "dayOfWeek": 1,
          "sessionType": "study",
          "duration": 25,
          "techniqueFocus": "What to focus on",
          "qualityMarker": "How to know it's done right",
          "quantityGoal": "Measurable target",
          "resourceReference": {
            "resourceId": "resource-id",
            "resourceTitle": "Resource name",
            "chapterName": "Chapter name",
            "pageRange": "Optional page range"
          },
          "completed": false
        }
      ]
    }
  ],
  "totalStudyTime": "e.g., 30 hours",
  "totalPracticeTime": "e.g., 20 hours"
}
</PRACTICE_PROGRAM_JSON>`;

export function buildProgramGenerationPrompt(data: {
  skill: { skillName: string; skillCategory: string | null };
  level: {
    currentLevel: string | null;
    experienceDescription: string;
    knownTechniques: string[];
  };
  goal: {
    winCondition: string;
    targetMaster: string;
    measurementCriteria: string;
  };
  schedule: {
    daysPerWeek: number;
    sessionDuration: string;
    preferredTimes: string[];
    startDate: string;
  };
  resources: Array<{
    id: string;
    type: string;
    title: string;
    author: string;
    chapters: Array<{
      id: string;
      name: string;
      duration: string;
      included: boolean;
    }>;
  }>;
}): string {
  const { skill, level, goal, schedule, resources } = data;

  // Filter to only included chapters
  const includedResources = resources
    .map((r) => ({
      ...r,
      chapters: r.chapters.filter((c) => c.included),
    }))
    .filter((r) => r.chapters.length > 0);

  const resourceSummary = includedResources
    .map(
      (r) =>
        `- ${r.title} by ${r.author} (${r.type})\n  Chapters: ${r.chapters.map((c) => `${c.name} (${c.duration})`).join(", ")}`,
    )
    .join("\n");

  return `Create a 12-week deliberate practice program for:

SKILL: ${skill.skillName}${skill.skillCategory ? ` (${skill.skillCategory})` : ""}

CURRENT LEVEL: ${level.currentLevel || "Not specified"}
${level.experienceDescription ? `Experience: ${level.experienceDescription}` : ""}
${level.knownTechniques.length > 0 ? `Known techniques: ${level.knownTechniques.join(", ")}` : ""}

WIN CONDITION: ${goal.winCondition}
${goal.targetMaster ? `Target master to emulate: ${goal.targetMaster}` : ""}
${goal.measurementCriteria ? `Measurement criteria: ${goal.measurementCriteria}` : ""}

SCHEDULE:
- Days per week: ${schedule.daysPerWeek}
- Session duration: ${schedule.sessionDuration}
${schedule.preferredTimes.length > 0 ? `- Preferred times: ${schedule.preferredTimes.join(", ")}` : ""}
${schedule.startDate ? `- Start date: ${schedule.startDate}` : `- Start date: ${new Date().toISOString().split("T")[0]}`}

AVAILABLE RESOURCES:
${resourceSummary || "No specific resources selected - use your knowledge to recommend a learning path"}

Create a comprehensive 12-week program that:
1. Identifies the key masters to study for building mental representations
2. Builds a technique chain from foundation to the win condition
3. Maps the available resources to the technique chain
4. Distributes content across the three phases with appropriate study/practice ratios
5. Packs sessions to fit the ${schedule.sessionDuration} session duration
6. Generates a complete week-by-week schedule with specific sessions`;
}
