"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, TrendingUp } from "lucide-react";
import type { DigestPaper, TechnicalLayer } from "@/lib/types/digest";
import { LayerBadgeList } from "./layer-badge";

interface PaperListItemProps {
  paper: DigestPaper;
  defaultExpanded?: boolean;
}

function PaperListItem({ paper, defaultExpanded = false }: PaperListItemProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div className="border-b border-[#eaeaea] last:border-b-0">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-[#fafafa] transition-colors"
      >
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-black text-sm leading-snug line-clamp-1">
            {paper.title}
          </h4>
          {paper.layers && paper.layers.length > 0 && (
            <div className="mt-1.5">
              <LayerBadgeList layers={paper.layers} size="sm" />
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <div
            className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
              paper.score >= 12
                ? "bg-orange-50 text-orange-600"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            <TrendingUp className="w-3 h-3" />
            {paper.score}
          </div>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-[#999]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#999]" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3">
          {paper.summary && (
            <p className="text-sm text-[#666] leading-relaxed pl-0">
              {paper.summary}
            </p>
          )}
          <a
            href={paper.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0ea371] hover:text-[#0d8a63] transition-colors"
          >
            Read Paper
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </div>
  );
}

interface RawFeedItem {
  title: string;
  url: string;
  score: number;
  layers: TechnicalLayer[];
}

interface PaperListProps {
  papers: (DigestPaper | RawFeedItem)[];
  title: string;
  description?: string;
  variant?: "notable" | "raw";
}

export function PaperList({
  papers,
  title,
  description,
  variant = "notable",
}: PaperListProps) {
  if (!papers || papers.length === 0) return null;

  return (
    <div className="rounded-xl border border-[#eaeaea] bg-white overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#eaeaea] bg-[#fafafa]">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-black">{title}</h3>
            {description && (
              <p className="text-sm text-[#666] mt-0.5">{description}</p>
            )}
          </div>
          <span className="text-sm text-[#999]">{papers.length} papers</span>
        </div>
      </div>

      {/* List */}
      <div className="divide-y divide-[#eaeaea]">
        {papers.map((paper, index) => (
          <PaperListItem
            key={paper.url || index}
            paper={paper as DigestPaper}
            defaultExpanded={variant === "notable" && index === 0}
          />
        ))}
      </div>
    </div>
  );
}
