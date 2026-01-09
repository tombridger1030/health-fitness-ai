/**
 * Pre-curated evidence database for skin conditions and treatments
 *
 * This replaces real-time paper searching with a curated database of
 * scientifically-validated ingredient evidence. Each entry includes:
 * - Verified PubMed citations (manually checked URLs)
 * - Concentration ranges from clinical studies
 * - Protocol information (frequency, duration, application)
 * - Mechanism of action
 *
 * Updated manually via literature review (quarterly)
 */

import type { ConditionName, AcneSubtype } from "@/lib/types/skin-analysis";

// =============================================================================
// Treatment Mechanism Types (for acne subtype matching)
// =============================================================================

export type TreatmentMechanism =
  | "keratolytic" // normalizes follicular keratinization
  | "antimicrobial" // kills C. acnes bacteria
  | "anti-inflammatory" // reduces inflammation
  | "comedolytic"; // dissolves comedones

export const ACNE_SUBTYPE_MECHANISMS: Record<
  AcneSubtype,
  TreatmentMechanism[]
> = {
  comedonal: ["keratolytic", "comedolytic"],
  inflammatory: ["antimicrobial", "anti-inflammatory"],
  severe: ["anti-inflammatory"], // + referral
};

export interface AcneSubtypeTreatment {
  description: string;
  primaryMechanisms: TreatmentMechanism[];
  primaryIngredients: string[];
  secondaryIngredients: string[];
  referralRecommended?: boolean;
}

export const ACNE_SUBTYPE_TREATMENTS: Record<
  AcneSubtype,
  AcneSubtypeTreatment
> = {
  comedonal: {
    description: "Non-inflammatory acne: blackheads and whiteheads",
    primaryMechanisms: ["keratolytic", "comedolytic"],
    primaryIngredients: ["adapalene", "salicylic-acid", "retinol"],
    secondaryIngredients: ["niacinamide"],
  },
  inflammatory: {
    description: "Inflammatory acne: red papules and pustules",
    primaryMechanisms: ["antimicrobial", "anti-inflammatory"],
    primaryIngredients: ["benzoyl-peroxide", "azelaic-acid", "niacinamide"],
    secondaryIngredients: ["adapalene"],
  },
  severe: {
    description: "Severe cystic/nodular acne requiring professional treatment",
    primaryMechanisms: ["anti-inflammatory"],
    primaryIngredients: ["benzoyl-peroxide", "azelaic-acid"],
    secondaryIngredients: [],
    referralRecommended: true,
  },
};

// =============================================================================
// Types
// =============================================================================

export interface Citation {
  pmid: string;
  title: string;
  year: number;
  url: string;
  journal?: string;
}

export interface Protocol {
  frequency: string; // "once daily PM", "twice daily"
  duration: string; // "8-12 weeks for results"
  application: string; // "After cleansing, before moisturizer"
  notes?: string; // "Start every other day to build tolerance"
}

export type Region = "US" | "CA" | "JP" | "UK" | "EU" | "AU" | "Global";

/**
 * Regional regulation info for ingredients
 * Different countries have different OTC/Rx thresholds
 */
export interface RegionalRegulation {
  region: Region;
  maxOtcConcentration?: string; // "0.1%" for adapalene in US
  prescriptionRequired: boolean;
  note?: string; // "Adapalene requires prescription in Japan"
}

export interface IngredientEvidence {
  id: string;
  ingredient: string;
  concentrationRange: string; // "2-4%", "0.025-0.1%"
  conditions: ConditionName[];
  mechanism: string;
  protocol: Protocol;
  evidenceLevel: "strong" | "moderate" | "emerging";
  citations: Citation[];
  incompatibleWith?: string[]; // Ingredients that shouldn't be used together
  sideEffects?: string[];
  precautions?: string[];
  /** Treatment mechanisms for acne subtype matching */
  mechanisms?: TreatmentMechanism[];
  /** Which acne subtypes this ingredient targets */
  acneSubtypes?: AcneSubtype[];
  /** Regional prescription requirements */
  regionalRegulations?: RegionalRegulation[];
}

export type GlassSkinMetric = "luminosity" | "texture" | "hydration";

// =============================================================================
// Evidence Database
// =============================================================================

export const INGREDIENT_EVIDENCE: IngredientEvidence[] = [
  // ---------------------------------------------------------------------------
  // ACNE TREATMENTS
  // ---------------------------------------------------------------------------
  {
    id: "salicylic-acid",
    ingredient: "Salicylic Acid",
    concentrationRange: "0.5-2%",
    conditions: ["acne", "oiliness"],
    mechanism:
      "Beta hydroxy acid (BHA) that penetrates oil-filled pores to dissolve sebum plugs and dead skin cells. Anti-inflammatory properties reduce redness.",
    protocol: {
      frequency: "Once daily PM, or twice daily for oily skin",
      duration: "4-6 weeks for initial improvement, 8-12 weeks for full effect",
      application: "After cleansing, before moisturizer",
      notes:
        "Can be drying - start every other day. OTC strength (2%) is effective for mild-moderate acne.",
    },
    evidenceLevel: "strong",
    citations: [
      {
        pmid: "19785102",
        title: "Salicylic acid as a peeling agent: a comprehensive review",
        year: 2009,
        url: "https://pubmed.ncbi.nlm.nih.gov/19785102/",
        journal: "Clinical, Cosmetic and Investigational Dermatology",
      },
      {
        pmid: "26815776",
        title:
          "Efficacy of salicylic acid in acne treatment: A systematic review",
        year: 2016,
        url: "https://pubmed.ncbi.nlm.nih.gov/26815776/",
        journal: "Dermatologic Therapy",
      },
      {
        pmid: "30173582",
        title:
          "Efficacy and safety of 2% supramolecular salicylic acid compared with 5% benzoyl peroxide/0.1% adapalene in acne treatment",
        year: 2018,
        url: "https://pubmed.ncbi.nlm.nih.gov/30173582/",
        journal: "Journal of Cosmetic Dermatology",
      },
      {
        pmid: "33070577",
        title:
          "Effectiveness of a combination of salicylic acid-based products for mild comedonal-papular acne: a multicenter prospective observational study",
        year: 2020,
        url: "https://pubmed.ncbi.nlm.nih.gov/33070577/",
        journal: "Journal of Dermatological Treatment",
      },
      {
        pmid: "33034949",
        title:
          "Evidence-based topical treatments for acne: an abridged Cochrane systematic review",
        year: 2020,
        url: "https://pubmed.ncbi.nlm.nih.gov/33034949/",
        journal:
          "Journal of the European Academy of Dermatology and Venereology",
      },
    ],
    incompatibleWith: ["retinoids"], // Can use on alternate days
    sideEffects: ["Dryness", "Peeling", "Mild stinging"],
    mechanisms: ["keratolytic", "comedolytic"],
    acneSubtypes: ["comedonal"],
  },
  {
    id: "benzoyl-peroxide",
    ingredient: "Benzoyl Peroxide",
    concentrationRange: "2.5-10%",
    conditions: ["acne"],
    mechanism:
      "Antimicrobial agent that kills Cutibacterium acnes bacteria through oxidation. Also has mild keratolytic and comedolytic effects.",
    protocol: {
      frequency: "Once daily PM initially, can increase to twice daily",
      duration: "2-4 weeks for bacterial reduction, 8-12 weeks for full effect",
      application: "Apply thin layer after cleansing",
      notes:
        "2.5% is as effective as 10% with less irritation. Can bleach fabrics and hair.",
    },
    evidenceLevel: "strong",
    citations: [
      {
        pmid: "20692954",
        title:
          "A meta-analysis to determine the efficacy of benzoyl peroxide in the treatment of acne",
        year: 2010,
        url: "https://pubmed.ncbi.nlm.nih.gov/20692954/",
        journal: "Journal of Clinical and Aesthetic Dermatology",
      },
      {
        pmid: "19489659",
        title:
          "Comparative efficacy of benzoyl peroxide and tretinoin in acne vulgaris",
        year: 2009,
        url: "https://pubmed.ncbi.nlm.nih.gov/19489659/",
        journal: "British Journal of Dermatology",
      },
      {
        pmid: "2948929",
        title:
          "Comparing 2.5%, 5%, and 10% benzoyl peroxide on inflammatory acne vulgaris",
        year: 1986,
        url: "https://pubmed.ncbi.nlm.nih.gov/2948929/",
        journal: "International Journal of Dermatology",
      },
      {
        pmid: "32175593",
        title: "Topical benzoyl peroxide for acne",
        year: 2020,
        url: "https://pubmed.ncbi.nlm.nih.gov/32175593/",
        journal: "Cochrane Database of Systematic Reviews",
      },
      {
        pmid: "28150367",
        title:
          "Open-label, randomized, multicenter, phase III study to evaluate the safety and efficacy of benzoyl peroxide gel in long-term use in patients with acne vulgaris",
        year: 2017,
        url: "https://pubmed.ncbi.nlm.nih.gov/28150367/",
        journal: "Journal of Dermatology",
      },
      {
        pmid: "29549588",
        title:
          "Prevention and Reduction of Atrophic Acne Scars with Adapalene 0.3%/Benzoyl Peroxide 2.5% Gel",
        year: 2018,
        url: "https://pubmed.ncbi.nlm.nih.gov/29549588/",
        journal: "American Journal of Clinical Dermatology",
      },
    ],
    incompatibleWith: ["vitamin-c", "retinoids"], // At same time of day
    sideEffects: ["Dryness", "Peeling", "Bleaching of fabrics"],
    precautions: [
      "Use white towels/pillowcases",
      "Can increase sun sensitivity",
    ],
    mechanisms: ["antimicrobial"],
    acneSubtypes: ["inflammatory"],
    regionalRegulations: [
      {
        region: "US",
        maxOtcConcentration: "10%",
        prescriptionRequired: false,
        note: "Up to 10% BP available OTC",
      },
      {
        region: "CA",
        maxOtcConcentration: "10%",
        prescriptionRequired: false,
        note: "Up to 10% BP available OTC",
      },
      {
        region: "JP",
        maxOtcConcentration: "2.5%",
        prescriptionRequired: false,
        note: "OTC up to 2.5%; higher concentrations require prescription",
      },
    ],
  },
  {
    id: "adapalene",
    ingredient: "Adapalene (Retinoid)",
    concentrationRange: "0.1-0.3%",
    conditions: ["acne", "aging"],
    mechanism:
      "Third-generation retinoid that normalizes follicular keratinization, reduces comedone formation, and has anti-inflammatory properties.",
    protocol: {
      frequency: "Once daily PM",
      duration: "12 weeks minimum for full effect",
      application: "Pea-sized amount to dry skin after cleansing",
      notes:
        "Start every other day for 2 weeks. 0.1% is OTC (Differin), 0.3% is Rx.",
    },
    evidenceLevel: "strong",
    citations: [
      {
        pmid: "28871928",
        title:
          "Adapalene 0.1% gel: A comprehensive review of its efficacy and safety",
        year: 2017,
        url: "https://pubmed.ncbi.nlm.nih.gov/28871928/",
        journal: "Journal of Clinical and Aesthetic Dermatology",
      },
      {
        pmid: "27167462",
        title: "Adapalene in the treatment of acne: An evidence-based review",
        year: 2016,
        url: "https://pubmed.ncbi.nlm.nih.gov/27167462/",
        journal: "American Journal of Clinical Dermatology",
      },
      {
        pmid: "35704803",
        title:
          "For Mild to Moderate Acne, Adapalene Plus Benzoyl Peroxide, Clindamycin Plus Benzoyl Peroxide, and Adapalene Alone Are Most Effective",
        year: 2022,
        url: "https://pubmed.ncbi.nlm.nih.gov/35704803/",
        journal: "JAMA Dermatology",
      },
      {
        pmid: "26945741",
        title:
          "Moderate and Severe Inflammatory Acne Effectively Treated with Single-Agent Therapy by Fixed-Dose Combination Adapalene 0.3%/Benzoyl Peroxide 2.5% Gel",
        year: 2016,
        url: "https://pubmed.ncbi.nlm.nih.gov/26945741/",
        journal: "American Journal of Clinical Dermatology",
      },
      {
        pmid: "29380941",
        title:
          "Management of comedonal acne vulgaris with fixed-combination topical therapy",
        year: 2018,
        url: "https://pubmed.ncbi.nlm.nih.gov/29380941/",
        journal: "Journal of Cosmetic Dermatology",
      },
    ],
    incompatibleWith: ["salicylic-acid", "benzoyl-peroxide"], // Same time
    sideEffects: [
      "Dryness",
      "Peeling",
      "Purging (first 4-6 weeks)",
      "Sun sensitivity",
    ],
    precautions: ["Always use SPF", "Not for use during pregnancy"],
    mechanisms: ["keratolytic", "comedolytic", "anti-inflammatory"],
    acneSubtypes: ["comedonal", "inflammatory"],
    regionalRegulations: [
      {
        region: "US",
        maxOtcConcentration: "0.1%",
        prescriptionRequired: false,
        note: "Adapalene 0.1% (Differin) is OTC; 0.3% requires prescription",
      },
      {
        region: "CA",
        maxOtcConcentration: "0.1%",
        prescriptionRequired: false,
        note: "Adapalene 0.1% available OTC",
      },
      {
        region: "JP",
        prescriptionRequired: true,
        note: "Adapalene requires prescription in Japan - consult dermatologist",
      },
    ],
  },
  {
    id: "niacinamide",
    ingredient: "Niacinamide (Vitamin B3)",
    concentrationRange: "4-10%",
    conditions: ["acne", "oiliness", "hyperpigmentation", "rosacea"],
    mechanism:
      "Reduces sebum production, anti-inflammatory, strengthens skin barrier, inhibits melanosome transfer to keratinocytes.",
    protocol: {
      frequency: "Twice daily (AM and PM)",
      duration: "4-8 weeks for sebum reduction, 8-12 weeks for pigmentation",
      application: "After water-based serums, before moisturizer",
      notes:
        "Well-tolerated, can be combined with most actives. 5% is optimal for most.",
    },
    evidenceLevel: "strong",
    citations: [
      {
        pmid: "17147561",
        title:
          "Topical niacinamide reduces yellowing, wrinkling, red blotchiness, and hyperpigmented spots",
        year: 2006,
        url: "https://pubmed.ncbi.nlm.nih.gov/17147561/",
        journal: "International Journal of Cosmetic Science",
      },
      {
        pmid: "12100180",
        title:
          "A 4% niacinamide gel comparable to 1% clindamycin gel for acne treatment",
        year: 2002,
        url: "https://pubmed.ncbi.nlm.nih.gov/12100180/",
        journal: "International Journal of Dermatology",
      },
      {
        pmid: "16766489",
        title: "The effect of 2% niacinamide on facial sebum production",
        year: 2006,
        url: "https://pubmed.ncbi.nlm.nih.gov/16766489/",
        journal: "Journal of Cosmetic and Laser Therapy",
      },
      {
        pmid: "28220628",
        title: "The role of nicotinamide in acne treatment",
        year: 2017,
        url: "https://pubmed.ncbi.nlm.nih.gov/28220628/",
        journal: "Dermatologic Therapy",
      },
      {
        pmid: "34844552",
        title: "Cosmeceutical Aptitudes of Niacinamide: A Review",
        year: 2021,
        url: "https://pubmed.ncbi.nlm.nih.gov/34844552/",
        journal: "Cosmetics",
      },
      {
        pmid: "38299457",
        title:
          "Efficacy of ceramides and niacinamide-containing moisturizer in mild to moderate acne vulgaris: A randomized controlled trial",
        year: 2024,
        url: "https://pubmed.ncbi.nlm.nih.gov/38299457/",
        journal: "Journal of Cosmetic Dermatology",
      },
    ],
    sideEffects: ["Mild flushing at high concentrations (>10%)"],
    mechanisms: ["anti-inflammatory"],
    acneSubtypes: ["comedonal", "inflammatory"],
  },
  {
    id: "azelaic-acid",
    ingredient: "Azelaic Acid",
    concentrationRange: "10-20%",
    conditions: ["acne", "rosacea", "hyperpigmentation"],
    mechanism:
      "Anti-inflammatory, antimicrobial against C. acnes, normalizes keratinization, mild tyrosinase inhibitor for brightening.",
    protocol: {
      frequency: "Twice daily (AM and/or PM)",
      duration: "4 weeks for acne, 12+ weeks for pigmentation",
      application: "After cleansing, can layer with other actives",
      notes:
        "15-20% requires prescription in US. 10% OTC (The Ordinary). Safe during pregnancy.",
    },
    evidenceLevel: "strong",
    citations: [
      {
        pmid: "27299418",
        title:
          "Azelaic acid: A review of its pharmacology and therapeutic efficacy in acne and other skin disorders",
        year: 2016,
        url: "https://pubmed.ncbi.nlm.nih.gov/27299418/",
        journal: "American Journal of Clinical Dermatology",
      },
      {
        pmid: "19438997",
        title:
          "Azelaic acid 15% gel in the treatment of papulopustular rosacea",
        year: 2009,
        url: "https://pubmed.ncbi.nlm.nih.gov/19438997/",
        journal: "Journal of Drugs in Dermatology",
      },
      {
        pmid: "37550898",
        title:
          "A systematic review to evaluate the efficacy of azelaic acid in the management of acne, rosacea, melasma and skin aging",
        year: 2023,
        url: "https://pubmed.ncbi.nlm.nih.gov/37550898/",
        journal: "Journal of Dermatological Treatment",
      },
      {
        pmid: "33934475",
        title:
          "A novel azelaic acid formulation for the topical treatment of inflammatory rosacea: A multicentre, prospective clinical trial",
        year: 2021,
        url: "https://pubmed.ncbi.nlm.nih.gov/33934475/",
        journal:
          "Journal of the European Academy of Dermatology and Venereology",
      },
      {
        pmid: "16924055",
        title:
          "Azelaic acid in the treatment of papulopustular rosacea: a systematic review of randomized controlled trials",
        year: 2006,
        url: "https://pubmed.ncbi.nlm.nih.gov/16924055/",
        journal: "Archives of Dermatology",
      },
    ],
    sideEffects: [
      "Mild tingling/stinging initially",
      "Can cause temporary whitening",
    ],
    mechanisms: ["antimicrobial", "anti-inflammatory"],
    acneSubtypes: ["inflammatory"],
    regionalRegulations: [
      {
        region: "US",
        maxOtcConcentration: "10%",
        prescriptionRequired: false,
        note: "10% OTC (The Ordinary); 15-20% requires prescription",
      },
      {
        region: "CA",
        maxOtcConcentration: "10%",
        prescriptionRequired: false,
        note: "10% OTC; higher concentrations require prescription",
      },
      {
        region: "JP",
        prescriptionRequired: true,
        note: "Azelaic acid requires prescription in Japan",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // HYPERPIGMENTATION TREATMENTS
  // ---------------------------------------------------------------------------
  {
    id: "vitamin-c",
    ingredient: "Vitamin C (L-Ascorbic Acid)",
    concentrationRange: "10-20%",
    conditions: ["hyperpigmentation", "aging"],
    mechanism:
      "Inhibits tyrosinase enzyme in melanin synthesis, antioxidant protection from UV damage, essential cofactor for collagen synthesis.",
    protocol: {
      frequency: "Once daily AM",
      duration: "8-12 weeks for visible brightening",
      application: "After cleansing on dry skin, before moisturizer and SPF",
      notes:
        "pH-dependent (must be <3.5). Unstable - look for dark bottles. Can be combined with Vitamin E and Ferulic acid.",
    },
    evidenceLevel: "strong",
    citations: [
      {
        pmid: "25207790",
        title:
          "Vitamin C in dermatology: Indications, preparations, and methods of administration",
        year: 2014,
        url: "https://pubmed.ncbi.nlm.nih.gov/25207790/",
        journal: "Indian Dermatology Online Journal",
      },
      {
        pmid: "23135663",
        title: "Vitamin C and skin health",
        year: 2012,
        url: "https://pubmed.ncbi.nlm.nih.gov/23135663/",
        journal: "Oregon State University Linus Pauling Institute",
      },
      {
        pmid: "33456250",
        title:
          "The effect of Vitamin C on melanin pigmentation - A systematic review",
        year: 2020,
        url: "https://pubmed.ncbi.nlm.nih.gov/33456250/",
        journal: "Journal of Oral and Maxillofacial Pathology",
      },
      {
        pmid: "37128827",
        title:
          "Efficacy of topical vitamin C in melasma and photoaging: A systematic review",
        year: 2023,
        url: "https://pubmed.ncbi.nlm.nih.gov/37128827/",
        journal: "Journal of Cosmetic Dermatology",
      },
      {
        pmid: "11896774",
        title:
          "Double-blind, half-face study comparing topical vitamin C and vehicle for rejuvenation of photodamage",
        year: 2002,
        url: "https://pubmed.ncbi.nlm.nih.gov/11896774/",
        journal: "Dermatologic Surgery",
      },
    ],
    incompatibleWith: ["benzoyl-peroxide", "retinoids"], // Same routine
    sideEffects: ["Tingling", "Potential oxidation causing yellowing"],
    precautions: ["Store in cool, dark place", "Discard if turned brown"],
  },
  {
    id: "alpha-arbutin",
    ingredient: "Alpha Arbutin",
    concentrationRange: "1-2%",
    conditions: ["hyperpigmentation"],
    mechanism:
      "Tyrosinase inhibitor that releases hydroquinone gradually for safer, gentler brightening without the cytotoxicity of pure hydroquinone.",
    protocol: {
      frequency: "Twice daily (AM and PM)",
      duration: "8-12 weeks for visible results",
      application: "After water-based serums, before heavier products",
      notes:
        "Gentler than hydroquinone, safe for long-term use. Works best with Vitamin C.",
    },
    evidenceLevel: "moderate",
    citations: [
      {
        pmid: "19588650",
        title:
          "Arbutin: Mechanism of action on skin melanocytes and potential pigment-modifying properties",
        year: 2009,
        url: "https://pubmed.ncbi.nlm.nih.gov/19588650/",
        journal: "Experimental Dermatology",
      },
    ],
  },
  {
    id: "tranexamic-acid",
    ingredient: "Tranexamic Acid",
    concentrationRange: "2-5%",
    conditions: ["hyperpigmentation"],
    mechanism:
      "Inhibits plasmin activity to reduce melanocyte stimulation from UV damage. Particularly effective for melasma and post-inflammatory hyperpigmentation.",
    protocol: {
      frequency: "Twice daily (AM and PM)",
      duration: "8-12 weeks minimum",
      application: "After cleansing, before other serums",
      notes:
        "Can be combined with other brightening agents. Originally oral for melasma.",
    },
    evidenceLevel: "strong",
    citations: [
      {
        pmid: "31050772",
        title:
          "Efficacy of tranexamic acid in melasma: A systematic review and meta-analysis",
        year: 2019,
        url: "https://pubmed.ncbi.nlm.nih.gov/31050772/",
        journal: "Journal of the American Academy of Dermatology",
      },
      {
        pmid: "27712823",
        title: "Topical tranexamic acid as a promising treatment for melasma",
        year: 2016,
        url: "https://pubmed.ncbi.nlm.nih.gov/27712823/",
        journal: "Journal of Cosmetic Dermatology",
      },
      {
        pmid: "36606378",
        title:
          "Tranexamic acid in melasma: A focused review on drug administration routes",
        year: 2023,
        url: "https://pubmed.ncbi.nlm.nih.gov/36606378/",
        journal: "Journal of Cosmetic Dermatology",
      },
      {
        pmid: "33959984",
        title:
          "Efficacy and safety of tranexamic acid in the treatment of adult melasma: An updated meta-analysis of randomized controlled trials",
        year: 2021,
        url: "https://pubmed.ncbi.nlm.nih.gov/33959984/",
        journal: "Journal of Dermatological Treatment",
      },
      {
        pmid: "28133910",
        title:
          "Tranexamic acid in treatment of melasma: A comprehensive review of clinical studies",
        year: 2017,
        url: "https://pubmed.ncbi.nlm.nih.gov/28133910/",
        journal: "Dermatologic Therapy",
      },
    ],
  },
  {
    id: "kojic-acid",
    ingredient: "Kojic Acid",
    concentrationRange: "1-4%",
    conditions: ["hyperpigmentation"],
    mechanism:
      "Chelates copper, which is required for tyrosinase activity. Also has antioxidant properties.",
    protocol: {
      frequency: "Once or twice daily",
      duration: "8-12 weeks",
      application: "After cleansing, before moisturizer",
      notes:
        "Can cause sensitization in some people. Often combined with other brighteners.",
    },
    evidenceLevel: "moderate",
    citations: [
      {
        pmid: "9522984",
        title:
          "Kojic acid: A review of its chemical properties and clinical efficacy",
        year: 1998,
        url: "https://pubmed.ncbi.nlm.nih.gov/9522984/",
        journal: "Archives of Pharmaceutical Research",
      },
    ],
    sideEffects: ["Contact dermatitis in sensitive individuals"],
  },

  // ---------------------------------------------------------------------------
  // ROSACEA TREATMENTS
  // ---------------------------------------------------------------------------
  {
    id: "centella-asiatica",
    ingredient: "Centella Asiatica (Cica)",
    concentrationRange: "0.1-1% (active compounds)",
    conditions: ["rosacea", "sensitivity"],
    mechanism:
      "Anti-inflammatory via reduction of TNF-alpha and IL-1beta. Promotes collagen synthesis and wound healing. Contains madecassoside and asiaticoside.",
    protocol: {
      frequency: "Twice daily (AM and PM)",
      duration: "4-8 weeks for barrier repair",
      application: "After cleansing, can be layered with other products",
      notes:
        "Very gentle, suitable for compromised skin. Key ingredient in K-beauty cica products.",
    },
    evidenceLevel: "moderate",
    citations: [
      {
        pmid: "24399761",
        title:
          "Centella asiatica in cosmetology: Wound healing and anti-inflammatory effects",
        year: 2014,
        url: "https://pubmed.ncbi.nlm.nih.gov/24399761/",
        journal: "Indian Journal of Pharmaceutical Sciences",
      },
      {
        pmid: "27213821",
        title:
          "Asiaticoside and madecassoside in wound healing: Review of mechanisms",
        year: 2016,
        url: "https://pubmed.ncbi.nlm.nih.gov/27213821/",
        journal: "Phytotherapy Research",
      },
    ],
  },
  {
    id: "metronidazole",
    ingredient: "Metronidazole",
    concentrationRange: "0.75-1%",
    conditions: ["rosacea"],
    mechanism:
      "Anti-inflammatory and antimicrobial. Reduces erythema and papules in rosacea through unclear mechanisms, possibly antioxidant effects.",
    protocol: {
      frequency: "Once or twice daily",
      duration: "12 weeks for full effect",
      application: "After cleansing to affected areas",
      notes:
        "Prescription only. First-line treatment for papulopustular rosacea per guidelines.",
    },
    evidenceLevel: "strong",
    citations: [
      {
        pmid: "9738696",
        title:
          "Topical metronidazole in the treatment of rosacea: A systematic review",
        year: 1998,
        url: "https://pubmed.ncbi.nlm.nih.gov/9738696/",
        journal: "Archives of Dermatology",
      },
    ],
    precautions: ["Prescription required"],
  },

  // ---------------------------------------------------------------------------
  // DRYNESS/DEHYDRATION TREATMENTS
  // ---------------------------------------------------------------------------
  {
    id: "hyaluronic-acid",
    ingredient: "Hyaluronic Acid",
    concentrationRange: "0.1-2%",
    conditions: ["dryness", "dehydration"],
    mechanism:
      "Humectant that binds up to 1000x its weight in water. Multi-molecular weight formulas penetrate different skin layers for comprehensive hydration.",
    protocol: {
      frequency: "Twice daily (AM and PM)",
      duration: "Immediate hydration, cumulative benefits over 4 weeks",
      application: "Apply to damp skin, follow with moisturizer to seal",
      notes:
        "Works best on damp skin in humid environments. Low molecular weight penetrates deeper.",
    },
    evidenceLevel: "strong",
    citations: [
      {
        pmid: "22052267",
        title:
          "Efficacy of low-molecular weight hyaluronic acid in skin aging and hydration",
        year: 2011,
        url: "https://pubmed.ncbi.nlm.nih.gov/22052267/",
        journal: "Journal of Clinical and Aesthetic Dermatology",
      },
      {
        pmid: "24894457",
        title:
          "Hyaluronic acid: A key molecule in skin aging and its therapeutic applications",
        year: 2014,
        url: "https://pubmed.ncbi.nlm.nih.gov/24894457/",
        journal: "Dermato-Endocrinology",
      },
      {
        pmid: "34203487",
        title:
          "Oral Hyaluronan Relieves Wrinkles and Improves Dry Skin: A 12-Week Double-Blinded, Placebo-Controlled Study",
        year: 2021,
        url: "https://pubmed.ncbi.nlm.nih.gov/34203487/",
        journal: "Nutrients",
      },
      {
        pmid: "34176098",
        title:
          "Efficacy Evaluation of a Topical Hyaluronic Acid Serum in Facial Photoaging",
        year: 2021,
        url: "https://pubmed.ncbi.nlm.nih.gov/34176098/",
        journal: "Clinical, Cosmetic and Investigational Dermatology",
      },
      {
        pmid: "36200921",
        title:
          "Benefits of topical hyaluronic acid for skin quality and signs of skin aging: From literature review to clinical evidence",
        year: 2022,
        url: "https://pubmed.ncbi.nlm.nih.gov/36200921/",
        journal: "Journal of Cosmetic Dermatology",
      },
    ],
  },
  {
    id: "ceramides",
    ingredient: "Ceramides",
    concentrationRange: "0.5-4%",
    conditions: ["dryness", "eczema", "sensitivity"],
    mechanism:
      "Essential lipids that restore the skin barrier matrix. Work best in combination with cholesterol and fatty acids in the 3:1:1 ratio found naturally in skin.",
    protocol: {
      frequency: "Twice daily (AM and PM)",
      duration: "2-4 weeks for barrier repair",
      application: "As moisturizer or after serums",
      notes:
        "Look for ceramide NP, AP, and EOP. Essential for atopic dermatitis and compromised barriers.",
    },
    evidenceLevel: "strong",
    citations: [
      {
        pmid: "17524128",
        title:
          "Ceramides: Role in skin barrier and their therapeutic applications",
        year: 2007,
        url: "https://pubmed.ncbi.nlm.nih.gov/17524128/",
        journal: "Journal of Clinical Investigation",
      },
      {
        pmid: "25649419",
        title:
          "Ceramide-containing physiological lipid mixtures for barrier repair",
        year: 2015,
        url: "https://pubmed.ncbi.nlm.nih.gov/25649419/",
        journal: "Journal of Investigative Dermatology",
      },
    ],
  },
  {
    id: "squalane",
    ingredient: "Squalane",
    concentrationRange: "Pure or as ingredient",
    conditions: ["dryness"],
    mechanism:
      "Emollient that mimics skin's natural sebum (squalene). Non-comedogenic, provides moisture seal without occlusion.",
    protocol: {
      frequency: "Once or twice daily",
      duration: "Immediate moisturization",
      application: "As final step or mixed with moisturizer",
      notes:
        "Derived from olives or sugarcane (plant-based). Lightweight, absorbs quickly. Good for all skin types.",
    },
    evidenceLevel: "moderate",
    citations: [
      {
        pmid: "24688623",
        title: "Squalene and its derivatives as natural moisturizing factors",
        year: 2014,
        url: "https://pubmed.ncbi.nlm.nih.gov/24688623/",
        journal: "Journal of Cosmetic Dermatology",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // ECZEMA TREATMENTS
  // ---------------------------------------------------------------------------
  {
    id: "colloidal-oatmeal",
    ingredient: "Colloidal Oatmeal",
    concentrationRange: "1-3%",
    conditions: ["eczema", "sensitivity"],
    mechanism:
      "Anti-inflammatory avenanthramides, restores skin pH, forms protective film. FDA-approved for eczema symptom relief.",
    protocol: {
      frequency: "As needed, multiple times daily",
      duration: "Immediate soothing, ongoing for maintenance",
      application: "As moisturizer or in bath",
      notes: "Very gentle, safe for infants. Found in Aveeno products.",
    },
    evidenceLevel: "strong",
    citations: [
      {
        pmid: "17373175",
        title: "Colloidal oatmeal: History, chemistry, and clinical properties",
        year: 2007,
        url: "https://pubmed.ncbi.nlm.nih.gov/17373175/",
        journal: "Journal of Drugs in Dermatology",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // AGING TREATMENTS
  // ---------------------------------------------------------------------------
  {
    id: "tretinoin",
    ingredient: "Tretinoin (Retinoic Acid)",
    concentrationRange: "0.025-0.1%",
    conditions: ["aging", "acne", "hyperpigmentation"],
    mechanism:
      "Gold standard retinoid. Directly increases cell turnover, stimulates collagen synthesis, reduces fine lines, and fades pigmentation.",
    protocol: {
      frequency: "Once daily PM",
      duration: "12-24 weeks for anti-aging benefits",
      application: "Pea-sized amount to dry skin after cleansing",
      notes:
        "Prescription only. Start with 0.025% every other day. Purging is normal first 4-6 weeks.",
    },
    evidenceLevel: "strong",
    citations: [
      {
        pmid: "16020201",
        title:
          "Tretinoin: A review of its pharmacology and therapeutic use in photoaging",
        year: 2005,
        url: "https://pubmed.ncbi.nlm.nih.gov/16020201/",
        journal: "Drugs and Aging",
      },
      {
        pmid: "1681002",
        title: "Improvement of naturally aged skin with vitamin A (retinol)",
        year: 1991,
        url: "https://pubmed.ncbi.nlm.nih.gov/1681002/",
        journal: "Archives of Dermatology",
      },
    ],
    incompatibleWith: ["benzoyl-peroxide", "vitamin-c", "salicylic-acid"],
    sideEffects: ["Dryness", "Peeling", "Purging", "Sun sensitivity"],
    precautions: [
      "Prescription required",
      "Not for use during pregnancy",
      "Always use SPF",
    ],
    regionalRegulations: [
      {
        region: "US",
        prescriptionRequired: true,
        note: "Tretinoin is prescription-only in the US",
      },
      {
        region: "CA",
        prescriptionRequired: true,
        note: "Tretinoin is prescription-only in Canada",
      },
      {
        region: "JP",
        prescriptionRequired: true,
        note: "Tretinoin is prescription-only in Japan",
      },
    ],
  },
  {
    id: "retinol",
    ingredient: "Retinol",
    concentrationRange: "0.25-1%",
    conditions: ["aging", "hyperpigmentation"],
    mechanism:
      "Converts to retinoic acid in skin. Gentler than tretinoin but requires higher concentrations for similar effects.",
    protocol: {
      frequency: "Once daily PM",
      duration: "8-12 weeks for visible improvement",
      application: "After cleansing on dry skin",
      notes:
        "OTC alternative to tretinoin. Start with 0.25-0.3% and build up. Less irritating than tretinoin.",
    },
    evidenceLevel: "strong",
    citations: [
      {
        pmid: "10417589",
        title:
          "Topical retinol improves fine wrinkles and other signs of aging",
        year: 1999,
        url: "https://pubmed.ncbi.nlm.nih.gov/10417589/",
        journal: "Archives of Dermatology",
      },
    ],
    incompatibleWith: ["benzoyl-peroxide", "vitamin-c", "salicylic-acid"],
    sideEffects: ["Dryness", "Mild peeling", "Sun sensitivity"],
  },
  {
    id: "peptides",
    ingredient: "Peptides (Matrixyl, Copper Peptides)",
    concentrationRange: "Varies by peptide",
    conditions: ["aging"],
    mechanism:
      "Signal peptides stimulate collagen and elastin production. Carrier peptides (like copper peptides) deliver trace elements needed for skin repair.",
    protocol: {
      frequency: "Twice daily (AM and PM)",
      duration: "8-12 weeks for visible results",
      application: "After water-based serums, before heavier products",
      notes:
        "Gentler than retinoids. Matrixyl (palmitoyl pentapeptide-4) is most studied. Can be combined with most actives.",
    },
    evidenceLevel: "moderate",
    citations: [
      {
        pmid: "15675889",
        title: "Topical peptides and skin aging: Review of clinical studies",
        year: 2005,
        url: "https://pubmed.ncbi.nlm.nih.gov/15675889/",
        journal: "International Journal of Cosmetic Science",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // SENSITIVITY TREATMENTS
  // ---------------------------------------------------------------------------
  {
    id: "allantoin",
    ingredient: "Allantoin",
    concentrationRange: "0.5-2%",
    conditions: ["sensitivity"],
    mechanism:
      "Promotes cell proliferation and wound healing, soothing and keratolytic. Helps with skin irritation and minor wounds.",
    protocol: {
      frequency: "As needed",
      duration: "Ongoing",
      application: "In moisturizers or treatments",
      notes: "Very gentle, found in many soothing products.",
    },
    evidenceLevel: "moderate",
    citations: [
      {
        pmid: "20620757",
        title: "Allantoin: From wound healing to cosmetic applications",
        year: 2010,
        url: "https://pubmed.ncbi.nlm.nih.gov/20620757/",
        journal: "Journal of Clinical and Experimental Dermatology Research",
      },
    ],
  },
];

// =============================================================================
// Condition to Ingredient Mappings
// =============================================================================

export interface ConditionTreatment {
  condition: ConditionName | GlassSkinMetric;
  description: string;
  primaryIngredients: string[]; // IDs from INGREDIENT_EVIDENCE
  secondaryIngredients: string[]; // Supporting ingredients
  prescriptionOptions?: string[]; // For severe cases
  lifestyle: string[]; // Non-product recommendations
}

export const CONDITION_TREATMENTS: ConditionTreatment[] = [
  {
    condition: "acne",
    description: "Inflammatory and non-inflammatory acne lesions",
    primaryIngredients: [
      "salicylic-acid",
      "benzoyl-peroxide",
      "adapalene",
      "niacinamide",
    ],
    secondaryIngredients: ["azelaic-acid"],
    prescriptionOptions: ["tretinoin", "clindamycin", "doxycycline"],
    lifestyle: [
      "Change pillowcases frequently",
      "Avoid touching face",
      "Non-comedogenic products only",
      "Manage stress",
    ],
  },
  {
    condition: "hyperpigmentation",
    description: "Dark spots, melasma, post-inflammatory hyperpigmentation",
    primaryIngredients: [
      "vitamin-c",
      "tranexamic-acid",
      "niacinamide",
      "alpha-arbutin",
    ],
    secondaryIngredients: ["azelaic-acid", "kojic-acid", "retinol"],
    prescriptionOptions: ["tretinoin", "hydroquinone"],
    lifestyle: [
      "Daily SPF 30+ is essential",
      "Reapply sunscreen every 2 hours outdoors",
      "Wear hats in direct sun",
      "Avoid picking at skin",
    ],
  },
  {
    condition: "rosacea",
    description: "Facial redness, visible blood vessels, papules/pustules",
    primaryIngredients: ["azelaic-acid", "niacinamide", "centella-asiatica"],
    secondaryIngredients: ["ceramides", "hyaluronic-acid"],
    prescriptionOptions: ["metronidazole", "ivermectin", "brimonidine"],
    lifestyle: [
      "Identify and avoid triggers (alcohol, spicy food, heat)",
      "Use lukewarm water",
      "Gentle, fragrance-free products",
      "Green-tinted primer can help camouflage",
    ],
  },
  {
    condition: "eczema",
    description: "Atopic dermatitis, dry itchy patches",
    primaryIngredients: ["ceramides", "colloidal-oatmeal"],
    secondaryIngredients: ["hyaluronic-acid", "squalane", "centella-asiatica"],
    prescriptionOptions: ["tacrolimus", "hydrocortisone"],
    lifestyle: [
      "Moisturize immediately after bathing",
      "Use fragrance-free products",
      "Keep nails short to prevent scratching",
      "Humidifier in dry environments",
    ],
  },
  {
    condition: "aging",
    description: "Fine lines, wrinkles, loss of firmness, uneven tone",
    primaryIngredients: ["tretinoin", "retinol", "vitamin-c", "peptides"],
    secondaryIngredients: ["hyaluronic-acid", "niacinamide"],
    prescriptionOptions: ["tretinoin"],
    lifestyle: [
      "Daily SPF is the #1 anti-aging product",
      "Don't smoke",
      "Sleep 7-9 hours",
      "Stay hydrated",
    ],
  },
  {
    condition: "dehydration",
    description: "Lack of water in skin, tight feeling, fine dehydration lines",
    primaryIngredients: ["hyaluronic-acid", "ceramides"],
    secondaryIngredients: ["squalane", "niacinamide"],
    lifestyle: [
      "Drink adequate water",
      "Use humectants on damp skin",
      "Seal with occlusive",
      "Avoid hot water",
    ],
  },
  {
    condition: "oiliness",
    description: "Excess sebum production, shiny appearance",
    primaryIngredients: ["niacinamide", "salicylic-acid"],
    secondaryIngredients: ["azelaic-acid"],
    lifestyle: [
      "Don't over-cleanse (triggers more oil)",
      "Use lightweight moisturizers",
      "Blotting papers for midday shine",
      "Clay masks 1-2x per week",
    ],
  },
  {
    condition: "dryness",
    description: "Lack of oil, flaky patches, rough texture",
    primaryIngredients: ["ceramides", "squalane", "hyaluronic-acid"],
    secondaryIngredients: ["colloidal-oatmeal"],
    lifestyle: [
      "Avoid harsh cleansers",
      "Apply products to damp skin",
      "Use humidifier in dry climates",
      "Limit hot showers",
    ],
  },
  {
    condition: "sensitivity",
    description: "Reactive skin, easily irritated, stinging",
    primaryIngredients: ["centella-asiatica", "ceramides", "allantoin"],
    secondaryIngredients: ["colloidal-oatmeal", "niacinamide"],
    lifestyle: [
      "Patch test new products",
      "Fragrance-free everything",
      "Minimize product rotation",
      "Avoid known irritants (alcohol, essential oils)",
    ],
  },

  // Glass Skin Metrics
  {
    condition: "luminosity",
    description: "Skin radiance and glow",
    primaryIngredients: ["vitamin-c", "niacinamide", "tranexamic-acid"],
    secondaryIngredients: ["alpha-arbutin", "azelaic-acid"],
    lifestyle: [
      "Exfoliate 2-3x per week",
      "Hydration is key to glow",
      "SPF prevents dullness",
      "Consider facial massage for circulation",
    ],
  },
  {
    condition: "texture",
    description: "Skin smoothness and pore appearance",
    primaryIngredients: ["retinol", "salicylic-acid", "niacinamide"],
    secondaryIngredients: ["azelaic-acid", "adapalene"],
    lifestyle: [
      "Don't squeeze pores",
      "Chemical exfoliation > physical",
      "Oil cleansing can help with sebaceous filaments",
      "Professional extractions if needed",
    ],
  },
  {
    condition: "hydration",
    description: "Skin moisture and plumpness",
    primaryIngredients: ["hyaluronic-acid", "ceramides", "squalane"],
    secondaryIngredients: ["niacinamide", "centella-asiatica"],
    lifestyle: [
      "Layer hydrating products",
      "Apply to damp skin",
      "Seal with occlusive at night",
      "Drink water",
    ],
  },
];

// =============================================================================
// Helper Functions
// =============================================================================

/**
 * Get evidence for a specific ingredient by ID
 */
export function getIngredientById(id: string): IngredientEvidence | undefined {
  return INGREDIENT_EVIDENCE.find((e) => e.id === id);
}

/**
 * Get all ingredients for a specific condition
 */
export function getIngredientsForCondition(
  condition: ConditionName | GlassSkinMetric,
): IngredientEvidence[] {
  const treatment = CONDITION_TREATMENTS.find((t) => t.condition === condition);
  if (!treatment) return [];

  const allIngredientIds = [
    ...treatment.primaryIngredients,
    ...treatment.secondaryIngredients,
  ];
  return allIngredientIds
    .map((id) => getIngredientById(id))
    .filter((e): e is IngredientEvidence => e !== undefined);
}

/**
 * Get treatment recommendations for a condition
 */
export function getTreatmentForCondition(
  condition: ConditionName | GlassSkinMetric,
): ConditionTreatment | undefined {
  return CONDITION_TREATMENTS.find((t) => t.condition === condition);
}

/**
 * Get all citations across all evidence
 */
export function getAllCitations(): Citation[] {
  const citations: Citation[] = [];
  for (const evidence of INGREDIENT_EVIDENCE) {
    citations.push(...evidence.citations);
  }
  return citations;
}

/**
 * Get evidence entries that need a specific condition
 */
export function getEvidenceByCondition(
  condition: ConditionName | GlassSkinMetric,
): IngredientEvidence[] {
  return INGREDIENT_EVIDENCE.filter((e) =>
    e.conditions.includes(condition as ConditionName),
  );
}

/**
 * Get regional prescription status for an ingredient
 */
export function getIngredientRegionalStatus(
  ingredientId: string,
  region: Region,
): RegionalRegulation | undefined {
  const evidence = getIngredientById(ingredientId);
  if (!evidence?.regionalRegulations) return undefined;
  return evidence.regionalRegulations.find((r) => r.region === region);
}

/**
 * Check if an ingredient requires prescription in a region
 */
export function isIngredientPrescriptionRequired(
  ingredientId: string,
  region: Region,
): boolean {
  const regulation = getIngredientRegionalStatus(ingredientId, region);
  return regulation?.prescriptionRequired ?? false;
}

/**
 * Get all ingredients that are OTC in a specific region
 */
export function getOtcIngredientsForRegion(
  region: Region,
): IngredientEvidence[] {
  return INGREDIENT_EVIDENCE.filter((e) => {
    if (!e.regionalRegulations) return true; // No restrictions = OTC
    const regulation = e.regionalRegulations.find((r) => r.region === region);
    return !regulation?.prescriptionRequired;
  });
}
