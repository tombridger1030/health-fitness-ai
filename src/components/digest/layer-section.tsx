"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Brain, Bot } from "lucide-react";
import type { TechnicalLayer, TechItem } from "@/lib/types/digest";
import { TechItemCard } from "./tech-item-card";

// Only 2 layers are active
type ActiveLayer = "ai_ml" | "robotics";

const LAYER_CONFIG: Record<
  ActiveLayer,
  {
    label: string;
    icon: React.ElementType;
    bg: string;
    text: string;
    border: string;
    iconBg: string;
  }
> = {
  ai_ml: {
    label: "AI/ML Fundamentals",
    icon: Brain,
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-200",
    iconBg: "bg-blue-100",
  },
  robotics: {
    label: "Robotics & Embodied Systems",
    icon: Bot,
    bg: "bg-orange-50",
    text: "text-orange-700",
    border: "border-orange-200",
    iconBg: "bg-orange-100",
  },
};

interface LayerSectionProps {
  layer: TechnicalLayer;
  items: TechItem[];
  defaultExpanded?: boolean;
}

export function LayerSection({
  layer,
  items,
  defaultExpanded = true,
}: LayerSectionProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  // Only render active layers
  if (layer !== "ai_ml" && layer !== "robotics") return null;

  const config = LAYER_CONFIG[layer];
  if (items.length === 0) return null;

  return (
    <div className={`rounded-xl border ${config.border} overflow-hidden`}>
      {/* Section Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`w-full flex items-center justify-between p-4 ${config.bg} hover:opacity-90 transition-opacity`}
      >
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${config.iconBg}`}>
            <config.icon className={`w-5 h-5 ${config.text}`} />
          </div>
          <h2 className={`font-semibold ${config.text}`}>{config.label}</h2>
          <span className="text-sm text-[#666] bg-white/60 px-2 py-0.5 rounded-full">
            {items.length} {items.length === 1 ? "item" : "items"}
          </span>
        </div>
        <span className={config.text}>
          {isExpanded ? (
            <ChevronUp className="w-5 h-5" />
          ) : (
            <ChevronDown className="w-5 h-5" />
          )}
        </span>
      </button>

      {/* Items */}
      {isExpanded && (
        <div className="p-4 space-y-3 bg-white">
          {items.map((item) => (
            <TechItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

interface LayerSectionsProps {
  itemsByLayer: Record<TechnicalLayer, TechItem[]>;
}

export function LayerSections({ itemsByLayer }: LayerSectionsProps) {
  // Simplified: only show core layers
  const layerOrder: TechnicalLayer[] = ["ai_ml", "robotics"];

  // Track seen item IDs to avoid showing duplicates across layers
  const seenIds = new Set<string>();

  // Build deduplicated items per layer
  const deduplicatedByLayer: Record<TechnicalLayer, TechItem[]> = {} as Record<
    TechnicalLayer,
    TechItem[]
  >;

  for (const layer of layerOrder) {
    const items = itemsByLayer[layer] || [];
    const uniqueItems: TechItem[] = [];

    for (const item of items) {
      if (!seenIds.has(item.id)) {
        seenIds.add(item.id);
        uniqueItems.push(item);
      }
    }

    deduplicatedByLayer[layer] = uniqueItems;
  }

  // Filter to layers that have items after deduplication
  const activeLayers = layerOrder.filter(
    (layer) => deduplicatedByLayer[layer]?.length > 0,
  );

  if (activeLayers.length === 0) {
    return (
      <div className="text-center py-12 text-[#666]">
        No items found for today&apos;s digest.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {activeLayers.map((layer) => (
        <LayerSection
          key={layer}
          layer={layer}
          items={deduplicatedByLayer[layer]}
          defaultExpanded={true}
        />
      ))}
    </div>
  );
}
