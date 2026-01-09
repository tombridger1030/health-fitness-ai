/**
 * Curated product database for skin treatments
 *
 * Products are indexed by active ingredients and target conditions.
 * Each product has verified ingredient concentrations and availability info.
 *
 * Update this file via Claude Code for bulk additions or major changes.
 * Use the admin dashboard for quick edits and validation.
 */

import type { ConditionName, AcneSubtype } from "@/lib/types/skin-analysis";
import {
  type TreatmentMechanism,
  ACNE_SUBTYPE_MECHANISMS,
} from "@/lib/skin/evidence-database";

// =============================================================================
// Types
// =============================================================================

export type FormFactor =
  | "serum"
  | "cleanser"
  | "moisturizer"
  | "treatment"
  | "sunscreen"
  | "toner"
  | "exfoliant"
  | "mask"
  | "oil"
  | "essence";

export type PriceRange = "budget" | "mid" | "premium";

export type RoutineStep =
  | "cleanse"
  | "tone"
  | "treat"
  | "hydrate"
  | "protect"
  | "exfoliate";

export interface ActiveIngredient {
  ingredient: string; // Must match id in evidence-database.ts
  concentration: string; // "2%", "10%", etc.
  verified: boolean; // Has concentration been verified from product label?
}

export type Region = "US" | "CA" | "JP" | "UK" | "EU" | "AU" | "Global";

export interface Availability {
  retailer: string;
  regions: string[]; // "US", "CA", "UK", "EU", "AU", "Global"
  url?: string;
}

/**
 * Regional availability with prescription status and direct links
 * Used for region-specific product recommendations
 */
export interface RegionalAvailability {
  retailer: string; // "Amazon US", "Amazon JP", "Sephora CA"
  region: Region;
  url?: string; // Direct product link
  priceLocal?: number; // Price in local currency
  currencyCode?: string; // "USD", "CAD", "JPY"
  prescriptionRequired?: boolean;
  prescriptionNote?: string; // "Requires dermatologist prescription in Japan"
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  activeIngredients: ActiveIngredient[];
  targetConditions: ConditionName[];
  /** Treatment mechanisms for acne subtype matching */
  targetMechanisms?: TreatmentMechanism[];
  formFactor: FormFactor;
  priceRange: PriceRange;
  priceUSD?: number; // Approximate price in USD
  availability: Availability[];
  /** Region-specific availability with Rx status and direct links */
  regionalAvailability?: RegionalAvailability[];
  routineStep: RoutineStep;
  description?: string;
  notes?: string; // Usage tips, warnings, etc.
  isActive: boolean; // Set to false to hide from recommendations
}

// =============================================================================
// Product Database
// =============================================================================

export const PRODUCTS: Product[] = [
  // ---------------------------------------------------------------------------
  // THE ORDINARY
  // ---------------------------------------------------------------------------
  {
    id: "to-salicylic-acid-2",
    name: "Salicylic Acid 2% Solution",
    brand: "The Ordinary",
    activeIngredients: [
      { ingredient: "salicylic-acid", concentration: "2%", verified: true },
    ],
    targetConditions: ["acne", "oiliness", "texture"],
    targetMechanisms: ["keratolytic", "comedolytic"],
    formFactor: "serum",
    priceRange: "budget",
    priceUSD: 6,
    availability: [
      {
        retailer: "The Ordinary",
        regions: ["Global"],
        url: "https://theordinary.com",
      },
      { retailer: "Sephora", regions: ["US", "CA"] },
      { retailer: "Ulta", regions: ["US"] },
    ],
    routineStep: "treat",
    description: "Lightweight serum for blemish-prone skin",
    notes: "Apply to affected areas only. Can be drying.",
    isActive: true,
  },
  {
    id: "to-niacinamide-10",
    name: "Niacinamide 10% + Zinc 1%",
    brand: "The Ordinary",
    activeIngredients: [
      { ingredient: "niacinamide", concentration: "10%", verified: true },
    ],
    targetConditions: [
      "acne",
      "oiliness",
      "hyperpigmentation",
      "luminosity",
      "texture",
    ],
    targetMechanisms: ["anti-inflammatory"],
    formFactor: "serum",
    priceRange: "budget",
    priceUSD: 6,
    availability: [
      { retailer: "The Ordinary", regions: ["Global"] },
      { retailer: "Sephora", regions: ["US", "CA"] },
      { retailer: "Ulta", regions: ["US"] },
    ],
    regionalAvailability: [
      {
        retailer: "Amazon US",
        region: "US",
        url: "https://www.amazon.com/dp/B07RZFRMHQ",
        priceLocal: 12,
        currencyCode: "USD",
        prescriptionRequired: false,
      },
      {
        retailer: "Amazon CA",
        region: "CA",
        url: "https://www.amazon.ca/dp/B07RZFRMHQ",
        priceLocal: 15,
        currencyCode: "CAD",
        prescriptionRequired: false,
      },
      {
        retailer: "Amazon JP",
        region: "JP",
        url: "https://www.amazon.co.jp/dp/B07RZFRMHQ",
        priceLocal: 1800,
        currencyCode: "JPY",
        prescriptionRequired: false,
      },
    ],
    routineStep: "treat",
    description: "Balances sebum and minimizes pores",
    notes: "Can pill under some products. Let absorb fully before next step.",
    isActive: true,
  },
  {
    id: "to-azelaic-acid-10",
    name: "Azelaic Acid Suspension 10%",
    brand: "The Ordinary",
    activeIngredients: [
      { ingredient: "azelaic-acid", concentration: "10%", verified: true },
    ],
    targetConditions: ["acne", "hyperpigmentation", "rosacea", "luminosity"],
    targetMechanisms: ["antimicrobial", "anti-inflammatory"],
    formFactor: "treatment",
    priceRange: "budget",
    priceUSD: 8,
    availability: [
      { retailer: "The Ordinary", regions: ["Global"] },
      { retailer: "Sephora", regions: ["US", "CA"] },
    ],
    routineStep: "treat",
    description: "Multi-functional brightening treatment",
    notes: "Silicone-based texture. Apply after water-based serums.",
    isActive: true,
  },
  {
    id: "to-alpha-arbutin-2",
    name: "Alpha Arbutin 2% + HA",
    brand: "The Ordinary",
    activeIngredients: [
      { ingredient: "alpha-arbutin", concentration: "2%", verified: true },
      { ingredient: "hyaluronic-acid", concentration: "1%", verified: true },
    ],
    targetConditions: ["hyperpigmentation", "luminosity", "hydration"],
    formFactor: "serum",
    priceRange: "budget",
    priceUSD: 9,
    availability: [
      { retailer: "The Ordinary", regions: ["Global"] },
      { retailer: "Sephora", regions: ["US", "CA"] },
    ],
    routineStep: "treat",
    description: "Reduces dark spots and uneven skin tone",
    isActive: true,
  },
  {
    id: "to-vitamin-c-23",
    name: "Vitamin C Suspension 23% + HA Spheres 2%",
    brand: "The Ordinary",
    activeIngredients: [
      { ingredient: "vitamin-c", concentration: "23%", verified: true },
    ],
    targetConditions: ["hyperpigmentation", "aging", "luminosity"],
    formFactor: "treatment",
    priceRange: "budget",
    priceUSD: 6,
    availability: [{ retailer: "The Ordinary", regions: ["Global"] }],
    routineStep: "treat",
    description: "High-strength Vitamin C in silicone base",
    notes: "Can cause tingling. Use PM only. Not for sensitive skin.",
    isActive: true,
  },
  {
    id: "to-retinol-0.5",
    name: "Retinol 0.5% in Squalane",
    brand: "The Ordinary",
    activeIngredients: [
      { ingredient: "retinol", concentration: "0.5%", verified: true },
      { ingredient: "squalane", concentration: "base", verified: true },
    ],
    targetConditions: ["aging", "hyperpigmentation", "texture", "hydration"],
    formFactor: "serum",
    priceRange: "budget",
    priceUSD: 6,
    availability: [{ retailer: "The Ordinary", regions: ["Global"] }],
    routineStep: "treat",
    description: "Moderate-strength retinol in moisturizing squalane",
    notes: "Start 2-3x per week. Always use SPF.",
    isActive: true,
  },
  {
    id: "to-hyaluronic-acid-2",
    name: "Hyaluronic Acid 2% + B5",
    brand: "The Ordinary",
    activeIngredients: [
      { ingredient: "hyaluronic-acid", concentration: "2%", verified: true },
    ],
    targetConditions: ["dryness", "dehydration", "hydration"],
    formFactor: "serum",
    priceRange: "budget",
    priceUSD: 8,
    availability: [
      { retailer: "The Ordinary", regions: ["Global"] },
      { retailer: "Sephora", regions: ["US", "CA"] },
    ],
    routineStep: "hydrate",
    description: "Multi-depth hydration with 3 forms of HA",
    notes: "Apply to damp skin. Follow with moisturizer.",
    isActive: true,
  },
  {
    id: "to-squalane",
    name: "100% Plant-Derived Squalane",
    brand: "The Ordinary",
    activeIngredients: [
      { ingredient: "squalane", concentration: "100%", verified: true },
    ],
    targetConditions: ["dryness", "hydration"],
    formFactor: "oil",
    priceRange: "budget",
    priceUSD: 8,
    availability: [{ retailer: "The Ordinary", regions: ["Global"] }],
    routineStep: "hydrate",
    description: "Lightweight oil that mimics skin's natural sebum",
    notes: "Can be mixed with other products or used alone.",
    isActive: true,
  },

  // ---------------------------------------------------------------------------
  // PAULA'S CHOICE
  // ---------------------------------------------------------------------------
  {
    id: "pc-bha-liquid",
    name: "Skin Perfecting 2% BHA Liquid Exfoliant",
    brand: "Paula's Choice",
    activeIngredients: [
      { ingredient: "salicylic-acid", concentration: "2%", verified: true },
    ],
    targetConditions: ["acne", "oiliness", "texture"],
    targetMechanisms: ["keratolytic", "comedolytic"],
    formFactor: "exfoliant",
    priceRange: "mid",
    priceUSD: 32,
    availability: [
      {
        retailer: "Paula's Choice",
        regions: ["Global"],
        url: "https://paulaschoice.com",
      },
      { retailer: "Sephora", regions: ["US", "CA"] },
      { retailer: "Amazon", regions: ["US", "CA", "UK"] },
    ],
    regionalAvailability: [
      {
        retailer: "Amazon US",
        region: "US",
        url: "https://www.amazon.com/dp/B00949CTQQ",
        priceLocal: 32,
        currencyCode: "USD",
        prescriptionRequired: false,
      },
      {
        retailer: "Amazon CA",
        region: "CA",
        url: "https://www.amazon.ca/dp/B00949CTQQ",
        priceLocal: 42,
        currencyCode: "CAD",
        prescriptionRequired: false,
      },
      {
        retailer: "Amazon JP",
        region: "JP",
        url: "https://www.amazon.co.jp/dp/B00949CTQQ",
        priceLocal: 4500,
        currencyCode: "JPY",
        prescriptionRequired: false,
      },
    ],
    routineStep: "exfoliate",
    description: "Cult-favorite BHA exfoliant for clear, smooth skin",
    notes: "Leave-on exfoliant. Can use AM or PM.",
    isActive: true,
  },
  {
    id: "pc-azelaic-acid-booster",
    name: "10% Azelaic Acid Booster",
    brand: "Paula's Choice",
    activeIngredients: [
      { ingredient: "azelaic-acid", concentration: "10%", verified: true },
      { ingredient: "salicylic-acid", concentration: "0.5%", verified: true },
    ],
    targetConditions: [
      "acne",
      "hyperpigmentation",
      "rosacea",
      "luminosity",
      "texture",
    ],
    targetMechanisms: ["antimicrobial", "anti-inflammatory", "keratolytic"],
    formFactor: "treatment",
    priceRange: "mid",
    priceUSD: 42,
    availability: [
      { retailer: "Paula's Choice", regions: ["Global"] },
      { retailer: "Sephora", regions: ["US", "CA"] },
    ],
    routineStep: "treat",
    description: "Lightweight gel-cream for tone and texture",
    notes: "Can be mixed with moisturizer or applied alone.",
    isActive: true,
  },
  {
    id: "pc-vitamin-c-15",
    name: "C15 Super Booster",
    brand: "Paula's Choice",
    activeIngredients: [
      { ingredient: "vitamin-c", concentration: "15%", verified: true },
    ],
    targetConditions: ["hyperpigmentation", "aging", "luminosity"],
    formFactor: "serum",
    priceRange: "mid",
    priceUSD: 52,
    availability: [{ retailer: "Paula's Choice", regions: ["Global"] }],
    routineStep: "treat",
    description: "Stabilized Vitamin C with vitamin E and ferulic acid",
    notes: "Use in AM. Store in cool, dark place.",
    isActive: true,
  },
  {
    id: "pc-clinical-retinol",
    name: "Clinical 1% Retinol Treatment",
    brand: "Paula's Choice",
    activeIngredients: [
      { ingredient: "retinol", concentration: "1%", verified: true },
    ],
    targetConditions: ["aging", "hyperpigmentation", "texture"],
    formFactor: "treatment",
    priceRange: "premium",
    priceUSD: 62,
    availability: [{ retailer: "Paula's Choice", regions: ["Global"] }],
    routineStep: "treat",
    description: "High-strength retinol for experienced users",
    notes: "Start 1-2x per week. For experienced retinol users only.",
    isActive: true,
  },
  {
    id: "pc-niacinamide-20",
    name: "20% Niacinamide Treatment",
    brand: "Paula's Choice",
    activeIngredients: [
      { ingredient: "niacinamide", concentration: "20%", verified: true },
    ],
    targetConditions: [
      "acne",
      "oiliness",
      "hyperpigmentation",
      "luminosity",
      "texture",
    ],
    targetMechanisms: ["anti-inflammatory"],
    formFactor: "treatment",
    priceRange: "mid",
    priceUSD: 48,
    availability: [{ retailer: "Paula's Choice", regions: ["Global"] }],
    routineStep: "treat",
    description: "Extra-strength niacinamide for stubborn concerns",
    notes: "High concentration - may cause flushing in some.",
    isActive: true,
  },

  // ---------------------------------------------------------------------------
  // CERAVE
  // ---------------------------------------------------------------------------
  {
    id: "cerave-moisturizing-cream",
    name: "Moisturizing Cream",
    brand: "CeraVe",
    activeIngredients: [
      {
        ingredient: "ceramides",
        concentration: "3 essential ceramides",
        verified: true,
      },
      {
        ingredient: "hyaluronic-acid",
        concentration: "present",
        verified: true,
      },
    ],
    targetConditions: ["dryness", "eczema", "sensitivity", "hydration"],
    formFactor: "moisturizer",
    priceRange: "budget",
    priceUSD: 17,
    availability: [
      { retailer: "Amazon", regions: ["US", "CA", "UK"] },
      { retailer: "Target", regions: ["US"] },
      { retailer: "Walgreens", regions: ["US"] },
      { retailer: "Shoppers Drug Mart", regions: ["CA"] },
    ],
    routineStep: "hydrate",
    description: "Rich cream with MVE technology for 24-hour hydration",
    notes: "Can be used on face and body. Fragrance-free.",
    isActive: true,
  },
  {
    id: "cerave-pm-moisturizer",
    name: "PM Facial Moisturizing Lotion",
    brand: "CeraVe",
    activeIngredients: [
      {
        ingredient: "ceramides",
        concentration: "3 essential ceramides",
        verified: true,
      },
      { ingredient: "niacinamide", concentration: "4%", verified: true },
      {
        ingredient: "hyaluronic-acid",
        concentration: "present",
        verified: true,
      },
    ],
    targetConditions: [
      "dryness",
      "sensitivity",
      "acne",
      "hydration",
      "luminosity",
      "texture",
    ],
    targetMechanisms: ["anti-inflammatory"],
    formFactor: "moisturizer",
    priceRange: "budget",
    priceUSD: 15,
    availability: [
      { retailer: "Amazon", regions: ["US", "CA", "UK"] },
      { retailer: "Target", regions: ["US"] },
      { retailer: "Walgreens", regions: ["US"] },
    ],
    routineStep: "hydrate",
    description: "Lightweight night moisturizer with niacinamide",
    notes: "Oil-free, non-comedogenic. Good for oily/combination skin.",
    isActive: true,
  },
  {
    id: "cerave-hydrating-cleanser",
    name: "Hydrating Facial Cleanser",
    brand: "CeraVe",
    activeIngredients: [
      {
        ingredient: "ceramides",
        concentration: "3 essential ceramides",
        verified: true,
      },
      {
        ingredient: "hyaluronic-acid",
        concentration: "present",
        verified: true,
      },
    ],
    targetConditions: ["dryness", "sensitivity", "hydration"],
    formFactor: "cleanser",
    priceRange: "budget",
    priceUSD: 16,
    availability: [
      { retailer: "Amazon", regions: ["US", "CA", "UK"] },
      { retailer: "Target", regions: ["US"] },
    ],
    routineStep: "cleanse",
    description: "Non-foaming cleanser for dry to normal skin",
    notes: "Won't strip skin. Can be used AM and PM.",
    isActive: true,
  },
  {
    id: "cerave-foaming-cleanser",
    name: "Foaming Facial Cleanser",
    brand: "CeraVe",
    activeIngredients: [
      {
        ingredient: "ceramides",
        concentration: "3 essential ceramides",
        verified: true,
      },
      { ingredient: "niacinamide", concentration: "present", verified: true },
    ],
    targetConditions: [
      "acne",
      "oiliness",
      "hydration",
      "luminosity",
      "texture",
    ],
    targetMechanisms: ["anti-inflammatory"],
    formFactor: "cleanser",
    priceRange: "budget",
    priceUSD: 16,
    availability: [
      { retailer: "Amazon", regions: ["US", "CA", "UK"] },
      { retailer: "Target", regions: ["US"] },
    ],
    routineStep: "cleanse",
    description: "Foaming cleanser for oily to normal skin",
    notes: "Removes excess oil without over-drying.",
    isActive: true,
  },
  {
    id: "cerave-resurfacing-retinol",
    name: "Resurfacing Retinol Serum",
    brand: "CeraVe",
    activeIngredients: [
      {
        ingredient: "retinol",
        concentration: "encapsulated retinol",
        verified: true,
      },
      {
        ingredient: "ceramides",
        concentration: "3 essential ceramides",
        verified: true,
      },
      { ingredient: "niacinamide", concentration: "present", verified: true },
    ],
    targetConditions: [
      "aging",
      "acne",
      "hyperpigmentation",
      "texture",
      "hydration",
      "luminosity",
    ],
    targetMechanisms: ["keratolytic", "anti-inflammatory"],
    formFactor: "serum",
    priceRange: "budget",
    priceUSD: 18,
    availability: [
      { retailer: "Amazon", regions: ["US", "CA"] },
      { retailer: "Target", regions: ["US"] },
    ],
    routineStep: "treat",
    description: "Gentle encapsulated retinol with ceramides",
    notes: "Good starter retinol. Less irritating than pure retinol.",
    isActive: true,
  },

  // ---------------------------------------------------------------------------
  // LA ROCHE-POSAY
  // ---------------------------------------------------------------------------
  {
    id: "lrp-cicaplast-baume",
    name: "Cicaplast Baume B5",
    brand: "La Roche-Posay",
    activeIngredients: [
      {
        ingredient: "centella-asiatica",
        concentration: "madecassoside",
        verified: true,
      },
    ],
    targetConditions: ["sensitivity", "eczema", "rosacea", "hydration"],
    formFactor: "moisturizer",
    priceRange: "mid",
    priceUSD: 17,
    availability: [
      { retailer: "Amazon", regions: ["US", "CA", "UK"] },
      { retailer: "Ulta", regions: ["US"] },
      { retailer: "Shoppers Drug Mart", regions: ["CA"] },
    ],
    routineStep: "hydrate",
    description: "Multi-purpose soothing balm for irritated skin",
    notes: "Can be used on face, lips, and body. Great for post-procedure.",
    isActive: true,
  },
  {
    id: "lrp-effaclar-duo",
    name: "Effaclar Duo Acne Treatment",
    brand: "La Roche-Posay",
    activeIngredients: [
      { ingredient: "benzoyl-peroxide", concentration: "5.5%", verified: true },
      { ingredient: "niacinamide", concentration: "present", verified: true },
    ],
    targetConditions: ["acne", "luminosity", "texture"],
    targetMechanisms: ["antimicrobial", "anti-inflammatory"],
    formFactor: "treatment",
    priceRange: "mid",
    priceUSD: 37,
    availability: [
      { retailer: "Amazon", regions: ["US", "CA"] },
      { retailer: "Ulta", regions: ["US"] },
    ],
    regionalAvailability: [
      {
        retailer: "Amazon US",
        region: "US",
        url: "https://www.amazon.com/dp/B01N7T7JKJ",
        priceLocal: 37,
        currencyCode: "USD",
        prescriptionRequired: false,
      },
      {
        retailer: "Amazon CA",
        region: "CA",
        url: "https://www.amazon.ca/dp/B01N7T7JKJ",
        priceLocal: 45,
        currencyCode: "CAD",
        prescriptionRequired: false,
      },
      {
        retailer: "Pharmacy (Japan)",
        region: "JP",
        prescriptionRequired: true,
        prescriptionNote:
          "Benzoyl peroxide >2.5% requires prescription in Japan. Consult 皮膚科.",
      },
    ],
    routineStep: "treat",
    description: "Dual-action acne treatment with benzoyl peroxide",
    notes: "Apply to acne-prone areas. Can bleach fabrics.",
    isActive: true,
  },
  {
    id: "lrp-anthelios-spf50",
    name: "Anthelios Melt-in Milk SPF 60",
    brand: "La Roche-Posay",
    activeIngredients: [],
    targetConditions: ["aging", "hyperpigmentation"],
    formFactor: "sunscreen",
    priceRange: "mid",
    priceUSD: 36,
    availability: [
      { retailer: "Amazon", regions: ["US", "CA"] },
      { retailer: "Ulta", regions: ["US"] },
    ],
    routineStep: "protect",
    description: "High protection sunscreen with no white cast",
    notes: "Essential for any anti-aging or brightening routine.",
    isActive: true,
  },
  {
    id: "lrp-toleriane-moisturizer",
    name: "Toleriane Double Repair Face Moisturizer",
    brand: "La Roche-Posay",
    activeIngredients: [
      { ingredient: "ceramides", concentration: "ceramide-3", verified: true },
      { ingredient: "niacinamide", concentration: "present", verified: true },
    ],
    targetConditions: [
      "dryness",
      "sensitivity",
      "hydration",
      "luminosity",
      "texture",
    ],
    formFactor: "moisturizer",
    priceRange: "mid",
    priceUSD: 21,
    availability: [
      { retailer: "Amazon", regions: ["US", "CA"] },
      { retailer: "Ulta", regions: ["US"] },
    ],
    routineStep: "hydrate",
    description: "48-hour hydration with barrier repair",
    notes: "Fragrance-free. Good for sensitive skin.",
    isActive: true,
  },

  // ---------------------------------------------------------------------------
  // COSRX (K-BEAUTY)
  // ---------------------------------------------------------------------------
  {
    id: "cosrx-snail-mucin",
    name: "Advanced Snail 96 Mucin Power Essence",
    brand: "COSRX",
    activeIngredients: [
      {
        ingredient: "hyaluronic-acid",
        concentration: "present",
        verified: true,
      },
    ],
    targetConditions: ["dryness", "dehydration", "hydration"],
    formFactor: "essence",
    priceRange: "budget",
    priceUSD: 22,
    availability: [
      { retailer: "Amazon", regions: ["US", "CA", "UK"] },
      { retailer: "Ulta", regions: ["US"] },
      { retailer: "Yesstyle", regions: ["Global"] },
    ],
    routineStep: "hydrate",
    description: "96% snail secretion filtrate for hydration and repair",
    notes: "Lightweight, layerable. Great for glass skin routine.",
    isActive: true,
  },
  {
    id: "cosrx-bha-blackhead",
    name: "BHA Blackhead Power Liquid",
    brand: "COSRX",
    activeIngredients: [
      {
        ingredient: "salicylic-acid",
        concentration: "4% betaine salicylate",
        verified: true,
      },
    ],
    targetConditions: ["acne", "oiliness", "texture"],
    targetMechanisms: ["keratolytic", "comedolytic"],
    formFactor: "exfoliant",
    priceRange: "budget",
    priceUSD: 26,
    availability: [
      { retailer: "Amazon", regions: ["US", "CA", "UK"] },
      { retailer: "Ulta", regions: ["US"] },
      { retailer: "Yesstyle", regions: ["Global"] },
    ],
    routineStep: "exfoliate",
    description: "Gentle BHA exfoliant with willow bark",
    notes:
      "Gentler than pure salicylic acid. Good for sensitive acne-prone skin.",
    isActive: true,
  },
  {
    id: "cosrx-centella-blemish",
    name: "Centella Blemish Cream",
    brand: "COSRX",
    activeIngredients: [
      {
        ingredient: "centella-asiatica",
        concentration: "high",
        verified: true,
      },
    ],
    targetConditions: ["acne", "sensitivity", "rosacea", "hydration"],
    formFactor: "treatment",
    priceRange: "budget",
    priceUSD: 18,
    availability: [
      { retailer: "Amazon", regions: ["US", "CA", "UK"] },
      { retailer: "Yesstyle", regions: ["Global"] },
    ],
    routineStep: "treat",
    description: "Spot treatment for blemishes with centella",
    notes: "Apply to spots or all over as needed.",
    isActive: true,
  },
  {
    id: "cosrx-niacinamide-15",
    name: "The Niacinamide 15 Serum",
    brand: "COSRX",
    activeIngredients: [
      { ingredient: "niacinamide", concentration: "15%", verified: true },
    ],
    targetConditions: [
      "acne",
      "oiliness",
      "hyperpigmentation",
      "luminosity",
      "texture",
    ],
    targetMechanisms: ["anti-inflammatory"],
    formFactor: "serum",
    priceRange: "budget",
    priceUSD: 23,
    availability: [
      { retailer: "Amazon", regions: ["US", "CA", "UK"] },
      { retailer: "Ulta", regions: ["US"] },
    ],
    routineStep: "treat",
    description: "High-strength niacinamide for pores and tone",
    notes: "Higher concentration than The Ordinary. May cause flushing.",
    isActive: true,
  },

  // ---------------------------------------------------------------------------
  // DIFFERIN (OTC RETINOID)
  // ---------------------------------------------------------------------------
  {
    id: "differin-gel",
    name: "Adapalene Gel 0.1%",
    brand: "Differin",
    activeIngredients: [
      { ingredient: "adapalene", concentration: "0.1%", verified: true },
    ],
    targetConditions: ["acne", "aging", "texture"],
    targetMechanisms: ["keratolytic", "comedolytic", "anti-inflammatory"],
    formFactor: "treatment",
    priceRange: "budget",
    priceUSD: 15,
    availability: [
      { retailer: "Amazon", regions: ["US"] },
      { retailer: "Target", regions: ["US"] },
      { retailer: "Walgreens", regions: ["US"] },
    ],
    regionalAvailability: [
      {
        retailer: "Amazon US",
        region: "US",
        url: "https://www.amazon.com/dp/B07L1PHSY9",
        priceLocal: 15,
        currencyCode: "USD",
        prescriptionRequired: false,
      },
      {
        retailer: "Amazon CA",
        region: "CA",
        url: "https://www.amazon.ca/dp/B07L1PHSY9",
        priceLocal: 22,
        currencyCode: "CAD",
        prescriptionRequired: false,
      },
      {
        retailer: "Pharmacy (Japan)",
        region: "JP",
        prescriptionRequired: true,
        prescriptionNote:
          "Adapalene requires prescription in Japan (処方箋が必要). Consult 皮膚科 (dermatologist).",
      },
    ],
    routineStep: "treat",
    description: "Only OTC retinoid approved by FDA for acne",
    notes:
      "Start every other day. Expect purging for 4-6 weeks. Always use SPF.",
    isActive: true,
  },

  // ---------------------------------------------------------------------------
  // SKINCEUTICALS (PREMIUM)
  // ---------------------------------------------------------------------------
  {
    id: "sc-ce-ferulic",
    name: "C E Ferulic",
    brand: "SkinCeuticals",
    activeIngredients: [
      { ingredient: "vitamin-c", concentration: "15%", verified: true },
    ],
    targetConditions: ["hyperpigmentation", "aging", "luminosity"],
    formFactor: "serum",
    priceRange: "premium",
    priceUSD: 182,
    availability: [
      { retailer: "SkinCeuticals", regions: ["Global"] },
      { retailer: "Dermstore", regions: ["US"] },
      { retailer: "Sephora", regions: ["US", "CA"] },
    ],
    routineStep: "treat",
    description: "Gold standard Vitamin C serum with E and Ferulic",
    notes:
      "Based on Duke patent research. 8x photoprotection when used with SPF.",
    isActive: true,
  },
  {
    id: "sc-retinol-0.5",
    name: "Retinol 0.5 Refining Night Cream",
    brand: "SkinCeuticals",
    activeIngredients: [
      { ingredient: "retinol", concentration: "0.5%", verified: true },
    ],
    targetConditions: ["aging", "hyperpigmentation", "texture"],
    formFactor: "treatment",
    priceRange: "premium",
    priceUSD: 98,
    availability: [
      { retailer: "SkinCeuticals", regions: ["Global"] },
      { retailer: "Dermstore", regions: ["US"] },
    ],
    routineStep: "treat",
    description: "Stabilized retinol with bisabolol for sensitive skin",
    notes: "Good for retinol beginners. Less irritating formula.",
    isActive: true,
  },

  // ---------------------------------------------------------------------------
  // NATURIUM
  // ---------------------------------------------------------------------------
  {
    id: "naturium-tranexamic-acid",
    name: "Tranexamic Topical Acid 5%",
    brand: "Naturium",
    activeIngredients: [
      { ingredient: "tranexamic-acid", concentration: "5%", verified: true },
      { ingredient: "niacinamide", concentration: "5%", verified: true },
      { ingredient: "kojic-acid", concentration: "2%", verified: true },
    ],
    targetConditions: ["hyperpigmentation", "luminosity", "texture"],
    formFactor: "serum",
    priceRange: "budget",
    priceUSD: 18,
    availability: [
      { retailer: "Target", regions: ["US"] },
      { retailer: "Amazon", regions: ["US"] },
    ],
    routineStep: "treat",
    description: "Multi-acid brightening complex",
    notes: "Contains multiple brightening agents. Great value.",
    isActive: true,
  },
  {
    id: "naturium-retinol-complex",
    name: "Retinol Complex Serum",
    brand: "Naturium",
    activeIngredients: [
      { ingredient: "retinol", concentration: "0.5%", verified: true },
    ],
    targetConditions: ["aging", "hyperpigmentation", "texture"],
    formFactor: "serum",
    priceRange: "budget",
    priceUSD: 20,
    availability: [
      { retailer: "Target", regions: ["US"] },
      { retailer: "Amazon", regions: ["US"] },
    ],
    routineStep: "treat",
    description: "Encapsulated retinol with bakuchiol",
    notes: "Gentle formula with supporting ingredients.",
    isActive: true,
  },

  // ---------------------------------------------------------------------------
  // AVEENO
  // ---------------------------------------------------------------------------
  {
    id: "aveeno-eczema-therapy",
    name: "Eczema Therapy Daily Moisturizing Cream",
    brand: "Aveeno",
    activeIngredients: [
      { ingredient: "colloidal-oatmeal", concentration: "1%", verified: true },
      { ingredient: "ceramides", concentration: "present", verified: true },
    ],
    targetConditions: ["eczema", "sensitivity", "dryness", "hydration"],
    formFactor: "moisturizer",
    priceRange: "budget",
    priceUSD: 15,
    availability: [
      { retailer: "Amazon", regions: ["US", "CA"] },
      { retailer: "Target", regions: ["US"] },
      { retailer: "Walgreens", regions: ["US"] },
    ],
    routineStep: "hydrate",
    description: "FDA-approved for eczema relief with colloidal oatmeal",
    notes: "Fragrance-free. Safe for sensitive skin.",
    isActive: true,
  },
];

// =============================================================================
// Helper Functions
// =============================================================================

/**
 * Get product by ID
 */
export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id && p.isActive);
}

/**
 * Get all active products
 */
export function getActiveProducts(): Product[] {
  return PRODUCTS.filter((p) => p.isActive);
}

/**
 * Get products for a specific condition
 */
export function getProductsForCondition(condition: ConditionName): Product[] {
  return PRODUCTS.filter(
    (p) => p.isActive && p.targetConditions.includes(condition),
  );
}

/**
 * Get products containing a specific ingredient
 */
export function getProductsByIngredient(ingredientId: string): Product[] {
  return PRODUCTS.filter(
    (p) =>
      p.isActive &&
      p.activeIngredients.some((ai) => ai.ingredient === ingredientId),
  );
}

/**
 * Get products by brand
 */
export function getProductsByBrand(brand: string): Product[] {
  return PRODUCTS.filter(
    (p) => p.isActive && p.brand.toLowerCase() === brand.toLowerCase(),
  );
}

/**
 * Get products by price range
 */
export function getProductsByPriceRange(priceRange: PriceRange): Product[] {
  return PRODUCTS.filter((p) => p.isActive && p.priceRange === priceRange);
}

/**
 * Get products by routine step
 */
export function getProductsByRoutineStep(step: RoutineStep): Product[] {
  return PRODUCTS.filter((p) => p.isActive && p.routineStep === step);
}

/**
 * Get products available in a specific region
 */
export function getProductsForRegion(region: string): Product[] {
  return PRODUCTS.filter(
    (p) =>
      p.isActive &&
      p.availability.some(
        (a) => a.regions.includes(region) || a.regions.includes("Global"),
      ),
  );
}

/**
 * Search products by name or brand
 */
export function searchProducts(query: string): Product[] {
  const lowerQuery = query.toLowerCase();
  return PRODUCTS.filter(
    (p) =>
      p.isActive &&
      (p.name.toLowerCase().includes(lowerQuery) ||
        p.brand.toLowerCase().includes(lowerQuery)),
  );
}

/**
 * Get all unique brands
 */
export function getAllBrands(): string[] {
  const brands = new Set(
    PRODUCTS.filter((p) => p.isActive).map((p) => p.brand),
  );
  return Array.from(brands).sort();
}

/**
 * Get database statistics
 */
export function getProductStats() {
  const active = PRODUCTS.filter((p) => p.isActive);
  return {
    totalProducts: active.length,
    brands: getAllBrands().length,
    byCondition: Object.fromEntries(
      [
        "acne",
        "hyperpigmentation",
        "rosacea",
        "eczema",
        "aging",
        "dryness",
        "sensitivity",
        "oiliness",
        "dehydration",
      ].map((c) => [c, getProductsForCondition(c as ConditionName).length]),
    ),
    byPriceRange: {
      budget: active.filter((p) => p.priceRange === "budget").length,
      mid: active.filter((p) => p.priceRange === "mid").length,
      premium: active.filter((p) => p.priceRange === "premium").length,
    },
  };
}

// =============================================================================
// Regional Availability Helpers
// =============================================================================

/**
 * Get products available in a specific region with Rx filtering
 * @param region - The region to filter by
 * @param includeRxOnly - Whether to include prescription-only products (default: false)
 * @returns Products available OTC in that region (or all if includeRxOnly=true)
 */
export function getProductsForRegionWithRx(
  region: Region,
  includeRxOnly: boolean = false,
): Product[] {
  return PRODUCTS.filter((p) => {
    if (!p.isActive) return false;

    // Check regional availability if defined
    if (p.regionalAvailability && p.regionalAvailability.length > 0) {
      const regionAvail = p.regionalAvailability.find(
        (a) => a.region === region || a.region === "Global",
      );
      if (!regionAvail) return false;
      if (!includeRxOnly && regionAvail.prescriptionRequired) return false;
      return true;
    }

    // Fall back to legacy availability
    return p.availability.some(
      (a) => a.regions.includes(region) || a.regions.includes("Global"),
    );
  });
}

/**
 * Get regional availability info for a product
 * @param productId - The product ID
 * @param region - The region to check
 * @returns RegionalAvailability or undefined if not available
 */
export function getRegionalAvailability(
  productId: string,
  region: Region,
): RegionalAvailability | undefined {
  const product = getProductById(productId);
  if (!product?.regionalAvailability) return undefined;

  return product.regionalAvailability.find(
    (a) => a.region === region || a.region === "Global",
  );
}

/**
 * Check if a product requires prescription in a specific region
 * @param productId - The product ID
 * @param region - The region to check
 * @returns { required: boolean, note?: string } or undefined if no regional info
 */
export function checkPrescriptionStatus(
  productId: string,
  region: Region,
): { required: boolean; note?: string } | undefined {
  const avail = getRegionalAvailability(productId, region);
  if (!avail) return undefined;

  return {
    required: avail.prescriptionRequired || false,
    note: avail.prescriptionNote,
  };
}

/**
 * Get OTC alternatives for a product that requires Rx in a region
 * @param productId - The product requiring Rx
 * @param region - The region where it requires Rx
 * @returns Array of OTC alternative products with same targetConditions
 */
export function getOtcAlternatives(
  productId: string,
  region: Region,
): Product[] {
  const product = getProductById(productId);
  if (!product) return [];

  // Find products targeting same conditions that are OTC in this region
  return PRODUCTS.filter((p) => {
    if (!p.isActive || p.id === productId) return false;

    // Must share at least one target condition
    const sharesCondition = p.targetConditions.some((c) =>
      product.targetConditions.includes(c),
    );
    if (!sharesCondition) return false;

    // Must be available OTC in this region
    if (p.regionalAvailability) {
      const regionAvail = p.regionalAvailability.find(
        (a) => a.region === region || a.region === "Global",
      );
      if (!regionAvail) return false;
      if (regionAvail.prescriptionRequired) return false;
    }

    return true;
  });
}

// =============================================================================
// Acne Subtype Helpers
// =============================================================================

/**
 * Get products that target a specific acne subtype via treatment mechanisms
 * @param subtype - The acne subtype to find products for
 * @returns Products with matching treatment mechanisms
 */
export function getProductsForAcneSubtype(subtype: AcneSubtype): Product[] {
  const targetMechanisms = ACNE_SUBTYPE_MECHANISMS[subtype];

  return PRODUCTS.filter(
    (p) =>
      p.isActive &&
      p.targetConditions.includes("acne") &&
      p.targetMechanisms?.some((m) => targetMechanisms.includes(m)),
  );
}

/**
 * Get products matching specific treatment mechanisms
 * @param mechanisms - Array of mechanisms to match
 * @returns Products with at least one matching mechanism
 */
export function getProductsByMechanism(
  mechanisms: TreatmentMechanism[],
): Product[] {
  return PRODUCTS.filter(
    (p) =>
      p.isActive && p.targetMechanisms?.some((m) => mechanisms.includes(m)),
  );
}

/**
 * Get products for mixed acne presentation (multiple subtypes)
 * Prioritizes products that cover multiple mechanisms
 * @param subtypes - Array of acne subtypes present
 * @returns Products sorted by mechanism coverage
 */
export function getProductsForMixedAcne(subtypes: AcneSubtype[]): Product[] {
  // Collect all relevant mechanisms
  const allMechanisms = new Set<TreatmentMechanism>();
  subtypes.forEach((subtype) => {
    ACNE_SUBTYPE_MECHANISMS[subtype].forEach((m) => allMechanisms.add(m));
  });

  const targetMechanisms = Array.from(allMechanisms);

  // Get products with matching mechanisms and score by coverage
  const productsWithScore = PRODUCTS.filter(
    (p) =>
      p.isActive &&
      p.targetConditions.includes("acne") &&
      p.targetMechanisms?.some((m) => targetMechanisms.includes(m)),
  ).map((p) => ({
    product: p,
    coverage:
      p.targetMechanisms?.filter((m) => targetMechanisms.includes(m)).length ||
      0,
  }));

  // Sort by coverage (highest first)
  productsWithScore.sort((a, b) => b.coverage - a.coverage);

  return productsWithScore.map((ps) => ps.product);
}
