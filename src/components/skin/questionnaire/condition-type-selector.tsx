"use client";

import * as React from "react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import type {
  ConditionName,
  DetectedCondition,
  ConditionConfirmation,
} from "@/lib/types/skin-analysis";
import {
  getConditionSubtypes,
  getSubtypeLabel,
} from "@/lib/types/skin-analysis";
import { cn } from "@/lib/utils";
import { hasTypePhotos, getTypePhoto } from "@/lib/skin/reference-photos";
import { DermNetAttribution } from "@/components/skin/dermnet-attribution";
import { ExternalLink, ImageOff, Check } from "lucide-react";

interface ConditionTypeSelectorProps {
  condition: DetectedCondition;
  selectedTypes?: string[];
  onSelect: (confirmation: ConditionConfirmation) => void;
}

const CONDITION_DISPLAY_NAMES: Record<ConditionName, string> = {
  acne: "Acne",
  hyperpigmentation: "Dark Spots / Hyperpigmentation",
  rosacea: "Rosacea",
  eczema: "Eczema / Dermatitis",
  aging: "Signs of Aging",
  dehydration: "Dehydration",
  oiliness: "Oily Skin",
  dryness: "Dry Skin",
  sensitivity: "Sensitive Skin",
  // Glass skin metrics
  luminosity: "Luminosity / Radiance",
  texture: "Skin Texture",
  hydration: "Hydration",
};

const CONDITION_INSTRUCTIONS: Partial<Record<ConditionName, string>> = {
  acne: "Select all the types of acne you see in your photos",
  rosacea: "Which symptoms of rosacea do you experience?",
  hyperpigmentation: "What types of dark spots do you have?",
  eczema: "Where do you primarily experience eczema?",
};

// Component for reference photo with loading state
function TypePhotoCard({
  condition,
  subtype,
  isSelected,
  onClick,
}: {
  condition: ConditionName;
  subtype: string;
  isSelected: boolean;
  onClick: () => void;
}) {
  const [imageError, setImageError] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const photo = getTypePhoto(condition, subtype);
  const labelInfo = getSubtypeLabel(condition, subtype);

  if (!photo || !labelInfo) return null;

  return (
    <Card
      className={cn(
        "cursor-pointer transition-all border-2 overflow-hidden",
        isSelected
          ? "border-black bg-[#fafafa]"
          : "border-[#eaeaea] hover:border-[#ccc]",
      )}
      onClick={onClick}
    >
      {/* Photo section */}
      <div className="relative aspect-square w-full bg-[#f5f5f5]">
        {imageError ? (
          <a
            href={photo.attributionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute inset-0 flex flex-col items-center justify-center text-[#999] hover:bg-[#eaeaea] transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            <ImageOff className="h-6 w-6 mb-1" />
            <span className="text-[10px] flex items-center gap-0.5">
              View ref
              <ExternalLink className="h-2.5 w-2.5" />
            </span>
          </a>
        ) : (
          <>
            {isLoading && (
              <div className="absolute inset-0 animate-pulse bg-[#eaeaea]" />
            )}
            <Image
              src={photo.imageUrl}
              alt={photo.alt}
              fill
              className={cn(
                "object-cover transition-opacity duration-200",
                isLoading ? "opacity-0" : "opacity-100",
              )}
              sizes="(max-width: 640px) 50vw, 150px"
              onLoad={() => setIsLoading(false)}
              onError={() => {
                setIsLoading(false);
                setImageError(true);
              }}
              unoptimized
            />
          </>
        )}

        {/* Checkbox overlay */}
        <div
          className={cn(
            "absolute top-2 right-2 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors",
            isSelected ? "bg-black border-black" : "bg-white/80 border-[#ccc]",
          )}
        >
          {isSelected && <Check className="h-3 w-3 text-white" />}
        </div>
      </div>

      {/* Label section */}
      <div className="p-3">
        <p className="font-medium text-sm text-black">{labelInfo.label}</p>
        <p className="text-xs text-[#666] mt-0.5">{labelInfo.description}</p>
      </div>
    </Card>
  );
}

export function ConditionTypeSelector({
  condition,
  selectedTypes = [],
  onSelect,
}: ConditionTypeSelectorProps) {
  const subtypes = getConditionSubtypes(condition.name);
  const displayName = CONDITION_DISPLAY_NAMES[condition.name];
  const instruction = CONDITION_INSTRUCTIONS[condition.name];
  const showPhotos = hasTypePhotos(condition.name);

  // If no subtypes available, this condition doesn't support type selection
  if (subtypes.length === 0) {
    return null;
  }

  const handleToggleType = (subtype: string) => {
    const newSelectedTypes = selectedTypes.includes(subtype)
      ? selectedTypes.filter((t) => t !== subtype)
      : [...selectedTypes, subtype];

    onSelect({
      name: condition.name,
      confirmedTypes:
        newSelectedTypes.length > 0 ? newSelectedTypes : undefined,
    });
  };

  const handleSkip = () => {
    onSelect({
      name: condition.name,
      skipped: true,
    });
  };

  const handleConfirm = () => {
    if (selectedTypes.length > 0) {
      onSelect({
        name: condition.name,
        confirmedTypes: selectedTypes,
      });
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-medium text-black mb-1">
          We detected signs of {displayName.toLowerCase()}
        </h3>
        <p className="text-sm text-[#666]">
          {instruction ?? "Select all types that apply to your skin"}
        </p>
      </div>

      {/* Type selection grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {subtypes.map((subtype) => {
          const isSelected = selectedTypes.includes(subtype);

          return showPhotos ? (
            <TypePhotoCard
              key={subtype}
              condition={condition.name}
              subtype={subtype}
              isSelected={isSelected}
              onClick={() => handleToggleType(subtype)}
            />
          ) : (
            <TypeTextCard
              key={subtype}
              condition={condition.name}
              subtype={subtype}
              isSelected={isSelected}
              onClick={() => handleToggleType(subtype)}
            />
          );
        })}
      </div>

      {/* DermNet Attribution */}
      {showPhotos && <DermNetAttribution compact />}

      {/* Selection count & actions */}
      <div className="flex items-center justify-between pt-2">
        <p className="text-sm text-[#666]">
          {selectedTypes.length === 0
            ? "No types selected"
            : `${selectedTypes.length} type${selectedTypes.length > 1 ? "s" : ""} selected`}
        </p>
        <button
          onClick={handleSkip}
          className="text-sm text-[#666] hover:text-black transition-colors"
        >
          Skip - I&apos;m not sure
        </button>
      </div>
    </div>
  );
}

// Fallback card for conditions without photos
function TypeTextCard({
  condition,
  subtype,
  isSelected,
  onClick,
}: {
  condition: ConditionName;
  subtype: string;
  isSelected: boolean;
  onClick: () => void;
}) {
  const labelInfo = getSubtypeLabel(condition, subtype);

  if (!labelInfo) return null;

  return (
    <Card
      className={cn(
        "p-4 cursor-pointer transition-all border-2",
        isSelected
          ? "border-black bg-[#fafafa]"
          : "border-[#eaeaea] hover:border-[#ccc]",
      )}
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5",
            isSelected ? "bg-black border-black" : "border-[#ccc]",
          )}
        >
          {isSelected && <Check className="h-3 w-3 text-white" />}
        </div>
        <div>
          <p className="font-medium text-sm text-black">{labelInfo.label}</p>
          <p className="text-xs text-[#666] mt-0.5">{labelInfo.description}</p>
        </div>
      </div>
    </Card>
  );
}
