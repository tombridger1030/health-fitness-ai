import { ExternalLink, TrendingUp, Zap, Users } from "lucide-react";
import type { DigestPaper } from "@/lib/types/digest";
import { LayerBadgeList } from "./layer-badge";

interface PaperCardProps {
  paper: DigestPaper;
  variant?: "critical" | "notable";
}

export function PaperCard({ paper, variant = "critical" }: PaperCardProps) {
  const isCritical = variant === "critical";

  return (
    <div
      className={`rounded-xl border bg-white overflow-hidden transition-all hover:shadow-md ${
        isCritical ? "border-[#0ea371]/30" : "border-[#eaeaea]"
      }`}
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#eaeaea]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-black leading-snug line-clamp-2">
              {paper.title}
            </h3>
            {paper.authors && paper.authors.length > 0 && (
              <div className="flex items-center gap-1.5 mt-1.5 text-sm text-[#666]">
                <Users className="w-3.5 h-3.5" />
                <span className="truncate">
                  {paper.authors.slice(0, 3).join(", ")}
                  {paper.authors.length > 3 && " et al."}
                </span>
              </div>
            )}
          </div>
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-medium ${
              paper.score >= 20
                ? "bg-[#0ea371]/10 text-[#0ea371]"
                : paper.score >= 12
                  ? "bg-orange-50 text-orange-600"
                  : "bg-gray-100 text-gray-600"
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            {paper.score}
          </div>
        </div>

        {/* Layers */}
        {paper.layers && paper.layers.length > 0 && (
          <div className="mt-3">
            <LayerBadgeList layers={paper.layers} />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="px-5 py-4 space-y-3">
        {/* Summary */}
        {paper.summary && (
          <p className="text-sm text-[#37352f] leading-relaxed">
            {paper.summary}
          </p>
        )}

        {/* Why it matters */}
        {paper.why_it_matters && (
          <div className="flex items-start gap-2.5 p-3 bg-[#0ea371]/5 rounded-lg">
            <Zap className="w-4 h-4 text-[#0ea371] flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-medium text-[#0ea371] uppercase tracking-wider mb-0.5">
                Why it matters
              </p>
              <p className="text-sm text-[#37352f]">{paper.why_it_matters}</p>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-5 py-3 bg-[#fafafa] border-t border-[#eaeaea]">
        <a
          href={paper.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#0ea371] hover:text-[#0d8a63] transition-colors"
        >
          Read Paper
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}
