"use client";

import * as React from "react";
import { FileUpload, type ProcessedImage } from "@/components/ui/file-upload";
import { WizardNavigation } from "@/components/wizard";
import { Lightbulb } from "lucide-react";

interface StepUploadProps {
  images: ProcessedImage[];
  onImagesChange: (images: ProcessedImage[]) => void;
  onNext: () => void;
}

export function StepUpload({
  images,
  onImagesChange,
  onNext,
}: StepUploadProps) {
  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          Upload Your Skin Photos
        </h1>
        <p className="text-[#666]">
          Upload up to 3 photos of your skin concerns
        </p>
      </div>

      <FileUpload
        onUpload={onImagesChange}
        value={images ?? []}
        maxFiles={3}
        maxSizeMB={10}
        label="Drag & drop photos"
        sublabel="or click to browse (up to 3)"
        className="mb-8"
      />

      <div className="bg-[#fafafa] rounded-lg p-4 border border-[#eaeaea]">
        <div className="flex items-start gap-3">
          <Lightbulb className="h-5 w-5 text-[#666] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-black mb-2">
              Tips for best results:
            </p>
            <ul className="text-sm text-[#666] space-y-1">
              <li>Use natural lighting</li>
              <li>Avoid flash photography</li>
              <li>Clean skin without makeup</li>
              <li>Focus on the area of concern</li>
            </ul>
          </div>
        </div>
      </div>

      <WizardNavigation
        onNext={onNext}
        nextDisabled={!images || images.length === 0}
        showBack={false}
      />
    </div>
  );
}
