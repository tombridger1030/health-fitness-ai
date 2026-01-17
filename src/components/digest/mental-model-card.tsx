import { Quote, Lightbulb, BookOpen } from "lucide-react";
import type { MentalModelPassage } from "@/lib/types/digest";

interface MentalModelCardProps {
  passage: MentalModelPassage;
}

const TAG_COLORS: Record<string, string> = {
  // Mindset
  first_principles: "bg-blue-50 text-blue-700",
  temporal_compression: "bg-purple-50 text-purple-700",
  pain_tolerance: "bg-red-50 text-red-700",
  probability_mindset: "bg-green-50 text-green-700",
  identity_decoupling: "bg-indigo-50 text-indigo-700",
  long_term_greedy: "bg-amber-50 text-amber-700",
  learning_velocity: "bg-cyan-50 text-cyan-700",
  // Abilities
  technical_leverage: "bg-orange-50 text-orange-700",
  sales: "bg-pink-50 text-pink-700",
  clear_communication: "bg-teal-50 text-teal-700",
  recruiting: "bg-violet-50 text-violet-700",
  capital_allocation: "bg-lime-50 text-lime-700",
  strategic_pattern: "bg-fuchsia-50 text-fuchsia-700",
  // Context
  competition: "bg-rose-50 text-rose-700",
  fundraising: "bg-emerald-50 text-emerald-700",
  hiring: "bg-sky-50 text-sky-700",
  crisis: "bg-red-100 text-red-800",
  scaling: "bg-blue-100 text-blue-800",
  product: "bg-green-100 text-green-800",
  execution: "bg-gray-100 text-gray-700",
};

function formatTag(tag: string): string {
  return tag
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function MentalModelCard({ passage }: MentalModelCardProps) {
  return (
    <div className="rounded-xl border border-[#eaeaea] bg-white overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0ea371]/5 to-transparent px-6 py-4 border-b border-[#eaeaea]">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#0ea371]/10 rounded-lg">
            <BookOpen className="w-5 h-5 text-[#0ea371]" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#999] uppercase tracking-wider">
              Mental Model
            </p>
            <h3 className="text-lg font-semibold text-black">
              &ldquo;{passage.book}&rdquo;{" "}
              <span className="text-[#666] font-normal">
                — {passage.subject}
              </span>
            </h3>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-4">
        {/* Situation */}
        {passage.situation && (
          <p className="text-sm text-[#666] italic">{passage.situation}</p>
        )}

        {/* Passage */}
        <div className="relative pl-6 border-l-2 border-[#0ea371]">
          <Quote className="absolute -left-3 -top-1 w-6 h-6 text-[#0ea371] bg-white" />
          <p className="text-[#37352f] leading-relaxed">{passage.passage}</p>
        </div>

        {/* Application */}
        {passage.application && (
          <div className="flex items-start gap-3 p-4 bg-[#0ea371]/5 rounded-lg">
            <Lightbulb className="w-5 h-5 text-[#0ea371] flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-medium text-[#0ea371] uppercase tracking-wider mb-1">
                Application
              </p>
              <p className="text-sm text-[#37352f]">{passage.application}</p>
            </div>
          </div>
        )}

        {/* Tags */}
        {passage.tags && passage.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {passage.tags.map((tag) => (
              <span
                key={tag}
                className={`px-2.5 py-1 text-xs font-medium rounded-full ${
                  TAG_COLORS[tag] || "bg-gray-100 text-gray-600"
                }`}
              >
                {formatTag(tag)}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
