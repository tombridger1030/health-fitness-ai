export type Country = "US" | "CA" | "JP";
export type Gender = "woman" | "man";

export interface UserPreferences {
  country: Country;
  gender: Gender;
}

// Derived configuration from preferences
export interface PreferencesConfig {
  // Country-based
  retailer: string;
  retailerDomain: string;
  currency: string;
  currencySymbol: string;
  measurementSystem: "imperial" | "metric";
  defaultHeightUnit: "ft" | "cm";
  defaultWeightUnit: "lbs" | "kg";
  // Gender-based
  pronouns: {
    subject: string;
    object: string;
    possessive: string;
  };
}

// Country display labels
export const COUNTRY_LABELS: Record<Country, string> = {
  US: "US",
  CA: "CA",
  JP: "JP",
};

// Gender display labels
export const GENDER_LABELS: Record<Gender, string> = {
  woman: "Women",
  man: "Man",
};

// Configuration mappings
const COUNTRY_CONFIG: Record<Country, Omit<PreferencesConfig, "pronouns">> = {
  US: {
    retailer: "Amazon.com",
    retailerDomain: "amazon.com",
    currency: "USD",
    currencySymbol: "$",
    measurementSystem: "imperial",
    defaultHeightUnit: "ft",
    defaultWeightUnit: "lbs",
  },
  CA: {
    retailer: "Amazon.ca",
    retailerDomain: "amazon.ca",
    currency: "CAD",
    currencySymbol: "CA$",
    measurementSystem: "metric",
    defaultHeightUnit: "cm",
    defaultWeightUnit: "kg",
  },
  JP: {
    retailer: "Amazon.co.jp",
    retailerDomain: "amazon.co.jp",
    currency: "JPY",
    currencySymbol: "¥",
    measurementSystem: "metric",
    defaultHeightUnit: "cm",
    defaultWeightUnit: "kg",
  },
};

const GENDER_PRONOUNS: Record<Gender, PreferencesConfig["pronouns"]> = {
  woman: { subject: "she", object: "her", possessive: "her" },
  man: { subject: "he", object: "him", possessive: "his" },
};

export function deriveConfig(preferences: UserPreferences): PreferencesConfig {
  return {
    ...COUNTRY_CONFIG[preferences.country],
    pronouns: GENDER_PRONOUNS[preferences.gender],
  };
}
