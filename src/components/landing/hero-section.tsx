"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export function HeroSection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const scrollToTools = () => {
    document.getElementById("tools")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      ref={sectionRef}
      className="min-h-screen flex flex-col items-center justify-center px-6 pt-16"
    >
      <div className="text-center max-w-4xl">
        {/* Main Headline */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.08] mb-8">
          <span
            className={`block text-[#191919] ${isVisible ? "animate-fade-up" : ""}`}
          >
            Transform Your
          </span>
          <span
            className={`block text-[#191919] ${isVisible ? "animate-fade-up delay-100" : ""}`}
          >
            Health Journey
          </span>
        </h1>

        {/* Subheadline */}
        <p
          className={`text-xl md:text-2xl text-[#787774] mb-12 max-w-2xl mx-auto leading-relaxed ${
            isVisible ? "animate-fade-up delay-200" : ""
          }`}
        >
          Three AI-powered tools to master new skills, transform your physique,
          and achieve radiant skin.
        </p>

        {/* CTA Buttons */}
        <div
          className={`flex flex-col sm:flex-row items-center justify-center gap-4 ${
            isVisible ? "animate-fade-up delay-300" : ""
          }`}
        >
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
        className="absolute bottom-12 left-1/2 -translate-x-1/2 text-[#787774] hover:text-[#37352f] transition-colors"
        aria-label="Scroll to tools"
      >
        <ChevronDown className="h-8 w-8 animate-bounce-gentle" />
      </button>
    </section>
  );
}
