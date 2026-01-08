"use client";

import * as React from "react";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  MAX_CONCERN_AREAS,
  CONCERN_AREA_CONFIGS,
  type ConcernArea,
} from "@/lib/types/zone-capture";

interface ConcernAreaListProps {
  concernAreas: ConcernArea[];
  onAdd: () => void;
  onRemove: (id: string) => void;
}

export function ConcernAreaList({
  concernAreas,
  onAdd,
  onRemove,
}: ConcernAreaListProps) {
  const canAdd = concernAreas.length < MAX_CONCERN_AREAS;

  const getDisplayLabel = (area: ConcernArea) => {
    if (area.label === "custom" && area.customLabel) {
      return area.customLabel;
    }
    const config = CONCERN_AREA_CONFIGS.find((c) => c.label === area.label);
    return config?.displayName || area.label;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-black">
          Concern Areas ({concernAreas.length}/{MAX_CONCERN_AREAS})
        </h3>
      </div>

      {/* List of concern areas */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {/* Existing concern areas */}
        {concernAreas.map((area) => (
          <div
            key={area.id}
            className="relative aspect-square rounded-lg border border-[#eaeaea] overflow-hidden group"
          >
            <img
              src={area.image.preview}
              alt={getDisplayLabel(area)}
              className="w-full h-full object-cover"
            />

            {/* Label overlay */}
            <div className="absolute bottom-0 left-0 right-0 bg-black/70 px-2 py-1.5">
              <span className="text-xs font-medium text-white truncate block">
                {getDisplayLabel(area)}
              </span>
            </div>

            {/* Remove button */}
            <button
              onClick={() => onRemove(area.id)}
              className="absolute top-1.5 right-1.5 p-1 bg-black/60 rounded-full text-white hover:bg-black/80 transition-colors opacity-0 group-hover:opacity-100"
              aria-label={`Remove ${getDisplayLabel(area)}`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}

        {/* Add button */}
        {canAdd && (
          <button
            onClick={onAdd}
            className={cn(
              "aspect-square rounded-lg border-2 border-dashed border-[#eaeaea] flex flex-col items-center justify-center gap-2 hover:border-[#999] hover:bg-[#fafafa] transition-colors",
            )}
          >
            <div className="w-10 h-10 rounded-full bg-[#f5f5f5] flex items-center justify-center">
              <Plus className="h-5 w-5 text-[#666]" />
            </div>
            <span className="text-xs text-[#666] text-center px-2">
              Add concern area
            </span>
          </button>
        )}
      </div>

      {/* Helper text */}
      {concernAreas.length === 0 && (
        <p className="text-xs text-[#666]">
          Optional: Add close-up photos of specific problem areas (e.g.,
          temples, jawline, chin)
        </p>
      )}
    </div>
  );
}
