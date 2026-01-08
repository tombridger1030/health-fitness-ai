import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Country,
  Gender,
  UserPreferences,
  PreferencesConfig,
} from "@/lib/types/user-preferences";
import { deriveConfig } from "@/lib/types/user-preferences";

interface UserPreferencesState {
  preferences: UserPreferences;
  setCountry: (country: Country) => void;
  setGender: (gender: Gender) => void;
  getConfig: () => PreferencesConfig;
}

const initialPreferences: UserPreferences = {
  country: "US",
  gender: "woman",
};

export const useUserPreferences = create<UserPreferencesState>()(
  persist(
    (set, get) => ({
      preferences: initialPreferences,

      setCountry: (country) =>
        set((state) => ({
          preferences: { ...state.preferences, country },
        })),

      setGender: (gender) =>
        set((state) => ({
          preferences: { ...state.preferences, gender },
        })),

      getConfig: () => deriveConfig(get().preferences),
    }),
    {
      name: "user-preferences",
    },
  ),
);
