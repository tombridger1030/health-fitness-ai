import type { Config } from "tailwindcss";

/**
 * Health & Fitness AI Design System - Tailwind Preset
 *
 * This preset maps the CSS variables defined in globals.css to Tailwind utilities.
 * Import this in your tailwind.config.ts to use semantic color classes.
 *
 * Usage:
 *   import preset from "./.ui/tailwind.preset";
 *   export default { presets: [preset], ... } satisfies Config;
 */

const preset: Partial<Config> = {
  theme: {
    extend: {
      colors: {
        // Core palette - maps to CSS variables
        background: "var(--background)",
        "background-pure": "var(--background-pure)",
        foreground: "var(--foreground)",

        // Text colors
        "text-secondary": "var(--text-secondary)",
        "text-muted": "var(--text-muted)",

        // Borders
        border: "var(--border)",
        "border-hover": "var(--border-hover)",

        // Surfaces
        surface: "var(--surface)",
        "hover-bg": "var(--hover-bg)",
        "icon-bg": "var(--icon-bg)",
        "icon-bg-hover": "var(--icon-bg-hover)",

        // Accent colors
        accent: {
          DEFAULT: "var(--accent)",
          light: "var(--accent-light)",
          glow: "var(--accent-glow)",
        },
        secondary: "var(--secondary)",
        success: "var(--success)",

        // Clinical cyan scale (for extended usage)
        clinical: {
          50: "#f0f9ff",
          100: "#e0f2fe",
          200: "#bae6fd",
          300: "#7dd3fc",
          400: "#38bdf8",
          500: "#0ea5e9", // --accent
          600: "#0284c7",
          700: "#0369a1",
          800: "#075985",
          900: "#0c4a6e",
          950: "#082f49",
        },

        // AI Indigo scale (for extended usage)
        ai: {
          50: "#eef2ff",
          100: "#e0e7ff",
          200: "#c7d2fe",
          300: "#a5b4fc",
          400: "#818cf8",
          500: "#6366f1", // --secondary
          600: "#4f46e5",
          700: "#4338ca",
          800: "#3730a3",
          900: "#312e81",
          950: "#1e1b4b",
        },

        // Health green scale (for extended usage)
        health: {
          50: "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          300: "#6ee7b7",
          400: "#34d399",
          500: "#10b981", // --success
          600: "#059669",
          700: "#047857",
          800: "#065f46",
          900: "#064e3b",
          950: "#022c22",
        },
      },

      fontFamily: {
        sans: [
          "var(--font-geist-sans)",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
        display: [
          "var(--font-geist-sans)",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
      },

      borderRadius: {
        DEFAULT: "8px", // Matches card radius
      },

      boxShadow: {
        // Clinical shadows
        "clinical-sm": "0 1px 2px rgba(0, 0, 0, 0.04)",
        "clinical-md": "0 4px 12px rgba(0, 0, 0, 0.08)",
        "clinical-lg": "0 8px 24px rgba(0, 0, 0, 0.08)",
        "clinical-button": "0 1px 2px rgba(0, 0, 0, 0.1)",
        "clinical-button-hover": "0 4px 12px rgba(10, 15, 26, 0.2)",
        "clinical-glow":
          "0 4px 12px rgba(0, 0, 0, 0.08), 0 0 0 1px var(--accent-glow)",
      },

      transitionTimingFunction: {
        clinical: "cubic-bezier(0.4, 0, 0.2, 1)",
        spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },

      transitionDuration: {
        "150": "150ms",
        "200": "200ms",
        "300": "300ms",
        "500": "500ms",
        "600": "600ms",
      },

      animation: {
        "fade-up": "fadeUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards",
        "fade-in": "fadeIn 0.5s ease-out forwards",
        "slide-left": "slideInLeft 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards",
        "slide-right":
          "slideInRight 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards",
        "bounce-gentle": "bounceGentle 2s ease-in-out infinite",
        "dropdown-in": "dropdownIn 0.15s ease-out forwards",
      },

      keyframes: {
        fadeUp: {
          from: { opacity: "0", transform: "translateY(24px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideInLeft: {
          from: { opacity: "0", transform: "translateX(-40px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        slideInRight: {
          from: { opacity: "0", transform: "translateX(40px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        bounceGentle: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(10px)" },
        },
        dropdownIn: {
          from: { opacity: "0", transform: "translateY(-8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },

      spacing: {
        // Additional spacing for wizard/layout consistency
        "18": "4.5rem", // 72px
        "22": "5.5rem", // 88px
      },
    },
  },
};

export default preset;
