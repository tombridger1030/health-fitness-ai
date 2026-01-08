/**
 * Sport Category Mapping System
 *
 * Maps user sports to categories for:
 * 1. Better academic search queries
 * 2. Paper relevance filtering
 * 3. Sport-specific exercise extraction
 */

export type SportCategory =
  | "combat_sports"
  | "endurance"
  | "team_sports"
  | "strength"
  | "general";

export interface SportCategoryConfig {
  sports: string[];
  synonyms: string[];
  keywords: string[];
  relatedTerms: string[];
}

/**
 * Sport Category Definitions
 * Used for query building and relevance filtering
 */
export const SPORT_CATEGORIES: Record<SportCategory, SportCategoryConfig> = {
  combat_sports: {
    sports: [
      "bjj",
      "brazilian jiu-jitsu",
      "jiu-jitsu",
      "mma",
      "mixed martial arts",
      "wrestling",
      "judo",
      "boxing",
      "muay thai",
      "kickboxing",
      "karate",
      "taekwondo",
    ],
    synonyms: [
      "martial arts",
      "combat sports",
      "grappling",
      "fighting",
      "combat athlete",
    ],
    keywords: [
      "strength",
      "conditioning",
      "injury prevention",
      "grip strength",
      "explosive power",
    ],
    relatedTerms: [
      "grappling",
      "submission",
      "takedown",
      "ground control",
      "striking",
      "clinch",
    ],
  },

  endurance: {
    sports: [
      "running",
      "marathon",
      "cycling",
      "swimming",
      "triathlon",
      "cross country",
      "track",
      "rowing",
    ],
    synonyms: [
      "aerobic",
      "cardiovascular",
      "endurance",
      "distance",
      "long distance",
    ],
    keywords: [
      "vo2max",
      "lactate threshold",
      "pacing",
      "aerobic capacity",
      "endurance performance",
    ],
    relatedTerms: [
      "cardio",
      "stamina",
      "fatigue resistance",
      "metabolic efficiency",
    ],
  },

  team_sports: {
    sports: [
      "soccer",
      "football",
      "basketball",
      "hockey",
      "volleyball",
      "rugby",
      "lacrosse",
      "baseball",
      "softball",
      "cricket",
      "tennis",
      "badminton",
    ],
    synonyms: ["team sport", "ball sport", "field sport", "court sport"],
    keywords: [
      "agility",
      "power",
      "sprint",
      "change of direction",
      "acceleration",
    ],
    relatedTerms: [
      "reactive ability",
      "sport-specific skill",
      "game performance",
      "athletic performance",
    ],
  },

  strength: {
    sports: [
      "powerlifting",
      "weightlifting",
      "olympic lifting",
      "strongman",
      "bodybuilding",
      "crossfit",
    ],
    synonyms: [
      "resistance training",
      "strength sport",
      "weight training",
      "strength athlete",
    ],
    keywords: [
      "1rm",
      "periodization",
      "peaking",
      "maximal strength",
      "hypertrophy",
    ],
    relatedTerms: [
      "progressive overload",
      "volume",
      "intensity",
      "competition prep",
    ],
  },

  general: {
    sports: [],
    synonyms: ["fitness", "exercise", "training", "physical activity"],
    keywords: ["health", "wellness", "general fitness", "functional fitness"],
    relatedTerms: ["movement", "physical performance", "body composition"],
  },
};

/**
 * Exercise patterns by sport category
 * Used for extracting relevant exercises from research papers
 */
export const SPORT_EXERCISE_PATTERNS: Record<SportCategory, string[]> = {
  combat_sports: [
    // Grappling-specific
    "turkish get-up",
    "kettlebell swing",
    "farmer carry",
    "farmer's carry",
    "grip strength",
    "dead hang",
    "wrist curl",
    "towel pull-up",
    // Rotational power
    "medicine ball throw",
    "landmine rotation",
    "landmine press",
    "cable woodchop",
    "rotational throw",
    // Explosive hip/core
    "hip thrust",
    "glute bridge",
    "box jump",
    "broad jump",
    "power clean",
    "hang clean",
    // Isometric/stability
    "plank",
    "hollow body hold",
    "wall sit",
    "isometric hold",
    // Neck/injury prevention
    "neck curl",
    "neck extension",
    "wrestler bridge",
    "face pull",
    "band pull-apart",
    // Conditioning
    "sprawl",
    "burpee",
    "battle rope",
  ],

  endurance: [
    "tempo run",
    "interval training",
    "hill repeats",
    "fartlek",
    "cycling",
    "swimming",
    "rowing",
    "steady state",
    "threshold training",
    "aerobic base",
    "zone 2 training",
  ],

  team_sports: [
    "lateral lunge",
    "box jump",
    "agility ladder",
    "sprint",
    "shuttle run",
    "change of direction",
    "plyometric",
    "depth jump",
    "single leg hop",
    "reactive agility",
    "acceleration drill",
    "deceleration drill",
  ],

  strength: [
    "squat",
    "deadlift",
    "bench press",
    "overhead press",
    "competition lift",
    "pause squat",
    "deficit deadlift",
    "block pull",
    "snatch",
    "clean and jerk",
    "front squat",
    "low bar squat",
    "high bar squat",
    "sumo deadlift",
    "conventional deadlift",
  ],

  general: [],
};

/**
 * Base exercise patterns (always included regardless of sport)
 */
export const BASE_EXERCISE_PATTERNS: string[] = [
  "squat",
  "deadlift",
  "bench press",
  "overhead press",
  "row",
  "pull-up",
  "lat pulldown",
  "hip thrust",
  "lunge",
  "dumbbell press",
  "incline press",
  "cable fly",
  "dip",
  "chin-up",
  "barbell curl",
  "tricep extension",
  "leg press",
  "leg curl",
  "leg extension",
  "calf raise",
];

/**
 * Sports that should be EXCLUDED when filtering papers for a given category
 * Used in Stage 1 sport filter to reject irrelevant papers
 */
export const EXCLUDED_SPORTS_BY_CATEGORY: Record<SportCategory, string[]> = {
  combat_sports: [
    "softball",
    "baseball",
    "basketball",
    "soccer",
    "football",
    "volleyball",
    "tennis",
    "golf",
    "cricket",
    "hockey",
    "skiing",
    "gymnastics",
  ],
  endurance: [
    "softball",
    "baseball",
    "golf",
    "bowling",
    "cricket",
    "weightlifting",
    "powerlifting",
  ],
  team_sports: [
    "marathon",
    "powerlifting",
    "weightlifting",
    "strongman",
    "bodybuilding",
  ],
  strength: [
    "softball",
    "baseball",
    "basketball",
    "soccer",
    "marathon",
    "triathlon",
    "tennis",
  ],
  general: [], // No exclusions for general fitness
};

/**
 * Get the sport category for a given sport name
 */
export function getSportCategory(sportName: string): SportCategory {
  const normalized = sportName.toLowerCase().trim();

  for (const [category, config] of Object.entries(SPORT_CATEGORIES)) {
    if (
      config.sports.some(
        (s) => normalized.includes(s) || s.includes(normalized),
      )
    ) {
      return category as SportCategory;
    }
  }

  return "general";
}

/**
 * Get all exercise patterns for a sport (category-specific + base)
 */
export function getExercisePatternsForSport(sportName: string): string[] {
  const category = getSportCategory(sportName);
  const categoryPatterns = SPORT_EXERCISE_PATTERNS[category] || [];
  return [...new Set([...categoryPatterns, ...BASE_EXERCISE_PATTERNS])];
}

/**
 * Build a regex pattern for exercise matching
 */
export function buildExerciseRegex(sportName: string): RegExp {
  const patterns = getExercisePatternsForSport(sportName);
  // Escape special regex characters and join with OR
  const escapedPatterns = patterns.map((p) =>
    p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  );
  return new RegExp(`(?:${escapedPatterns.join("|")})`, "gi");
}

/**
 * Check if a paper title/abstract mentions an excluded sport
 * Returns true if the paper should be EXCLUDED
 */
export function shouldExcludePaper(
  text: string,
  userSportCategory: SportCategory,
): boolean {
  const normalized = text.toLowerCase();
  const excludedSports = EXCLUDED_SPORTS_BY_CATEGORY[userSportCategory] || [];

  for (const sport of excludedSports) {
    // Check for whole word matches to avoid false positives
    const regex = new RegExp(`\\b${sport}\\b`, "i");
    if (regex.test(normalized)) {
      return true;
    }
  }

  return false;
}

/**
 * Check if a paper is relevant to the user's sport category
 * Returns relevance score 0-1
 */
export function getSportRelevanceScore(
  text: string,
  userSports: string[],
): number {
  if (!text || userSports.length === 0) return 0.3; // Generic fitness paper

  const normalized = text.toLowerCase();
  const primarySport = userSports[0];
  const category = getSportCategory(primarySport);
  const config = SPORT_CATEGORIES[category];

  // Check for exact sport match
  for (const sport of userSports) {
    if (normalized.includes(sport.toLowerCase())) {
      return 1.0; // Exact match
    }
  }

  // Check for category sports
  for (const sport of config.sports) {
    if (normalized.includes(sport)) {
      return 0.8; // Same category sport (e.g., MMA paper for BJJ user)
    }
  }

  // Check for synonyms
  for (const synonym of config.synonyms) {
    if (normalized.includes(synonym)) {
      return 0.6; // Synonym match (e.g., "martial arts" for BJJ user)
    }
  }

  // Check for related terms
  for (const term of config.relatedTerms) {
    if (normalized.includes(term)) {
      return 0.4; // Related term match
    }
  }

  // Generic fitness paper (no sport mentioned)
  const hasSportMention = Object.values(SPORT_CATEGORIES)
    .flatMap((c) => c.sports)
    .some((s) => normalized.includes(s));

  return hasSportMention ? 0.1 : 0.3; // If mentions OTHER sport, lower score
}
