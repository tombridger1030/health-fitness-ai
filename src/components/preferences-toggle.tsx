"use client";

import { useUserPreferences } from "@/lib/hooks/use-preferences";
import {
  COUNTRY_LABELS,
  GENDER_LABELS,
  type Country,
  type Gender,
} from "@/lib/types/user-preferences";
import { cn } from "@/lib/utils";

const COUNTRIES: Country[] = ["US", "CA", "JP"];
const GENDERS: Gender[] = ["woman", "man"];

export function PreferencesToggle() {
  const { preferences, setCountry, setGender } = useUserPreferences();

  return (
    <div className="flex flex-wrap items-center justify-center gap-6 mb-10">
      {/* Country Toggle */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-[#999] mr-1">Region</span>
        <div className="flex rounded-md border border-[#eaeaea] overflow-hidden">
          {COUNTRIES.map((country) => (
            <button
              key={country}
              onClick={() => setCountry(country)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium transition-colors",
                preferences.country === country
                  ? "bg-black text-white"
                  : "bg-white text-[#666] hover:bg-[#fafafa] hover:text-black",
              )}
            >
              {COUNTRY_LABELS[country]}
            </button>
          ))}
        </div>
      </div>

      {/* Gender Toggle */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-[#999] mr-1">For</span>
        <div className="flex rounded-md border border-[#eaeaea] overflow-hidden">
          {GENDERS.map((gender) => (
            <button
              key={gender}
              onClick={() => setGender(gender)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium transition-colors",
                preferences.gender === gender
                  ? "bg-black text-white"
                  : "bg-white text-[#666] hover:bg-[#fafafa] hover:text-black",
              )}
            >
              {GENDER_LABELS[gender]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
