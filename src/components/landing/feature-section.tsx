"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface FeatureSectionProps {
  id?: string;
  title: string;
  headline: string;
  description: string;
  features: string[];
  href: string;
  ctaText: string;
  visual: React.ReactNode;
  reversed?: boolean;
}

export function FeatureSection({
  id,
  title,
  headline,
  description,
  features,
  href,
  ctaText,
  visual,
  reversed = false,
}: FeatureSectionProps) {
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
    <section id={id} ref={sectionRef} className="py-24 md:py-32 px-6">
      <div className="max-w-6xl mx-auto">
        <div
          className={`grid md:grid-cols-2 gap-12 md:gap-20 items-center ${
            reversed ? "md:grid-flow-dense" : ""
          }`}
        >
          {/* Content */}
          <div className={reversed ? "md:col-start-2" : ""}>
            <span
              className={`badge mb-4 ${isVisible ? "animate-fade-up" : ""}`}
            >
              {title}
            </span>
            <h2
              className={`text-3xl md:text-4xl font-bold tracking-tight text-[#191919] mb-4 ${
                isVisible ? "animate-fade-up delay-100" : ""
              }`}
            >
              {headline}
            </h2>
            <p
              className={`text-lg text-[#787774] mb-8 leading-relaxed ${
                isVisible ? "animate-fade-up delay-200" : ""
              }`}
            >
              {description}
            </p>

            <ul
              className={`space-y-3 mb-8 ${isVisible ? "animate-fade-up delay-300" : ""}`}
            >
              {features.map((feature, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 text-[#37352f]"
                >
                  <svg
                    className="h-5 w-5 mt-0.5 text-[#37352f] flex-shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  {feature}
                </li>
              ))}
            </ul>

            <Link
              href={href}
              className={`inline-flex items-center gap-2 text-[#37352f] font-medium hover:gap-3 transition-all ${
                isVisible ? "animate-fade-up delay-400" : ""
              }`}
            >
              {ctaText}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Visual */}
          <div
            className={`${reversed ? "md:col-start-1" : ""} ${
              isVisible
                ? reversed
                  ? "animate-slide-left"
                  : "animate-slide-right"
                : ""
            }`}
          >
            <div className="feature-visual aspect-[4/3] flex items-center justify-center p-8">
              {visual}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
