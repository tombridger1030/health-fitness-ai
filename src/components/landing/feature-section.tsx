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
  return (
    <section id={id} className="py-24 md:py-32 px-6">
      <div className="max-w-6xl mx-auto">
        <div
          className={`grid md:grid-cols-2 gap-12 md:gap-20 items-center ${
            reversed ? "md:grid-flow-dense" : ""
          }`}
        >
          {/* Content */}
          <div className={reversed ? "md:col-start-2" : ""}>
            <span className="badge mb-4">{title}</span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#0a0f1a] mb-4">
              {headline}
            </h2>
            <p className="text-lg text-[#64748b] mb-8 leading-relaxed">
              {description}
            </p>

            <ul className="space-y-3 mb-8">
              {features.map((feature, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 text-[#334155]"
                >
                  <svg
                    className="h-5 w-5 mt-0.5 text-[#0ea5e9] flex-shrink-0"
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
              className="arrow-link inline-flex items-center gap-2 text-[#334155] font-medium hover:text-[#0ea5e9] transition-colors"
            >
              {ctaText}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Visual */}
          <div className={reversed ? "md:col-start-1" : ""}>
            <div className="feature-visual aspect-[4/3] flex items-center justify-center p-8">
              {visual}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
