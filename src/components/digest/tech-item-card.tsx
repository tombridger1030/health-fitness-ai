"use client";

import { useState } from "react";
import {
  ExternalLink,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Calendar,
} from "lucide-react";
import type { TechItem } from "@/lib/types/digest";
import { SourceBadge } from "./source-badge";
import { LayerBadgeList } from "./layer-badge";

interface TechItemCardProps {
  item: TechItem;
  expanded?: boolean;
}

export function TechItemCard({ item, expanded = false }: TechItemCardProps) {
  const [isExpanded, setIsExpanded] = useState(expanded);

  // Format date for display
  const formatDate = (dateStr?: string): string | null => {
    if (!dateStr) return null;
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffHours < 24) {
        return diffHours <= 1 ? "1h ago" : `${diffHours}h ago`;
      } else if (diffDays < 7) {
        return diffDays === 1 ? "1d ago" : `${diffDays}d ago`;
      } else {
        return date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
      }
    } catch {
      return null;
    }
  };

  // Source-specific metadata display
  const renderMetadata = () => {
    switch (item.source) {
      case "arxiv":
        return item.metadata.authors?.length ? (
          <span className="text-xs text-[#666]">
            {item.metadata.authors.slice(0, 2).join(", ")}
            {(item.metadata.authors?.length ?? 0) > 2 && " et al."}
          </span>
        ) : null;

      case "hackernews":
        return (
          <div className="flex items-center gap-3 text-xs text-[#666]">
            {item.metadata.points && (
              <span className="font-medium text-orange-600">
                {item.metadata.points} pts
              </span>
            )}
            {item.metadata.comments !== undefined && (
              <span className="flex items-center gap-1">
                <MessageCircle className="w-3 h-3" />
                {item.metadata.comments}
              </span>
            )}
          </div>
        );

      case "blog":
        return item.metadata.publication ? (
          <span className="text-xs text-[#666] font-medium">
            {item.metadata.publication}
          </span>
        ) : null;

      case "github":
        return item.metadata.stars ? (
          <span className="text-xs text-[#666]">
            ⭐ {item.metadata.stars.toLocaleString()}
          </span>
        ) : null;

      case "reddit":
        return item.metadata.upvotes ? (
          <span className="text-xs text-[#666]">↑ {item.metadata.upvotes}</span>
        ) : null;

      default:
        return null;
    }
  };

  return (
    <div className="rounded-lg border border-[#eaeaea] bg-white overflow-hidden hover:border-[#ccc] transition-colors">
      {/* Header */}
      <div
        className="p-4 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            {/* Source + Score + Date */}
            <div className="flex items-center gap-2 mb-2">
              <SourceBadge source={item.source} />
              <span className="text-xs text-[#999]">Score: {item.score}</span>
              {formatDate(item.published_at) && (
                <span className="flex items-center gap-1 text-xs text-[#999]">
                  <Calendar className="w-3 h-3" />
                  {formatDate(item.published_at)}
                </span>
              )}
            </div>

            {/* Title */}
            <h3 className="font-medium text-[#191919] leading-snug line-clamp-2">
              {item.title}
            </h3>

            {/* Metadata */}
            <div className="mt-2">{renderMetadata()}</div>
          </div>

          {/* Expand/collapse */}
          <button className="p-1 text-[#999] hover:text-[#666]">
            {isExpanded ? (
              <ChevronUp className="w-5 h-5" />
            ) : (
              <ChevronDown className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded content */}
      {isExpanded && (
        <div className="px-4 pb-4 pt-0 border-t border-[#eaeaea]">
          {/* Summary */}
          {item.summary && (
            <p className="text-sm text-[#666] mt-3 leading-relaxed">
              {item.summary}
            </p>
          )}

          {/* Why it matters */}
          {item.why_it_matters && (
            <div className="mt-3 p-3 bg-[#f0fdf4] rounded-lg">
              <p className="text-sm text-[#166534]">
                <strong>Why it matters:</strong> {item.why_it_matters}
              </p>
            </div>
          )}

          {/* Layers */}
          {item.layers.length > 0 && (
            <div className="mt-3">
              <LayerBadgeList layers={item.layers} size="sm" />
            </div>
          )}

          {/* Links */}
          <div className="mt-4 flex items-center gap-3">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0ea371] text-white text-sm font-medium hover:bg-[#0d9668] transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              Open Link
            </a>

            {/* HN discussion link */}
            {item.source === "hackernews" && item.metadata.hn_url && (
              <a
                href={item.metadata.hn_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#eaeaea] text-[#666] text-sm font-medium hover:bg-[#fafafa] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Discussion
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
