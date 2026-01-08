"use client";

import { useEffect, useRef, useState } from "react";
import { ToolCard } from "./tool-card";
import { GraduationCap, Sparkles, Zap } from "lucide-react";

const tools = [
  {
    href: "/deliberate-practice?new=1",
    icon: <GraduationCap className="h-6 w-6" />,
    title: "Deliberate Practice",
    description:
      "Master any skill with a structured 12-week program based on expert performance research.",
  },
  {
    href: "/fitness-plan?new=1",
    icon: <Zap className="h-6 w-6" />,
    title: "Fitness Transformation",
    description:
      "Analyze your physique with AI and get a personalized workout and nutrition plan.",
  },
  {
    href: "/skin-analysis?new=1",
    icon: <Sparkles className="h-6 w-6" />,
    title: "Skin Analysis",
    description:
      "Get dermatologist-level skin analysis with personalized product recommendations.",
  },
];

export function ToolShowcase() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section id="tools" ref={sectionRef} className="py-24 md:py-32 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2
            className={`text-3xl md:text-4xl font-bold tracking-tight text-[#191919] mb-4 ${
              isVisible ? "animate-fade-up" : ""
            }`}
          >
            Choose Your Tool
          </h2>
          <p
            className={`text-lg text-[#787774] max-w-lg mx-auto ${
              isVisible ? "animate-fade-up delay-100" : ""
            }`}
          >
            Three powerful AI tools to help you achieve your health and fitness
            goals.
          </p>
        </div>

        {/* Tool Cards Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {tools.map((tool, index) => (
            <ToolCard
              key={tool.href}
              {...tool}
              className={
                isVisible
                  ? `animate-fade-up ${
                      index === 0
                        ? "delay-200"
                        : index === 1
                          ? "delay-300"
                          : "delay-400"
                    }`
                  : ""
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}
