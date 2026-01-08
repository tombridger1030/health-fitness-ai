import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ProcessedImage } from "@/components/ui/file-upload";
import type {
  EnhancedSkinAnalysisResult,
  QuestionnaireData,
} from "@/lib/types/skin-analysis";
import type { FitnessAnalysisResult } from "@/lib/types/fitness-analysis";
import type {
  SkillCategory,
  SkillLevel,
  SessionDuration,
  TimePreference,
  Resource,
  PracticeProgram,
} from "@/lib/types/practice-program";
import type {
  ZoneId,
  ZoneImages,
  ConcernArea,
  ConcernAreaLabel,
} from "@/lib/types/zone-capture";
import {
  DEFAULT_ZONE_IMAGES,
  MAX_CONCERN_AREAS,
} from "@/lib/types/zone-capture";

// Skin Analysis Store
interface SkinAnalysisData {
  // Zone-based images (new)
  zoneImages: ZoneImages;
  concernAreas: ConcernArea[];
  // Legacy images array (computed from zones for backward compatibility)
  images: ProcessedImage[];
  questionnaire: QuestionnaireData;
  consentGiven: boolean;
  analysisResult: EnhancedSkinAnalysisResult | null;
  rawAnalysisText: string | null;
  isAnalyzing: boolean;
}

interface SkinWizardState {
  currentStep: number;
  data: SkinAnalysisData;
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  // Zone-based image actions
  setZoneImage: (zoneId: ZoneId, image: ProcessedImage | null) => void;
  addConcernArea: (
    label: ConcernAreaLabel,
    image: ProcessedImage,
    customLabel?: string,
  ) => void;
  removeConcernArea: (id: string) => void;
  // Legacy (kept for backward compatibility)
  setImages: (images: ProcessedImage[]) => void;
  setQuestionnaire: (questionnaire: Partial<QuestionnaireData>) => void;
  setConsent: (consent: boolean) => void;
  setAnalysisResult: (
    result: EnhancedSkinAnalysisResult | null,
    rawText: string | null,
  ) => void;
  setIsAnalyzing: (isAnalyzing: boolean) => void;
  reset: () => void;
}

const initialQuestionnaireData: QuestionnaireData = {
  quickDetection: null,
  duration: null,
  age: "",
  currentProducts: "",
  hairProductUsage: null,
  lifestyleFactors: [],
  physicalActivities: [],
  conditionConfirmations: [],
};

const initialSkinData: SkinAnalysisData = {
  zoneImages: DEFAULT_ZONE_IMAGES,
  concernAreas: [],
  images: [], // Computed from zones for backward compatibility
  questionnaire: initialQuestionnaireData,
  consentGiven: false,
  analysisResult: null,
  rawAnalysisText: null,
  isAnalyzing: false,
};

// Helper to compute images array from zone images and concern areas
function computeImagesArray(
  zoneImages: ZoneImages,
  concernAreas: ConcernArea[],
): ProcessedImage[] {
  const images: ProcessedImage[] = [];

  // Add zone images in order: fullFace, tZone, cheeks
  if (zoneImages.fullFace) images.push(zoneImages.fullFace);
  if (zoneImages.tZone) images.push(zoneImages.tZone);
  if (zoneImages.cheeks) images.push(zoneImages.cheeks);

  // Add concern area images
  for (const concern of concernAreas) {
    images.push(concern.image);
  }

  return images;
}

export const useSkinWizard = create<SkinWizardState>()(
  persist(
    (set) => ({
      currentStep: 1,
      data: initialSkinData,
      setStep: (step) => set({ currentStep: step }),
      nextStep: () => set((state) => ({ currentStep: state.currentStep + 1 })),
      prevStep: () =>
        set((state) => ({ currentStep: Math.max(1, state.currentStep - 1) })),

      // Zone-based image actions
      setZoneImage: (zoneId, image) =>
        set((state) => {
          const newZoneImages = { ...state.data.zoneImages, [zoneId]: image };
          return {
            data: {
              ...state.data,
              zoneImages: newZoneImages,
              images: computeImagesArray(
                newZoneImages,
                state.data.concernAreas,
              ),
            },
          };
        }),

      addConcernArea: (label, image, customLabel) =>
        set((state) => {
          // Don't add if at max
          if (state.data.concernAreas.length >= MAX_CONCERN_AREAS) {
            return state;
          }
          const newConcern: ConcernArea = {
            id: `concern-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
            label,
            customLabel,
            image,
          };
          const newConcernAreas = [...state.data.concernAreas, newConcern];
          return {
            data: {
              ...state.data,
              concernAreas: newConcernAreas,
              images: computeImagesArray(
                state.data.zoneImages,
                newConcernAreas,
              ),
            },
          };
        }),

      removeConcernArea: (id) =>
        set((state) => {
          const newConcernAreas = state.data.concernAreas.filter(
            (c) => c.id !== id,
          );
          return {
            data: {
              ...state.data,
              concernAreas: newConcernAreas,
              images: computeImagesArray(
                state.data.zoneImages,
                newConcernAreas,
              ),
            },
          };
        }),

      // Legacy (kept for backward compatibility)
      setImages: (images) =>
        set((state) => ({ data: { ...state.data, images } })),
      setQuestionnaire: (questionnaire) =>
        set((state) => ({
          data: {
            ...state.data,
            questionnaire: { ...state.data.questionnaire, ...questionnaire },
          },
        })),
      setConsent: (consent) =>
        set((state) => ({ data: { ...state.data, consentGiven: consent } })),
      setAnalysisResult: (result, rawText) =>
        set((state) => ({
          data: {
            ...state.data,
            analysisResult: result,
            rawAnalysisText: rawText,
          },
        })),
      setIsAnalyzing: (isAnalyzing) =>
        set((state) => ({ data: { ...state.data, isAnalyzing } })),
      reset: () => set({ currentStep: 1, data: initialSkinData }),
    }),
    {
      name: "skin-wizard-storage",
      partialize: (state) => ({
        currentStep: state.currentStep,
        data: {
          questionnaire: {
            duration: state.data.questionnaire.duration,
            age: state.data.questionnaire.age,
            currentProducts: state.data.questionnaire.currentProducts,
            hairProductUsage: state.data.questionnaire.hairProductUsage,
            lifestyleFactors: state.data.questionnaire.lifestyleFactors,
            physicalActivities: state.data.questionnaire.physicalActivities,
            conditionConfirmations:
              state.data.questionnaire.conditionConfirmations,
          },
          consentGiven: state.data.consentGiven,
          analysisResult: state.data.analysisResult,
          rawAnalysisText: state.data.rawAnalysisText,
        },
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<SkinWizardState>;
        return {
          ...currentState,
          currentStep: persisted.currentStep ?? currentState.currentStep,
          data: {
            ...initialSkinData,
            ...persisted.data,
            // Never persist images (security) - always reset to defaults
            zoneImages: DEFAULT_ZONE_IMAGES,
            concernAreas: [],
            images: [],
            questionnaire: {
              ...initialQuestionnaireData,
              ...persisted.data?.questionnaire,
            },
          },
        };
      },
    },
  ),
);

// Fitness Plan Store
interface FitnessData {
  // Step 1: Photos
  photos: {
    frontRelaxed: ProcessedImage | null;
    frontFlexed: ProcessedImage | null;
    sideRelaxed: ProcessedImage | null;
    sideFlexed: ProcessedImage | null;
    backRelaxed: ProcessedImage | null;
    backFlexed: ProcessedImage | null;
  };
  // Step 2: Measurements
  measurements: {
    height: string;
    heightUnit: "ft" | "cm";
    weight: string;
    weightUnit: "lbs" | "kg";
    chest?: string;
    waist?: string;
    arms?: string;
    thighs?: string;
  };
  // Step 3: Goal
  goal: {
    goalImage: ProcessedImage | null;
    goalDescription: string;
    targetWeight?: string;
    trainingFocus: "physique" | "sport";
  };
  // Step 4: Sports & Activity
  activity: {
    sports: Array<{ name: string; frequency: string }>;
    gymSessionsPerWeek: number;
    targetDeadline?: string;
  };
  // Step 5: Experience & Equipment
  experience: {
    level: "beginner" | "intermediate" | "advanced";
    benchPress?: string;
    squat?: string;
    deadlift?: string;
    equipment: string[];
  };
  // Step 6: Injuries & Recovery
  recovery: {
    injuries: string;
    age: string;
    sleepHours: string;
    stressLevel: "low" | "moderate" | "high";
    recoveryTools: string[];
  };
  // Analysis result
  analysisResult: FitnessAnalysisResult | null;
  rawAnalysisText: string | null;
  isAnalyzing: boolean;
}

interface FitnessWizardState {
  currentStep: number;
  data: FitnessData;
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setPhoto: (
    key: keyof FitnessData["photos"],
    photo: ProcessedImage | null,
  ) => void;
  setMeasurements: (measurements: Partial<FitnessData["measurements"]>) => void;
  setGoal: (goal: Partial<FitnessData["goal"]>) => void;
  setActivity: (activity: Partial<FitnessData["activity"]>) => void;
  setExperience: (experience: Partial<FitnessData["experience"]>) => void;
  setRecovery: (recovery: Partial<FitnessData["recovery"]>) => void;
  setAnalysisResult: (
    result: FitnessAnalysisResult | null,
    rawText: string | null,
  ) => void;
  setIsAnalyzing: (isAnalyzing: boolean) => void;
  reset: () => void;
}

const initialFitnessData: FitnessData = {
  photos: {
    frontRelaxed: null,
    frontFlexed: null,
    sideRelaxed: null,
    sideFlexed: null,
    backRelaxed: null,
    backFlexed: null,
  },
  measurements: {
    height: "",
    heightUnit: "ft",
    weight: "",
    weightUnit: "lbs",
  },
  goal: {
    goalImage: null,
    goalDescription: "",
    trainingFocus: "physique",
  },
  activity: {
    sports: [],
    gymSessionsPerWeek: 3,
  },
  experience: {
    level: "intermediate",
    equipment: [],
  },
  recovery: {
    injuries: "",
    age: "",
    sleepHours: "7",
    stressLevel: "moderate",
    recoveryTools: [],
  },
  analysisResult: null,
  rawAnalysisText: null,
  isAnalyzing: false,
};

export const useFitnessWizard = create<FitnessWizardState>()(
  persist(
    (set) => ({
      currentStep: 1,
      data: initialFitnessData,
      setStep: (step) => set({ currentStep: step }),
      nextStep: () => set((state) => ({ currentStep: state.currentStep + 1 })),
      prevStep: () =>
        set((state) => ({ currentStep: Math.max(1, state.currentStep - 1) })),
      setPhoto: (key, photo) =>
        set((state) => ({
          data: {
            ...state.data,
            photos: { ...state.data.photos, [key]: photo },
          },
        })),
      setMeasurements: (measurements) =>
        set((state) => ({
          data: {
            ...state.data,
            measurements: { ...state.data.measurements, ...measurements },
          },
        })),
      setGoal: (goal) =>
        set((state) => ({
          data: {
            ...state.data,
            goal: { ...state.data.goal, ...goal },
          },
        })),
      setActivity: (activity) =>
        set((state) => ({
          data: {
            ...state.data,
            activity: { ...state.data.activity, ...activity },
          },
        })),
      setExperience: (experience) =>
        set((state) => ({
          data: {
            ...state.data,
            experience: { ...state.data.experience, ...experience },
          },
        })),
      setRecovery: (recovery) =>
        set((state) => ({
          data: {
            ...state.data,
            recovery: { ...state.data.recovery, ...recovery },
          },
        })),
      setAnalysisResult: (result, rawText) =>
        set((state) => ({
          data: {
            ...state.data,
            analysisResult: result,
            rawAnalysisText: rawText,
          },
        })),
      setIsAnalyzing: (isAnalyzing) =>
        set((state) => ({ data: { ...state.data, isAnalyzing } })),
      reset: () => set({ currentStep: 1, data: initialFitnessData }),
    }),
    {
      name: "fitness-wizard-storage",
      partialize: (state) => ({
        currentStep: state.currentStep,
        data: {
          measurements: state.data.measurements,
          goal: {
            goalDescription: state.data.goal.goalDescription,
            targetWeight: state.data.goal.targetWeight,
            trainingFocus: state.data.goal.trainingFocus,
          },
          activity: state.data.activity,
          experience: state.data.experience,
          recovery: state.data.recovery,
          analysisResult: state.data.analysisResult,
          rawAnalysisText: state.data.rawAnalysisText,
        },
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<FitnessWizardState>;
        return {
          ...currentState,
          currentStep: persisted.currentStep ?? currentState.currentStep,
          data: {
            ...initialFitnessData,
            ...persisted.data,
            photos: initialFitnessData.photos, // Never persist photos
            goal: {
              ...initialFitnessData.goal,
              ...persisted.data?.goal,
            },
            measurements: {
              ...initialFitnessData.measurements,
              ...persisted.data?.measurements,
            },
            activity: {
              ...initialFitnessData.activity,
              ...persisted.data?.activity,
            },
            experience: {
              ...initialFitnessData.experience,
              ...persisted.data?.experience,
            },
            recovery: {
              ...initialFitnessData.recovery,
              ...persisted.data?.recovery,
            },
          },
        };
      },
    },
  ),
);

// Deliberate Practice Program Store
interface PracticeData {
  // Step 1: Skill
  skill: {
    skillName: string;
    skillCategory: SkillCategory | null;
  };
  // Step 2: Level
  level: {
    currentLevel: SkillLevel | null;
    experienceDescription: string;
    knownTechniques: string[];
  };
  // Step 3: Goal
  goal: {
    winCondition: string;
    targetMaster: string;
    measurementCriteria: string;
  };
  // Step 4: Schedule
  schedule: {
    daysPerWeek: number;
    sessionDuration: SessionDuration;
    preferredTimes: TimePreference[];
    startDate: string;
  };
  // Step 5: Resources
  resources: Resource[];
  isSearchingResources: boolean;
  // Analysis result
  programResult: PracticeProgram | null;
  rawProgramText: string | null;
  isGenerating: boolean;
}

interface PracticeWizardState {
  currentStep: number;
  data: PracticeData;
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setSkill: (skill: Partial<PracticeData["skill"]>) => void;
  setLevel: (level: Partial<PracticeData["level"]>) => void;
  setGoal: (goal: Partial<PracticeData["goal"]>) => void;
  setSchedule: (schedule: Partial<PracticeData["schedule"]>) => void;
  setResources: (resources: Resource[]) => void;
  addResource: (resource: Resource) => void;
  removeResource: (id: string) => void;
  toggleChapter: (resourceId: string, chapterId: string) => void;
  setSearching: (isSearching: boolean) => void;
  setProgramResult: (
    result: PracticeProgram | null,
    rawText: string | null,
  ) => void;
  setGenerating: (isGenerating: boolean) => void;
  reset: () => void;
}

const initialPracticeData: PracticeData = {
  skill: {
    skillName: "",
    skillCategory: null,
  },
  level: {
    currentLevel: null,
    experienceDescription: "",
    knownTechniques: [],
  },
  goal: {
    winCondition: "",
    targetMaster: "",
    measurementCriteria: "",
  },
  schedule: {
    daysPerWeek: 4,
    sessionDuration: "25min",
    preferredTimes: [],
    startDate: "",
  },
  resources: [],
  isSearchingResources: false,
  programResult: null,
  rawProgramText: null,
  isGenerating: false,
};

export const usePracticeWizard = create<PracticeWizardState>()(
  persist(
    (set) => ({
      currentStep: 1,
      data: initialPracticeData,
      setStep: (step) => set({ currentStep: step }),
      nextStep: () => set((state) => ({ currentStep: state.currentStep + 1 })),
      prevStep: () =>
        set((state) => ({ currentStep: Math.max(1, state.currentStep - 1) })),
      setSkill: (skill) =>
        set((state) => ({
          data: {
            ...state.data,
            skill: { ...state.data.skill, ...skill },
          },
        })),
      setLevel: (level) =>
        set((state) => ({
          data: {
            ...state.data,
            level: { ...state.data.level, ...level },
          },
        })),
      setGoal: (goal) =>
        set((state) => ({
          data: {
            ...state.data,
            goal: { ...state.data.goal, ...goal },
          },
        })),
      setSchedule: (schedule) =>
        set((state) => ({
          data: {
            ...state.data,
            schedule: { ...state.data.schedule, ...schedule },
          },
        })),
      setResources: (resources) =>
        set((state) => ({ data: { ...state.data, resources } })),
      addResource: (resource) =>
        set((state) => ({
          data: {
            ...state.data,
            resources: [...state.data.resources, resource],
          },
        })),
      removeResource: (id) =>
        set((state) => ({
          data: {
            ...state.data,
            resources: state.data.resources.filter((r) => r.id !== id),
          },
        })),
      toggleChapter: (resourceId, chapterId) =>
        set((state) => ({
          data: {
            ...state.data,
            resources: state.data.resources.map((r) =>
              r.id === resourceId
                ? {
                    ...r,
                    chapters: r.chapters.map((c) =>
                      c.id === chapterId ? { ...c, included: !c.included } : c,
                    ),
                  }
                : r,
            ),
          },
        })),
      setSearching: (isSearchingResources) =>
        set((state) => ({ data: { ...state.data, isSearchingResources } })),
      setProgramResult: (result, rawText) =>
        set((state) => ({
          data: {
            ...state.data,
            programResult: result,
            rawProgramText: rawText,
          },
        })),
      setGenerating: (isGenerating) =>
        set((state) => ({ data: { ...state.data, isGenerating } })),
      reset: () => set({ currentStep: 1, data: initialPracticeData }),
    }),
    {
      name: "practice-wizard-storage",
      partialize: (state) => ({
        currentStep: state.currentStep,
        data: {
          skill: state.data.skill,
          level: state.data.level,
          goal: state.data.goal,
          schedule: state.data.schedule,
          resources: state.data.resources,
          programResult: state.data.programResult,
          rawProgramText: state.data.rawProgramText,
        },
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<PracticeWizardState>;
        return {
          ...currentState,
          currentStep: persisted.currentStep ?? currentState.currentStep,
          data: {
            ...initialPracticeData,
            ...persisted.data,
            skill: {
              ...initialPracticeData.skill,
              ...persisted.data?.skill,
            },
            level: {
              ...initialPracticeData.level,
              ...persisted.data?.level,
            },
            goal: {
              ...initialPracticeData.goal,
              ...persisted.data?.goal,
            },
            schedule: {
              ...initialPracticeData.schedule,
              ...persisted.data?.schedule,
            },
          },
        };
      },
    },
  ),
);
