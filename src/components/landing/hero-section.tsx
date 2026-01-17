"use client";

import { ChevronDown } from "lucide-react";

export function HeroSection() {
  const scrollToTools = () => {
    document.getElementById("tools")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="min-h-screen flex flex-col items-center justify-center px-6 pt-16">
      <div className="text-center max-w-4xl">
        {/* Main Headline */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.08] mb-8">
          <span className="block text-[var(--foreground)]">Transform Your</span>
          <span className="block text-[var(--foreground)]">Health Journey</span>
        </h1>

        {/* Subheadline */}
        <p className="text-xl md:text-2xl text-[var(--text-muted)] mb-12 max-w-2xl mx-auto leading-relaxed">
          Three AI-powered tools to master new skills, transform your physique,
          and achieve radiant skin.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button onClick={scrollToTools} className="gradient-button text-lg">
            Explore Tools
          </button>
          <a href="#features" className="button-secondary text-base">
            See How It Works
          </a>
        </div>
      </div>

      {/* Scroll Indicator */}
      <button
        onClick={scrollToTools}
        className="absolute bottom-12 left-1/2 -translate-x-1/2 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
        aria-label="Scroll to tools"
      >
        <ChevronDown className="h-8 w-8" />
      </button>
    </section>
  );
}
