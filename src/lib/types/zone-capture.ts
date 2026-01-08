import type { ProcessedImage } from "@/components/ui/file-upload";

// Standard zone types
export type ZoneId = "fullFace" | "tZone" | "cheeks";

export interface ZoneConfig {
  id: ZoneId;
  label: string;
  description: string;
  purpose: string;
  required: boolean;
  tips: string[];
}

export interface ZoneImages {
  fullFace: ProcessedImage | null;
  tZone: ProcessedImage | null;
  cheeks: ProcessedImage | null;
}

// Zone configurations
export const ZONE_CONFIGS: ZoneConfig[] = [
  {
    id: "fullFace",
    label: "Full Face",
    description: "Front view, head-on",
    purpose: "Overall skin assessment, type detection",
    required: true,
    tips: [
      "Face camera directly",
      "Neutral expression",
      "Hair pulled back from face",
      "Natural lighting preferred",
    ],
  },
  {
    id: "tZone",
    label: "T-Zone",
    description: "Forehead + nose area",
    purpose: "Oil, sebum, acne, blackheads",
    required: false,
    tips: [
      "Move closer to camera",
      "Focus on forehead & nose",
      "Good lighting on center of face",
    ],
  },
  {
    id: "cheeks",
    label: "Cheeks/Sides",
    description: "Left or right cheek view",
    purpose: "Rosacea, hyperpigmentation, texture",
    required: false,
    tips: ["Turn head 45 degrees", "Show cheek clearly", "Either side works"],
  },
];

// Concern area types
export type ConcernAreaLabel =
  | "temples"
  | "jawline"
  | "chin"
  | "under-eye"
  | "nose"
  | "forehead"
  | "hairline"
  | "custom";

export interface ConcernAreaConfig {
  label: ConcernAreaLabel;
  displayName: string;
  commonConcerns: string;
}

export const CONCERN_AREA_CONFIGS: ConcernAreaConfig[] = [
  {
    label: "temples",
    displayName: "Temples",
    commonConcerns: "Hormonal acne, texture",
  },
  {
    label: "jawline",
    displayName: "Jawline",
    commonConcerns: "Hormonal acne, ingrown hairs",
  },
  {
    label: "chin",
    displayName: "Chin",
    commonConcerns: "Cystic acne, texture",
  },
  {
    label: "under-eye",
    displayName: "Under-eye",
    commonConcerns: "Dark circles, fine lines",
  },
  {
    label: "nose",
    displayName: "Nose",
    commonConcerns: "Blackheads, enlarged pores",
  },
  {
    label: "forehead",
    displayName: "Forehead",
    commonConcerns: "Fine lines, texture",
  },
  {
    label: "hairline",
    displayName: "Hairline",
    commonConcerns: "Product buildup, acne",
  },
  {
    label: "custom",
    displayName: "Other area",
    commonConcerns: "Specify your own area",
  },
];

export interface ConcernArea {
  id: string;
  label: ConcernAreaLabel;
  customLabel?: string;
  image: ProcessedImage;
}

// Max 3 concern areas
export const MAX_CONCERN_AREAS = 3;

// Default empty state
export const DEFAULT_ZONE_IMAGES: ZoneImages = {
  fullFace: null,
  tZone: null,
  cheeks: null,
};
