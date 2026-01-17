import dynamic from "next/dynamic";
import {
  GradientBackground,
  NavBar,
  HeroSection,
  FeatureSection,
} from "@/components/landing";
import { GraduationCap, Zap, Sparkles } from "lucide-react";

// Lazy load below-fold components for better initial page load
const ToolShowcase = dynamic(
  () =>
    import("@/components/landing/tool-showcase").then(
      (mod) => mod.ToolShowcase,
    ),
  { ssr: true },
);

const TrustBadges = dynamic(
  () =>
    import("@/components/landing/trust-badges").then((mod) => mod.TrustBadges),
  { ssr: true },
);

const FinalCTA = dynamic(
  () => import("@/components/landing/final-cta").then((mod) => mod.FinalCTA),
  { ssr: true },
);

const Footer = dynamic(
  () => import("@/components/landing/footer").then((mod) => mod.Footer),
  { ssr: true },
);

export default function Home() {
  return (
    <>
      <GradientBackground />
      <NavBar />

      <main className="relative z-10">
        {/* Hero Section */}
        <HeroSection />

        {/* Tool Showcase */}
        <ToolShowcase />

        {/* Feature Deep Dives */}
        <div id="features">
          {/* Deliberate Practice Feature */}
          <FeatureSection
            title="Deliberate Practice"
            headline="Master Any Skill in 12 Weeks"
            description="Our AI analyzes your goals and creates a structured program based on expert performance research. Get a personalized path to mastery."
            features={[
              "12-week programs with 3 progressive phases",
              "Technique chains with clear dependencies",
              "Curated resources matched to your level",
              "Daily practice sessions with specific exercises",
            ]}
            href="/deliberate-practice?new=1"
            ctaText="Start Mastering"
            visual={
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] mb-4">
                  <GraduationCap className="h-10 w-10 text-white" />
                </div>
                <div className="space-y-2 text-left max-w-xs mx-auto">
                  <div className="h-3 bg-[#6366f1]/20 rounded-full w-full" />
                  <div className="h-3 bg-[#6366f1]/15 rounded-full w-4/5" />
                  <div className="h-3 bg-[#6366f1]/10 rounded-full w-3/5" />
                </div>
              </div>
            }
          />

          {/* Fitness Transformation Feature */}
          <FeatureSection
            title="Fitness Transformation"
            headline="Your Personal AI Coach"
            description="Upload photos of your physique and get a comprehensive analysis with research-backed workout and nutrition plans tailored to your goals."
            features={[
              "AI-powered physique analysis from photos",
              "Muscle development assessment by body part",
              "Custom workout splits with RPE-based progression",
              "Macro targets and meal timing recommendations",
            ]}
            href="/fitness-plan?new=1"
            ctaText="Analyze Your Physique"
            reversed
            visual={
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-[#ec4899] to-[#f43f5e] mb-4">
                  <Zap className="h-10 w-10 text-white" />
                </div>
                <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto">
                  {[...Array(6)].map((_, i) => (
                    <div
                      key={i}
                      className="aspect-square rounded-lg bg-gradient-to-br from-[#ec4899]/20 to-[#f43f5e]/10"
                    />
                  ))}
                </div>
              </div>
            }
          />

          {/* Skin Analysis Feature */}
          <FeatureSection
            title="Skin Analysis"
            headline="Dermatologist-Level Insight"
            description="Get professional-grade skin analysis with condition detection, root cause identification, and personalized product recommendations."
            features={[
              "AI detection of skin conditions with severity grading",
              "Root cause analysis (lifestyle, products, activities)",
              "Canadian product recommendations with evidence tiers",
              "Morning and evening skincare routines",
            ]}
            href="/skin-analysis?new=1"
            ctaText="Start Analysis"
            visual={
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-[#06b6d4] to-[#0891b2] mb-4">
                  <Sparkles className="h-10 w-10 text-white" />
                </div>
                <div className="flex justify-center gap-3 max-w-xs mx-auto">
                  <div className="w-16 h-20 rounded-lg bg-gradient-to-b from-[#06b6d4]/20 to-[#0891b2]/10" />
                  <div className="w-16 h-20 rounded-lg bg-gradient-to-b from-[#06b6d4]/15 to-[#0891b2]/5" />
                  <div className="w-16 h-20 rounded-lg bg-gradient-to-b from-[#06b6d4]/10 to-transparent" />
                </div>
              </div>
            }
          />
        </div>

        {/* Trust Badges */}
        <TrustBadges />

        {/* Final CTA */}
        <FinalCTA />

        {/* Footer */}
        <Footer />
      </main>
    </>
  );
}
