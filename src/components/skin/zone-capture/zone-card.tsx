"use client";

import * as React from "react";
import { Camera, Upload, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProcessedImage } from "@/components/ui/file-upload";
import type { ZoneConfig } from "@/lib/types/zone-capture";

interface ZoneCardProps {
  zone: ZoneConfig;
  image: ProcessedImage | null;
  onCapture: () => void;
  onRemove: () => void;
}

export function ZoneCard({ zone, image, onCapture, onRemove }: ZoneCardProps) {
  const hasImage = image !== null;

  return (
    <div
      className={cn(
        "relative aspect-square rounded-lg border-2 overflow-hidden transition-all",
        hasImage
          ? "border-black bg-black"
          : zone.required
            ? "border-dashed border-[#0070f3] bg-[#fafafa] hover:bg-[#f0f0f0]"
            : "border-dashed border-[#eaeaea] bg-[#fafafa] hover:bg-[#f0f0f0]",
      )}
    >
      {hasImage ? (
        <>
          {/* Image preview */}
          <img
            src={image.preview}
            alt={zone.label}
            className="w-full h-full object-cover"
          />

          {/* Label overlay */}
          <div className="absolute bottom-0 left-0 right-0 bg-black/70 px-3 py-2">
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-green-400" />
              <span className="text-sm font-medium text-white">
                {zone.label}
              </span>
            </div>
          </div>

          {/* Remove button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="absolute top-2 right-2 p-1.5 bg-black/60 rounded-full text-white hover:bg-black/80 transition-colors"
            aria-label={`Remove ${zone.label} photo`}
          >
            <X className="h-4 w-4" />
          </button>
        </>
      ) : (
        <button
          onClick={onCapture}
          className="w-full h-full flex flex-col items-center justify-center p-4 cursor-pointer"
        >
          {/* Icon */}
          <div
            className={cn(
              "w-12 h-12 rounded-full flex items-center justify-center mb-3",
              zone.required ? "bg-[#0070f3]/10" : "bg-[#eaeaea]",
            )}
          >
            <Camera
              className={cn(
                "h-6 w-6",
                zone.required ? "text-[#0070f3]" : "text-[#666]",
              )}
            />
          </div>

          {/* Label */}
          <p className="text-sm font-medium text-black mb-1">{zone.label}</p>

          {/* Description */}
          <p className="text-xs text-[#666] text-center mb-2">
            {zone.description}
          </p>

          {/* Required badge */}
          {zone.required ? (
            <span className="text-[10px] font-medium text-[#0070f3] bg-[#0070f3]/10 px-2 py-0.5 rounded-full">
              Required
            </span>
          ) : (
            <span className="text-[10px] font-medium text-[#999] bg-[#f0f0f0] px-2 py-0.5 rounded-full">
              Optional
            </span>
          )}
        </button>
      )}
    </div>
  );
}
