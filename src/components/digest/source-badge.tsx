import type { ItemSource } from "@/lib/types/digest";
import {
  FileText,
  Github,
  MessageSquare,
  Newspaper,
  Rss,
  Sparkles,
} from "lucide-react";

const SOURCE_CONFIG: Record<
  ItemSource,
  { label: string; bg: string; text: string; icon: React.ElementType }
> = {
  arxiv: {
    label: "arXiv",
    bg: "bg-red-50",
    text: "text-red-700",
    icon: FileText,
  },
  hackernews: {
    label: "HN",
    bg: "bg-orange-50",
    text: "text-orange-700",
    icon: MessageSquare,
  },
  blog: {
    label: "Blog",
    bg: "bg-blue-50",
    text: "text-blue-700",
    icon: Rss,
  },
  github: {
    label: "GitHub",
    bg: "bg-gray-100",
    text: "text-gray-700",
    icon: Github,
  },
  reddit: {
    label: "Reddit",
    bg: "bg-orange-100",
    text: "text-orange-800",
    icon: Newspaper,
  },
  curated: {
    label: "Curated",
    bg: "bg-purple-50",
    text: "text-purple-700",
    icon: Sparkles,
  },
};

interface SourceBadgeProps {
  source: ItemSource;
  showIcon?: boolean;
}

export function SourceBadge({ source, showIcon = true }: SourceBadgeProps) {
  const config = SOURCE_CONFIG[source];

  if (!config) return null;

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${config.bg} ${config.text}`}
    >
      {showIcon && <Icon className="w-3 h-3" />}
      {config.label}
    </span>
  );
}
