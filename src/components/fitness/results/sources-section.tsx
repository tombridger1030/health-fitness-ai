"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { FitnessResearchSource } from "@/lib/types/fitness-analysis";
import {
  ChevronDown,
  ChevronUp,
  FlaskConical,
  BookOpen,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SourcesSectionProps {
  sources: FitnessResearchSource[];
}

type FitnessSourceType = "pubmed" | "journal" | "study" | "other";

// Source type display configuration
const SOURCE_TYPE_CONFIG: Record<
  FitnessSourceType,
  { label: string; className: string }
> = {
  pubmed: {
    label: "PubMed",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  journal: {
    label: "Journal",
    className: "bg-purple-50 text-purple-700 border-purple-200",
  },
  study: {
    label: "Study",
    className: "bg-green-50 text-green-700 border-green-200",
  },
  other: {
    label: "Source",
    className: "bg-gray-50 text-gray-700 border-gray-200",
  },
};

function SourceTypeBadge({ type }: { type?: FitnessSourceType }) {
  const config = SOURCE_TYPE_CONFIG[type || "other"];
  return (
    <span
      className={cn(
        "text-[10px] font-medium px-1.5 py-0.5 rounded border",
        config.className,
      )}
    >
      {config.label}
    </span>
  );
}

export function SourcesSection({ sources }: SourcesSectionProps) {
  const [isExpanded, setIsExpanded] = React.useState(false);

  if (!sources || sources.length === 0) {
    return null;
  }

  const visibleSources = isExpanded ? sources : sources.slice(0, 3);
  const hasMore = sources.length > 3;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-[#0ea371]" />
          <p className="text-xs font-medium text-[#999] uppercase tracking-wider">
            Research Sources ({sources.length})
          </p>
        </div>
        <p className="text-xs text-[#666] mt-1">
          Evidence-based studies informing your personalized plan
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {visibleSources.map((source, idx) => (
            <div
              key={idx}
              className="p-3 rounded-lg border border-[#eaeaea] bg-white"
            >
              <div className="flex items-start gap-3">
                <BookOpen className="h-4 w-4 text-[#0ea371] flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <SourceTypeBadge
                      type={source.sourceType as FitnessSourceType}
                    />
                    {source.year && (
                      <span className="text-[10px] text-[#999]">
                        {source.year}
                      </span>
                    )}
                  </div>
                  {source.url ? (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-black text-sm line-clamp-2 hover:text-[#0ea371] transition-colors flex items-start gap-1.5 group"
                    >
                      <span className="flex-1">{source.title}</span>
                      <ExternalLink className="h-3 w-3 flex-shrink-0 mt-0.5 text-[#999] group-hover:text-[#0ea371]" />
                    </a>
                  ) : (
                    <p className="font-medium text-black text-sm line-clamp-2">
                      {source.title}
                    </p>
                  )}
                  {/* Citation info */}
                  {(source.authors || source.journal) && (
                    <p className="text-xs text-[#888] mt-0.5 italic">
                      {source.authors}
                      {source.authors && source.journal && " — "}
                      {source.journal}
                    </p>
                  )}
                  <p className="text-xs text-[#666] mt-1 line-clamp-2">
                    {source.relevance}
                  </p>
                  {source.keyFinding && (
                    <p className="text-xs text-[#0ea371] mt-1.5 font-medium">
                      Key finding: {source.keyFinding}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {hasMore && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 mt-4 text-sm text-[#666] hover:text-black transition-colors"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="h-4 w-4" />
                Show less
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4" />
                Show {sources.length - 3} more sources
              </>
            )}
          </button>
        )}
      </CardContent>
    </Card>
  );
}
