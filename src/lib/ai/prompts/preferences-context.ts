import type { UserPreferences } from "@/lib/types/user-preferences";
import { deriveConfig } from "@/lib/types/user-preferences";

/**
 * Formats user preferences into a context string for AI prompts.
 * This context should be included in analysis prompts to personalize
 * product recommendations, measurement units, and gender-specific considerations.
 */
export function formatPreferencesContext(preferences: UserPreferences): string {
  const config = deriveConfig(preferences);
  const lines: string[] = [];

  lines.push("## User Preferences\n");

  // Country/Region context
  const countryNames: Record<string, string> = {
    US: "United States",
    CA: "Canada",
    JP: "Japan",
  };
  lines.push(`- **Location**: ${countryNames[preferences.country]}`);
  lines.push(
    `- **Product availability**: Recommend products available on ${config.retailer} (${config.retailerDomain})`,
  );
  lines.push(
    `- **Currency**: Display prices in ${config.currency} (${config.currencySymbol})`,
  );

  // Measurement system
  if (config.measurementSystem === "imperial") {
    lines.push(
      `- **Measurements**: Use imperial units (${config.defaultWeightUnit}, ${config.defaultHeightUnit}) as primary, but user may provide metric`,
    );
  } else {
    lines.push(
      `- **Measurements**: Use metric units (${config.defaultWeightUnit}, ${config.defaultHeightUnit}) as primary`,
    );
  }

  // Gender context
  if (preferences.gender === "woman") {
    lines.push(
      `- **Patient context**: Female - consider hormonal cycles, female-specific physiology, and products marketed for women when relevant`,
    );
  } else {
    lines.push(
      `- **Patient context**: Male - consider testosterone-related factors, male-specific physiology, and products marketed for men when relevant`,
    );
  }

  return lines.join("\n");
}

/**
 * Formats just the product recommendation context (for Phase 2 prompts)
 * Includes country and prescription access guidance for location-aware recommendations
 */
export function formatProductPreferencesContext(
  preferences: UserPreferences,
): string {
  const config = deriveConfig(preferences);
  const lines: string[] = [];

  const countryNames: Record<string, string> = {
    US: "United States",
    CA: "Canada",
    JP: "Japan",
  };

  // Country-specific telehealth services for prescription access
  const prescriptionGuidance: Record<string, string> = {
    US: "Curology (curology.com), Apostrophe (apostrophe.com), Nurx (nurx.com), or dermatologist",
    CA: "Felix (felixforyou.ca), Maple (getmaple.ca), or family doctor/dermatologist",
    JP: "皮膚科 (dermatology clinic) for prescription medications",
  };

  // Country-specific OTC/Rx differences for key ingredients
  const regionalRxNotes: Record<string, string> = {
    US: "Adapalene 0.1% (Differin) is OTC. BP up to 10% OTC. Tretinoin requires Rx.",
    CA: "Adapalene 0.1% is OTC. BP up to 10% OTC. Tretinoin requires Rx.",
    JP: "Adapalene requires Rx. BP >2.5% requires Rx. Azelaic acid requires Rx. Suggest OTC retinol as alternative to adapalene.",
  };

  lines.push("## Product Recommendation Preferences\n");
  lines.push(
    `- **Country**: ${preferences.country} (${countryNames[preferences.country]})`,
  );
  lines.push(`- **Retailer**: ${config.retailer} (${config.retailerDomain})`);
  lines.push(`- **Currency**: ${config.currency} (${config.currencySymbol})`);
  lines.push(
    `- **Gender**: Products for ${preferences.gender === "woman" ? "women" : "men"} when gender-specific options exist`,
  );
  lines.push("");
  lines.push("### Regional Prescription Status");
  lines.push(regionalRxNotes[preferences.country]);
  lines.push("");
  lines.push("### Prescription Access Guidance");
  lines.push(
    `For prescription products, use howToObtain: "${prescriptionGuidance[preferences.country]}"`,
  );

  return lines.join("\n");
}

/**
 * Formats measurement unit preferences (for fitness analysis)
 */
export function formatMeasurementPreferencesContext(
  preferences: UserPreferences,
): string {
  const config = deriveConfig(preferences);
  const lines: string[] = [];

  lines.push("## Measurement Preferences\n");
  lines.push(`- **System**: ${config.measurementSystem}`);
  lines.push(`- **Weight unit**: ${config.defaultWeightUnit}`);
  lines.push(`- **Height unit**: ${config.defaultHeightUnit}`);

  return lines.join("\n");
}
