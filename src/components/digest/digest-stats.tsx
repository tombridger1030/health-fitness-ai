import {
  FileText,
  Layers,
  Github,
  MessageSquare,
  Rss,
  Newspaper,
  Sparkles,
} from "lucide-react";
import type { TechnicalLayer, ItemSource } from "@/lib/types/digest";
import { LayerBadgeList } from "./layer-badge";

const SOURCE_ICONS: Record<ItemSource, React.ElementType> = {
  arxiv: FileText,
  hackernews: MessageSquare,
  blog: Rss,
  github: Github,
  reddit: Newspaper,
  curated: Sparkles,
};

const SOURCE_LABELS: Record<ItemSource, string> = {
  arxiv: "arXiv",
  hackernews: "HN",
  blog: "Blogs",
  github: "GitHub",
  reddit: "Reddit",
  curated: "Curated",
};

interface DigestStatsProps {
  stats: {
    // New multi-source format
    total_fetched?: number;
    by_source?: Record<ItemSource, number>;
    layers_covered: TechnicalLayer[];
    // Legacy format (for backwards compatibility)
    total_papers_fetched?: number;
    papers_above_threshold?: number;
  };
  generatedAt?: string;
}

export function DigestStats({ stats, generatedAt }: DigestStatsProps) {
  const formatTime = (isoString: string): string => {
    try {
      return new Date(isoString).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return "";
    }
  };

  // Handle both new and legacy formats
  const totalItems = stats.total_fetched ?? stats.total_papers_fetched ?? 0;
  const bySource = stats.by_source;

  return (
    <div className="rounded-xl border border-[#eaeaea] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Stats */}
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2 text-sm text-[#666]">
            <FileText className="w-4 h-4" />
            <span>
              <strong className="text-black">{totalItems}</strong> items
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm text-[#666]">
            <Layers className="w-4 h-4" />
            <span>
              <strong className="text-black">
                {stats.layers_covered.length}
              </strong>{" "}
              layers
            </span>
          </div>

          {/* Source breakdown */}
          {bySource && (
            <div className="flex items-center gap-3">
              {(Object.entries(bySource) as [ItemSource, number][])
                .filter(([, count]) => count > 0)
                .map(([source, count]) => {
                  const Icon = SOURCE_ICONS[source];
                  const label = SOURCE_LABELS[source];
                  return (
                    <div
                      key={source}
                      className="flex items-center gap-1 text-xs text-[#666]"
                      title={`${count} from ${label}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{count}</span>
                    </div>
                  );
                })}
            </div>
          )}
        </div>

        {/* Layers */}
        {stats.layers_covered.length > 0 && (
          <LayerBadgeList layers={stats.layers_covered} size="sm" />
        )}
      </div>

      {/* Generated time */}
      {generatedAt && (
        <p className="mt-3 pt-3 border-t border-[#eaeaea] text-xs text-[#999]">
          Generated at {formatTime(generatedAt)}
        </p>
      )}
    </div>
  );
}
