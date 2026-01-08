"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { ResearchSource, SourceType } from "@/lib/types/skin-analysis";
import { BookOpen, ExternalLink, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface SourcesSectionProps {
  sources: ResearchSource[];
}

// Source type display configuration
const SOURCE_TYPE_CONFIG: Record<
  SourceType,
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
  review: {
    label: "Review",
    className: "bg-green-50 text-green-700 border-green-200",
  },
  dermatology: {
    label: "Dermatology",
    className: "bg-orange-50 text-orange-700 border-orange-200",
  },
  other: {
    label: "Source",
    className: "bg-gray-50 text-gray-700 border-gray-200",
  },
};

function SourceTypeBadge({ type }: { type?: SourceType }) {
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

  if (sources.length === 0) {
    return null;
  }

  const visibleSources = isExpanded ? sources : sources.slice(0, 3);
  const hasMore = sources.length > 3;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[#999]" />
          <p className="text-xs font-medium text-[#999] uppercase tracking-wider">
            Research Sources ({sources.length})
          </p>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {visibleSources.map((source, idx) => (
            <a
              key={idx}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-3 rounded-lg border border-[#eaeaea] hover:border-[#ccc] hover:bg-[#fafafa] transition-all group"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <SourceTypeBadge type={source.sourceType} />
                    {source.year && (
                      <span className="text-[10px] text-[#999]">
                        {source.year}
                      </span>
                    )}
                  </div>
                  <p className="font-medium text-black text-sm group-hover:text-blue-600 transition-colors line-clamp-2">
                    {source.title}
                  </p>
                  <p className="text-xs text-[#999] mt-1 line-clamp-2">
                    {source.relevance}
                  </p>
                </div>
                <ExternalLink className="h-4 w-4 text-[#999] group-hover:text-blue-600 flex-shrink-0 mt-1" />
              </div>
            </a>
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
