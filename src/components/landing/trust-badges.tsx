"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, BookOpen, Lock } from "lucide-react";

const badges = [
  {
    icon: Sparkles,
    title: "Powered by Claude AI",
    description:
      "Advanced AI analysis provides personalized, intelligent recommendations for your unique needs.",
  },
  {
    icon: BookOpen,
    title: "Research-Backed",
    description:
      "Every recommendation is grounded in peer-reviewed research and established best practices.",
  },
  {
    icon: Lock,
    title: "100% Private",
    description:
      "Your data stays yours. Photos and personal information are never stored or shared.",
  },
];

export function TrustBadges() {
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
      { threshold: 0.2 },
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="py-24 md:py-32 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="grid md:grid-cols-3 gap-6">
          {badges.map((badge, index) => {
            const Icon = badge.icon;
            return (
              <div
                key={badge.title}
                className={`trust-badge ${
                  isVisible
                    ? `animate-fade-up ${
                        index === 0
                          ? ""
                          : index === 1
                            ? "delay-100"
                            : "delay-200"
                      }`
                    : ""
                }`}
              >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-[#f7f6f3] mb-4">
                  <Icon className="h-6 w-6 text-[#37352f]" />
                </div>
                <h3 className="text-lg font-semibold text-[#191919] mb-2">
                  {badge.title}
                </h3>
                <p className="text-sm text-[#787774] leading-relaxed">
                  {badge.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
