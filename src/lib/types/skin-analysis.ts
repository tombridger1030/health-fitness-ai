// Structured output types for skin analysis

// Questionnaire types for intake form
export type ConditionName =
  | "acne"
  | "hyperpigmentation"
  | "rosacea"
  | "eczema"
  | "aging"
  | "dehydration"
  | "oiliness"
  | "dryness"
  | "sensitivity"
  // Glass skin metrics (products can target these)
  | "luminosity"
  | "texture"
  | "hydration";

// Condition subtype definitions for type-based confirmation
export type AcneType =
  | "blackheads"
  | "whiteheads"
  | "papules"
  | "pustules"
  | "nodules"
  | "cysts";

// Acne subtype classification for treatment matching
export type AcneSubtype = "comedonal" | "inflammatory" | "severe";

export interface AcneSubtypeClassification {
  comedonal: boolean; // blackheads, whiteheads
  inflammatory: boolean; // papules, pustules
  severe: boolean; // nodules, cysts → recommend dermatologist
}

export interface AcneDetails {
  /** Specific lesion types detected in photos */
  detectedLesions: AcneType[];
  /** Classification by treatment mechanism */
  classification: AcneSubtypeClassification;
  /** Primary subtype for treatment prioritization */
  dominantSubtype: AcneSubtype;
  /** Confidence in lesion detection */
  detectionConfidence: "low" | "medium" | "high";
  /** Recommend dermatologist referral (true if severe acne detected) */
  dermatologistReferral?: boolean;
}

export type RosaceaType =
  | "erythematotelangiectatic"
  | "papulopustular"
  | "phymatous"
  | "ocular";

export type HyperpigmentationType = "pih" | "melasma" | "sunspots" | "freckles";

export type EczemaType = "facial" | "flexural" | "hand" | "discoid";

// Union of all condition subtypes
export type ConditionSubtype =
  | AcneType
  | RosaceaType
  | HyperpigmentationType
  | EczemaType;

export interface DetectedCondition {
  name: ConditionName;
  confidence: "low" | "medium" | "high";
  estimatedSeverity?: 1 | 2 | 3 | 4;
}

export interface QuickDetectionResult {
  detectedConditions: DetectedCondition[];
  skinTypeGuess: "oily" | "dry" | "combination" | "normal" | "sensitive";
}

export type DurationOption =
  | "less_than_1_month"
  | "1_to_6_months"
  | "6_to_12_months"
  | "1_to_2_years"
  | "more_than_2_years";

export type HairProductUsage = "none" | "occasional" | "daily";

export type LifestyleFactor =
  | "high_stress"
  | "poor_sleep"
  | "high_sugar_diet"
  | "dairy"
  | "smoking";

export type PhysicalActivity =
  | "bjj_wrestling"
  | "gym_weightlifting"
  | "swimming"
  | "running_cycling"
  | "team_sports";

export interface ConditionConfirmation {
  name: ConditionName;
  /** Selected condition subtypes (e.g., ["blackheads", "papules"] for acne) */
  confirmedTypes?: string[];
  skipped?: boolean;
}

export interface QuestionnaireData {
  // Quick detection results
  quickDetection: QuickDetectionResult | null;

  // Static questions
  duration: DurationOption | null;
  age: string;
  currentProducts: string;
  hairProductUsage: HairProductUsage | null;
  lifestyleFactors: LifestyleFactor[];
  physicalActivities: PhysicalActivity[];

  // Dynamic severity confirmations
  conditionConfirmations: ConditionConfirmation[];
}

export const DURATION_LABELS: Record<DurationOption, string> = {
  less_than_1_month: "Less than 1 month",
  "1_to_6_months": "1-6 months",
  "6_to_12_months": "6-12 months",
  "1_to_2_years": "1-2 years",
  more_than_2_years: "More than 2 years",
};

export const HAIR_PRODUCT_LABELS: Record<HairProductUsage, string> = {
  none: "None / Rarely",
  occasional: "Occasionally",
  daily: "Daily",
};

export const LIFESTYLE_FACTOR_LABELS: Record<LifestyleFactor, string> = {
  high_stress: "High stress",
  poor_sleep: "Poor sleep (<7 hours)",
  high_sugar_diet: "High sugar diet",
  dairy: "Regular dairy consumption",
  smoking: "Smoking",
};

export const PHYSICAL_ACTIVITY_LABELS: Record<
  PhysicalActivity,
  { label: string; description: string }
> = {
  bjj_wrestling: {
    label: "BJJ / Wrestling",
    description: "Mat contact, sweat, friction",
  },
  gym_weightlifting: {
    label: "Gym / Weightlifting",
    description: "Sweat, equipment contact",
  },
  swimming: {
    label: "Swimming",
    description: "Chlorine exposure",
  },
  running_cycling: {
    label: "Running / Cycling",
    description: "Sweat, helmet friction",
  },
  team_sports: {
    label: "Team Sports",
    description: "Sweat, shared equipment",
  },
};

export const PHYSICAL_ACTIVITY_SKIN_IMPACT: Record<
  PhysicalActivity,
  { impacts: string[]; context: string }
> = {
  bjj_wrestling: {
    impacts: ["Acne mechanica", "Tinea faciei risk", "Folliculitis"],
    context:
      "Mat contact exposes skin to bacteria; gi/rashguard friction causes mechanical irritation",
  },
  gym_weightlifting: {
    impacts: ["Sweat-induced pore clogging", "Chin/forehead acne", "Back acne"],
    context:
      "Equipment contact and face touching during workouts; bench contact for back",
  },
  swimming: {
    impacts: ["Chlorine irritation", "Barrier disruption", "Skin dehydration"],
    context: "Pool chemicals strip natural oils and disrupt skin barrier",
  },
  running_cycling: {
    impacts: ["Helmet acne", "Hairline breakouts", "Wind/sun exposure"],
    context: "Helmet friction on forehead; sweat accumulation under headwear",
  },
  team_sports: {
    impacts: ["Contact dermatitis", "Sweat accumulation", "Equipment friction"],
    context: "Shared equipment contact; protective gear friction",
  },
};

export const SEVERITY_LABELS: Record<
  number,
  { label: string; description: string }
> = {
  1: {
    label: "Grade 1 - Mild",
    description: "Few spots, blackheads/whiteheads",
  },
  2: { label: "Grade 2 - Moderate", description: "Red bumps, some pustules" },
  3: {
    label: "Grade 3 - Moderately Severe",
    description: "Many spots, inflammation",
  },
  4: {
    label: "Grade 4 - Severe",
    description: "Deep, painful cysts, scarring",
  },
};

// Condition subtype labels for display
export const ACNE_TYPE_LABELS: Record<
  AcneType,
  { label: string; description: string }
> = {
  blackheads: {
    label: "Blackheads",
    description: "Black/dark dots, open pores",
  },
  whiteheads: { label: "Whiteheads", description: "Skin-colored closed bumps" },
  papules: { label: "Papules", description: "Red/pink bumps, no pus center" },
  pustules: {
    label: "Pustules",
    description: "Red bumps with white/yellow pus",
  },
  nodules: { label: "Nodules", description: "Large firm deep bumps (>5mm)" },
  cysts: { label: "Cysts", description: "Large pus-filled deep lesions" },
};

export const ROSACEA_TYPE_LABELS: Record<
  RosaceaType,
  { label: string; description: string }
> = {
  erythematotelangiectatic: {
    label: "Redness & Flushing",
    description: "Persistent redness, visible blood vessels",
  },
  papulopustular: {
    label: "Papulopustular",
    description: "Red bumps and pustules (acne-like)",
  },
  phymatous: {
    label: "Phymatous",
    description: "Thickened skin, enlarged pores",
  },
  ocular: {
    label: "Ocular",
    description: "Red/bloodshot eyes, eyelid issues",
  },
};

export const HYPERPIGMENTATION_TYPE_LABELS: Record<
  HyperpigmentationType,
  { label: string; description: string }
> = {
  pih: {
    label: "Post-inflammatory (PIH)",
    description: "Dark marks from acne or injury",
  },
  melasma: {
    label: "Melasma",
    description: "Symmetrical brown/gray patches",
  },
  sunspots: {
    label: "Sunspots",
    description: "Scattered brown spots from sun",
  },
  freckles: {
    label: "Freckles",
    description: "Small spots that fade in winter",
  },
};

export const ECZEMA_TYPE_LABELS: Record<
  EczemaType,
  { label: string; description: string }
> = {
  facial: {
    label: "Facial",
    description: "Dry, red patches on face/cheeks",
  },
  flexural: {
    label: "Flexural",
    description: "In elbow creases, behind knees",
  },
  hand: {
    label: "Hand Eczema",
    description: "On hands, fingers, wrists",
  },
  discoid: {
    label: "Discoid",
    description: "Coin-shaped patches on limbs",
  },
};

// Helper to get condition subtypes for a given condition
export function getConditionSubtypes(condition: ConditionName): string[] {
  switch (condition) {
    case "acne":
      return Object.keys(ACNE_TYPE_LABELS);
    case "rosacea":
      return Object.keys(ROSACEA_TYPE_LABELS);
    case "hyperpigmentation":
      return Object.keys(HYPERPIGMENTATION_TYPE_LABELS);
    case "eczema":
      return Object.keys(ECZEMA_TYPE_LABELS);
    default:
      return [];
  }
}

// Helper to get label info for a condition subtype
export function getSubtypeLabel(
  condition: ConditionName,
  subtype: string,
): { label: string; description: string } | null {
  switch (condition) {
    case "acne":
      return ACNE_TYPE_LABELS[subtype as AcneType] ?? null;
    case "rosacea":
      return ROSACEA_TYPE_LABELS[subtype as RosaceaType] ?? null;
    case "hyperpigmentation":
      return (
        HYPERPIGMENTATION_TYPE_LABELS[subtype as HyperpigmentationType] ?? null
      );
    case "eczema":
      return ECZEMA_TYPE_LABELS[subtype as EczemaType] ?? null;
    default:
      return null;
  }
}

export interface SkinType {
  type: "oily" | "dry" | "combination" | "normal" | "sensitive";
  description: string;
  characteristics: string[];
}

export interface SkinCondition {
  name: string;
  severity: "mild" | "moderate" | "severe";
  description: string;
  affectedAreas: string[];
}

export interface RootCause {
  cause: string;
  explanation: string;
}

export interface Treatment {
  ingredient: string;
  purpose: string;
  howToUse: string;
  scientificBasis?: string;
  /** Which conditions this treatment targets */
  targetsConditions: string[];
  /** How this ingredient works to address the conditions */
  mechanism: string;
}

/** How a product addresses a specific condition */
export interface ConditionAddress {
  condition: string;
  howItHelps: string;
}

/** Product availability type - OTC, prescription, or professional treatment */
export type ProductAvailability = "otc" | "prescription" | "professional";

export interface ProductRecommendation {
  name: string;
  brand: string;
  price: string;
  retailer: string;
  link?: string;
  keyIngredients: string[];
  whyRecommended: string;
  /** Specific conditions this product addresses with explanations */
  addressesConditions: ConditionAddress[];
  /** Priority ranking (1 = highest priority, addresses most/key conditions) */
  priorityRank: number;
  /** True if user already owns this product (from their current routine) */
  isExisting: boolean;
  /** Name of the product this replaces (if upgrading an existing product) */
  replacesProduct?: string;
  /** Explanation of why the new product is significantly better */
  replacementReason?: string;
  /** Product availability - OTC, prescription, or professional */
  availability?: ProductAvailability;
  /** Generic prescription name (e.g., "tretinoin 0.025% cream") */
  prescriptionName?: string;
  /** How to obtain the product (e.g., "Curology, Apostrophe, or dermatologist") */
  howToObtain?: string;
  /** OTC alternative for prescription products */
  otcAlternative?: string;
}

export interface RoutineStep {
  step: number;
  action: string;
  product?: string;
  duration?: string;
  tip?: string;
}

export type SourceType =
  | "pubmed"
  | "journal"
  | "review"
  | "dermatology"
  | "other";

export interface ResearchSource {
  title: string;
  url: string;
  relevance: string;
  /** Year of publication (required for 2022+ filter) */
  year: number;
  /** Type of source for categorization */
  sourceType?: SourceType;
  /** Which condition this research targets */
  forCondition?: string;
  /** The search query used to find this source (for debugging) */
  searchQuery?: string;
  /** Original search snippet */
  snippet?: string;
  /** Paper authors (first 3 + "et al." if more) */
  authors?: string;
  /** Journal or venue name */
  journal?: string;
  /** Citation count (from Semantic Scholar) */
  citationCount?: number;
  /** DOI identifier */
  doi?: string;
  /** PubMed ID */
  pmid?: string;
}

/** Progress tracking for research searches during streaming */
export interface ResearchProgress {
  condition: string;
  status: "pending" | "searching" | "complete" | "error";
  sourcesFound: number;
  query?: string;
}

/** Streaming event types for research progress */
export type ResearchStreamEvent =
  | { type: "search_start"; condition: string; query: string }
  | { type: "search_complete"; condition: string; sourcesFound: number }
  | { type: "sources"; data: ResearchSource[] }
  | { type: "ingredient_evidence"; data: Record<string, IngredientEvidence> }
  | { type: "error"; condition: string; message: string }
  | { type: "complete" };

export interface IngredientEvidence {
  forConditions: string[];
  mechanism: string;
  evidenceLevel: "strong" | "moderate" | "emerging";
  keyStudy?: string;
}

export interface ProductPurchaseLink {
  retailer: string;
  url: string;
  /** Price if found during search */
  price?: string;
}

// ============================================
// GLASS SKIN OPTIMIZATION TYPES
// ============================================

/** Luminosity level based on score */
export type LuminosityLevel = "dull" | "fair" | "good" | "radiant";

/** Texture level based on score */
export type TextureLevel = "rough" | "uneven" | "smooth" | "porcelain";

/** Hydration level based on score */
export type HydrationLevel = "dehydrated" | "normal" | "hydrated" | "plump";

/** Individual glass skin metric with score and observations */
export interface GlassSkinMetricScore {
  /** Score from 1-10 */
  score: number;
  /** Human-readable level */
  level: string;
  /** Specific observations about this metric */
  observations: string[];
}

/** Glass skin readiness metrics assessed from photos */
export interface GlassSkinMetrics {
  /** Luminosity/radiance assessment */
  luminosity: GlassSkinMetricScore & { level: LuminosityLevel };
  /** Texture/smoothness assessment */
  texture: GlassSkinMetricScore & { level: TextureLevel };
  /** Hydration/plumpness assessment */
  hydration: GlassSkinMetricScore & { level: HydrationLevel };
  /** Overall glass skin readiness percentage (0-100) */
  overallReadiness: number;
}

/** User's current stage in the glass skin journey */
export type SkinJourneyStage = "clear" | "glass";

/** User stage determination based on conditions */
export interface UserStage {
  /** Current stage: "clear" if conditions need fixing, "glass" if ready for optimization */
  current: SkinJourneyStage;
  /** True if moderate+ severity conditions exist that need clearing first */
  clearingRequired: boolean;
  /** Estimated time to reach glass skin readiness */
  estimatedTimeToGlass?: string;
}

/** Product evidence tier for scientific backing */
export type ProductEvidenceTier = "clinically_tested" | "evidence_based";

/** Glass skin enhancement recommendation */
export interface GlassSkinEnhancement {
  /** Which metric this enhancement targets */
  targetMetric: "luminosity" | "texture" | "hydration";
  /** Key ingredient for this enhancement */
  ingredient: string;
  /** How the ingredient works */
  mechanism: string;
  /** Expected improvement description */
  expectedImprovement: string;
  /** Evidence level for this ingredient */
  evidenceLevel: "strong" | "moderate" | "emerging";
}

/** Extended product recommendation with evidence tier */
export interface ProductRecommendationWithEvidence extends ProductRecommendation {
  /** Scientific backing tier */
  evidenceTier: ProductEvidenceTier;
  /** Why it's in this tier */
  evidenceDescription: string;
  /** Citation for clinically tested products */
  studyReference?: string;
  /** Active ingredient concentration for evidence-based products */
  activeConcentration?: string;
  /** Purchase links with retailer-specific URLs */
  purchaseLinks?: ProductPurchaseLink[];
}

// Phase 1 result: assessment only (before research)
export interface Phase1Result {
  skinType: SkinType;
  conditions: SkinCondition[];
  rootCauses: RootCause[];
  /** Glass skin readiness metrics */
  glassSkinMetrics: GlassSkinMetrics;
  /** User's stage in the glass skin journey */
  userStage: UserStage;
  /** Acne subtype details - only present if acne detected */
  acneDetails?: AcneDetails;
}

// Phase 2 result: treatment plan (after research)
export interface Phase2Result {
  treatments: Treatment[];
  products: ProductRecommendation[];
  morningRoutine: RoutineStep[];
  eveningRoutine: RoutineStep[];
  summary: string;
}

// Phase 3 result: glass skin enhancement (always runs)
export interface Phase3Result {
  /** Glass skin enhancement recommendations */
  glassSkinEnhancements: GlassSkinEnhancement[];
  /** Extended products with evidence tiers for glass skin */
  glassProducts: ProductRecommendationWithEvidence[];
  /** K-beauty style morning routine */
  glassMorningRoutine: RoutineStep[];
  /** K-beauty style evening routine */
  glassEveningRoutine: RoutineStep[];
  /** Glass skin journey summary */
  glassSummary: string;
}

// Full analysis result (Phase1 + Phase2 combined)
export interface SkinAnalysisResult extends Phase1Result, Phase2Result {}

// Enhanced result after research phase (includes Phase 3)
export interface EnhancedSkinAnalysisResult extends SkinAnalysisResult {
  sources: ResearchSource[];
  products: (ProductRecommendation & {
    purchaseLinks?: ProductPurchaseLink[];
    evidenceTier?: ProductEvidenceTier;
    evidenceDescription?: string;
    studyReference?: string;
    activeConcentration?: string;
  })[];
  treatments: (Treatment & {
    researchLinks?: Array<{ title: string; url: string; year?: number }>;
  })[];
  /** Phase 3: Glass skin enhancement data */
  phase3?: Phase3Result;
}

// Analysis step types for progress display
export type AnalysisStepId =
  | "skin_type"
  | "conditions"
  | "glass_metrics"
  | "root_causes"
  | "research"
  | "treatments"
  | "products"
  | "routines"
  | "glass_enhancement"
  | "finalizing";

export interface AnalysisStep {
  stepId: AnalysisStepId;
  status: "pending" | "in_progress" | "complete";
  title: string;
  insight: string;
}

export const ANALYSIS_STEP_TITLES: Record<AnalysisStepId, string> = {
  skin_type: "Analyzing skin type",
  conditions: "Identifying conditions",
  glass_metrics: "Assessing glass skin readiness",
  root_causes: "Determining root causes",
  research: "Finding research sources",
  treatments: "Formulating treatments",
  products: "Selecting products",
  routines: "Building routines",
  glass_enhancement: "Building glass skin plan",
  finalizing: "Finalizing your report",
};

export const ANALYSIS_STEP_ORDER: AnalysisStepId[] = [
  "skin_type",
  "conditions",
  "glass_metrics",
  "root_causes",
  "research",
  "treatments",
  "products",
  "routines",
  "glass_enhancement",
  "finalizing",
];

// Step markers for streaming
export const STEP_START_REGEX = /<STEP id="(\w+)">/g;
export const STEP_END_MARKER = "</STEP>";

// Parse analysis steps from streaming text
export function parseAnalysisSteps(text: string): AnalysisStep[] {
  const steps: AnalysisStep[] = [];
  const stepPattern = /<STEP id="(\w+)">([\s\S]*?)(?:<\/STEP>|$)/g;

  let match;
  while ((match = stepPattern.exec(text)) !== null) {
    const stepId = match[1] as AnalysisStepId;
    const insight = match[2].trim();
    const isComplete = text.includes(
      `</STEP>`,
      match.index + match[0].length - 10,
    );

    if (ANALYSIS_STEP_ORDER.includes(stepId)) {
      steps.push({
        stepId,
        status: isComplete ? "complete" : "in_progress",
        title: ANALYSIS_STEP_TITLES[stepId],
        insight,
      });
    }
  }

  return steps;
}

// Get all steps with their current status
export function getAllStepsWithStatus(
  parsedSteps: AnalysisStep[],
): AnalysisStep[] {
  const parsedIds = new Set(parsedSteps.map((s) => s.stepId));
  const lastParsedIndex =
    parsedSteps.length > 0
      ? ANALYSIS_STEP_ORDER.indexOf(parsedSteps[parsedSteps.length - 1].stepId)
      : -1;

  return ANALYSIS_STEP_ORDER.map((stepId, index) => {
    const parsed = parsedSteps.find((s) => s.stepId === stepId);
    if (parsed) return parsed;

    return {
      stepId,
      status: index <= lastParsedIndex ? "complete" : "pending",
      title: ANALYSIS_STEP_TITLES[stepId],
      insight: "",
    } as AnalysisStep;
  });
}

// JSON markers for parsing streamed response
export const JSON_START_MARKER = "<SKIN_ANALYSIS_JSON>";
export const JSON_END_MARKER = "</SKIN_ANALYSIS_JSON>";

// Alternative markers (in case AI uses slight variations)
export const ALT_JSON_START = "```json";
export const ALT_JSON_END = "```";

// Helper to extract JSON from streamed response
export function extractAnalysisJson(text: string): SkinAnalysisResult | null {
  // Try primary markers first
  let startIndex = text.indexOf(JSON_START_MARKER);
  let endIndex = text.indexOf(JSON_END_MARKER);

  if (startIndex !== -1 && endIndex !== -1) {
    const jsonString = text.substring(
      startIndex + JSON_START_MARKER.length,
      endIndex,
    );
    try {
      return JSON.parse(jsonString.trim());
    } catch {
      console.error("Failed to parse skin analysis JSON with primary markers");
    }
  }

  // Try alternative markers (json code block)
  const jsonBlockMatch = text.match(/```json\s*([\s\S]*?)```/);
  if (jsonBlockMatch) {
    try {
      return JSON.parse(jsonBlockMatch[1].trim());
    } catch {
      console.error(
        "Failed to parse skin analysis JSON with code block markers",
      );
    }
  }

  // Try to find any JSON object in the text
  const jsonObjectMatch = text.match(/\{[\s\S]*"skinType"[\s\S]*\}/);
  if (jsonObjectMatch) {
    try {
      return JSON.parse(jsonObjectMatch[0]);
    } catch {
      console.error("Failed to parse skin analysis JSON from raw match");
    }
  }

  return null;
}

// Helper to get readable text (before JSON block)
export function extractReadableText(text: string): string {
  // Try primary marker
  let startIndex = text.indexOf(JSON_START_MARKER);
  if (startIndex !== -1) {
    return text.substring(0, startIndex).trim();
  }

  // Try json code block
  startIndex = text.indexOf("```json");
  if (startIndex !== -1) {
    return text.substring(0, startIndex).trim();
  }

  // Try finding JSON object start
  const jsonStart = text.search(/\{\s*"skinType"/);
  if (jsonStart !== -1) {
    return text.substring(0, jsonStart).trim();
  }

  return text;
}
