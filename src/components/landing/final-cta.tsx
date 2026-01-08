"use client";

import { useEffect, useRef, useState } from "react";

export function FinalCTA() {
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
      { threshold: 0.3 },
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const scrollToTools = () => {
    document.getElementById("tools")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section ref={sectionRef} className="py-24 md:py-32 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <h2
          className={`text-3xl md:text-5xl font-bold tracking-tight text-[#0a0a0a] mb-6 ${
            isVisible ? "animate-fade-up" : ""
          }`}
        >
          Ready to Transform?
        </h2>
        <p
          className={`text-lg text-[#737373] mb-10 ${
            isVisible ? "animate-fade-up delay-100" : ""
          }`}
        >
          Start your journey today with our free AI-powered tools.
        </p>
        <button
          onClick={scrollToTools}
          className={`gradient-button text-lg ${
            isVisible ? "animate-fade-up delay-200" : ""
          }`}
        >
          Get Started Free
        </button>
        <p
          className={`mt-6 text-sm text-[#999] ${
            isVisible ? "animate-fade-up delay-300" : ""
          }`}
        >
          No account required
        </p>
      </div>
    </section>
  );
}
