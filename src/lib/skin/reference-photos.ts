import type {
  ConditionName,
  AcneType,
  RosaceaType,
  HyperpigmentationType,
  EczemaType,
} from "@/lib/types/skin-analysis";

const DERMNET_BASE = "https://dermnetnz.org";

export interface ReferencePhoto {
  /** Direct CDN image URL from DermNet NZ */
  imageUrl: string;
  /** Attribution page URL for CC license compliance */
  attributionUrl: string;
  /** Alt text for accessibility */
  alt: string;
  /** DermNet image ID for tracking */
  dermnetId: string;
}

/**
 * Reference photos for acne types.
 * Images sourced from DermNet NZ under CC BY-NC-ND 3.0 NZ license.
 */
export const ACNE_TYPE_PHOTOS: Record<AcneType, ReferencePhoto> = {
  blackheads: {
    imageUrl: `${DERMNET_BASE}/assets/Uploads/acne/s/comedos.jpg`,
    attributionUrl: "https://dermnetnz.org/topics/acne-vulgaris",
    alt: "Open comedones (blackheads) showing dark plugged pores",
    dermnetId: "comedos",
  },
  whiteheads: {
    imageUrl: `${DERMNET_BASE}/assets/Uploads/acne/s/closed-comedos2.jpg`,
    attributionUrl: "https://dermnetnz.org/topics/acne-vulgaris",
    alt: "Closed comedones (whiteheads) showing skin-colored bumps",
    dermnetId: "closed-comedos2",
  },
  papules: {
    imageUrl: `${DERMNET_BASE}/assets/Uploads/acne/w/acne-mild.jpg`,
    attributionUrl: "https://dermnetnz.org/topics/acne-vulgaris",
    alt: "Mild acne papules showing a few red bumps",
    dermnetId: "acne-mild",
  },
  pustules: {
    imageUrl: `${DERMNET_BASE}/assets/collection/Acne-vulgaris/acne-vulgaris-0003.jpg`,
    attributionUrl: "https://dermnetnz.org/images/acne-vulgaris-images",
    alt: "Mild pustules showing a few bumps with visible pus",
    dermnetId: "acne-vulgaris-0003",
  },
  nodules: {
    imageUrl: `${DERMNET_BASE}/assets/Uploads/acne/acne1.jpg`,
    attributionUrl: "https://dermnetnz.org/topics/acne-vulgaris",
    alt: "Nodular acne showing deeper firm bumps",
    dermnetId: "acne1",
  },
  cysts: {
    imageUrl: `${DERMNET_BASE}/assets/Uploads/acne/acne3.jpg`,
    attributionUrl: "https://dermnetnz.org/topics/acne-vulgaris",
    alt: "Cystic acne showing deeper pus-filled lesions",
    dermnetId: "acne3",
  },
};

/**
 * Reference photos for rosacea subtypes.
 */
export const ROSACEA_TYPE_PHOTOS: Record<RosaceaType, ReferencePhoto> = {
  erythematotelangiectatic: {
    imageUrl: `${DERMNET_BASE}/assets/collection/Rosacea/rosacea-0012.jpg`,
    attributionUrl: "https://dermnetnz.org/images/rosacea-images",
    alt: "Erythematotelangiectatic rosacea with facial flushing and visible blood vessels",
    dermnetId: "rosacea-0012",
  },
  papulopustular: {
    imageUrl: `${DERMNET_BASE}/assets/collection/Rosacea/rosacea-0004.jpg`,
    attributionUrl: "https://dermnetnz.org/images/rosacea-images",
    alt: "Papulopustular rosacea with papules and pustules on cheeks",
    dermnetId: "rosacea-0004",
  },
  phymatous: {
    imageUrl: `${DERMNET_BASE}/assets/collection/Rosacea/rosacea-0016.jpg`,
    attributionUrl: "https://dermnetnz.org/topics/rhinophyma",
    alt: "Phymatous rosacea with thickened skin and rhinophyma",
    dermnetId: "rosacea-0016",
  },
  ocular: {
    imageUrl: `${DERMNET_BASE}/assets/Uploads/rosacea/s/ocular-rosacea__WaterijssenJMM__01.JPG`,
    attributionUrl: "https://dermnetnz.org/topics/ocular-rosacea",
    alt: "Ocular rosacea showing red bloodshot eyes and eyelid inflammation",
    dermnetId: "ocular-rosacea-01",
  },
};

/**
 * Reference photos for hyperpigmentation types.
 */
export const HYPERPIGMENTATION_TYPE_PHOTOS: Record<
  HyperpigmentationType,
  ReferencePhoto
> = {
  pih: {
    imageUrl: `${DERMNET_BASE}/assets/Uploads/colour/hyperpig4.jpg`,
    attributionUrl:
      "https://dermnetnz.org/topics/postinflammatory-hyperpigmentation",
    alt: "Post-inflammatory hyperpigmentation showing dark marks from acne",
    dermnetId: "hyperpig4",
  },
  melasma: {
    imageUrl: `${DERMNET_BASE}/assets/Uploads/colour/melasma8.jpg`,
    attributionUrl: "https://dermnetnz.org/topics/melasma",
    alt: "Melasma showing symmetrical brown/gray patches on cheeks",
    dermnetId: "melasma8",
  },
  sunspots: {
    imageUrl: `${DERMNET_BASE}/assets/Uploads/colour/solar-lentigo-2.jpg`,
    attributionUrl: "https://dermnetnz.org/topics/solar-lentigo",
    alt: "Solar lentigines (sunspots) showing scattered brown spots",
    dermnetId: "solar-lentigo-2",
  },
  freckles: {
    imageUrl: `${DERMNET_BASE}/assets/Uploads/colour/ephelides.jpg`,
    attributionUrl: "https://dermnetnz.org/topics/freckles",
    alt: "Ephelides (freckles) showing small spots that fade in winter",
    dermnetId: "ephelides",
  },
};

/**
 * Reference photos for eczema types/locations.
 */
export const ECZEMA_TYPE_PHOTOS: Record<EczemaType, ReferencePhoto> = {
  facial: {
    imageUrl: `${DERMNET_BASE}/assets/collection/Atopic-dermatitis/atopic-dermatitis-0012.jpg`,
    attributionUrl: "https://dermnetnz.org/images/atopic-dermatitis-images",
    alt: "Facial eczema with dry red patches on cheeks",
    dermnetId: "atopic-dermatitis-0012",
  },
  flexural: {
    imageUrl: `${DERMNET_BASE}/assets/collection/Atopic-dermatitis/atopic-dermatitis-0003.jpg`,
    attributionUrl: "https://dermnetnz.org/images/atopic-dermatitis-images",
    alt: "Flexural eczema in elbow crease showing inflammation",
    dermnetId: "atopic-dermatitis-0003",
  },
  hand: {
    imageUrl: `${DERMNET_BASE}/assets/Uploads/eczema/hand-dermatitis-2.jpg`,
    attributionUrl: "https://dermnetnz.org/topics/hand-dermatitis",
    alt: "Hand eczema showing dry cracked skin on hands and fingers",
    dermnetId: "hand-dermatitis-2",
  },
  discoid: {
    imageUrl: `${DERMNET_BASE}/assets/Uploads/eczema/discoid-eczema-1.jpg`,
    attributionUrl: "https://dermnetnz.org/topics/discoid-eczema",
    alt: "Discoid eczema showing coin-shaped patches on skin",
    dermnetId: "discoid-eczema-1",
  },
};

/**
 * Conditions that have reference photos available for type selection
 */
export const CONDITIONS_WITH_TYPE_PHOTOS: ConditionName[] = [
  "acne",
  "hyperpigmentation",
  "rosacea",
  "eczema",
];

/**
 * Check if a condition has type-based reference photos available
 */
export function hasTypePhotos(condition: ConditionName): boolean {
  return CONDITIONS_WITH_TYPE_PHOTOS.includes(condition);
}

/**
 * Get reference photo for a specific condition subtype
 */
export function getTypePhoto(
  condition: ConditionName,
  subtype: string,
): ReferencePhoto | null {
  switch (condition) {
    case "acne":
      return ACNE_TYPE_PHOTOS[subtype as AcneType] ?? null;
    case "rosacea":
      return ROSACEA_TYPE_PHOTOS[subtype as RosaceaType] ?? null;
    case "hyperpigmentation":
      return (
        HYPERPIGMENTATION_TYPE_PHOTOS[subtype as HyperpigmentationType] ?? null
      );
    case "eczema":
      return ECZEMA_TYPE_PHOTOS[subtype as EczemaType] ?? null;
    default:
      return null;
  }
}

/**
 * Get all type photos for a condition
 */
export function getAllTypePhotos(
  condition: ConditionName,
): Record<string, ReferencePhoto> | null {
  switch (condition) {
    case "acne":
      return ACNE_TYPE_PHOTOS;
    case "rosacea":
      return ROSACEA_TYPE_PHOTOS;
    case "hyperpigmentation":
      return HYPERPIGMENTATION_TYPE_PHOTOS;
    case "eczema":
      return ECZEMA_TYPE_PHOTOS;
    default:
      return null;
  }
}
