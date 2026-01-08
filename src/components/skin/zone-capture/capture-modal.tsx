"use client";

import * as React from "react";
import { X, Upload, Camera } from "lucide-react";
import { cn } from "@/lib/utils";
import { FileUpload, type ProcessedImage } from "@/components/ui/file-upload";
import { CameraCapture } from "./camera-capture";
import type { ZoneConfig, ConcernAreaLabel } from "@/lib/types/zone-capture";
import { ConcernLabelPicker } from "./concern-label-picker";

type CaptureTab = "upload" | "camera";

interface CaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (image: ProcessedImage) => void;
  zone?: ZoneConfig; // If capturing a standard zone
  isConcernArea?: boolean; // If capturing a concern area
  onConcernCapture?: (
    label: ConcernAreaLabel,
    image: ProcessedImage,
    customLabel?: string,
  ) => void;
}

export function CaptureModal({
  isOpen,
  onClose,
  onCapture,
  zone,
  isConcernArea = false,
  onConcernCapture,
}: CaptureModalProps) {
  const [activeTab, setActiveTab] = React.useState<CaptureTab>("camera");
  const [cameraSupported, setCameraSupported] = React.useState(true);
  const [concernLabel, setConcernLabel] =
    React.useState<ConcernAreaLabel>("temples");
  const [customLabel, setCustomLabel] = React.useState("");

  // Check camera support on mount
  React.useEffect(() => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraSupported(false);
      setActiveTab("upload");
    }
  }, []);

  // Reset state when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setConcernLabel("temples");
      setCustomLabel("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const title = isConcernArea
    ? "Add Concern Area"
    : zone
      ? `Capture: ${zone.label}`
      : "Capture Photo";

  const tips = zone?.tips || [
    "Get close to the concern area",
    "Make sure lighting shows detail",
    "Hold steady for clear photo",
  ];

  const handleUpload = (images: ProcessedImage[]) => {
    if (images.length > 0) {
      const image = images[0];
      if (isConcernArea && onConcernCapture) {
        onConcernCapture(
          concernLabel,
          image,
          concernLabel === "custom" ? customLabel : undefined,
        );
      } else {
        onCapture(image);
      }
      onClose();
    }
  };

  const handleCameraCapture = (image: ProcessedImage) => {
    if (isConcernArea && onConcernCapture) {
      onConcernCapture(
        concernLabel,
        image,
        concernLabel === "custom" ? customLabel : undefined,
      );
    } else {
      onCapture(image);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#eaeaea]">
          <h2 className="text-lg font-semibold text-black">{title}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#f5f5f5] rounded-full transition-colors"
          >
            <X className="h-5 w-5 text-[#666]" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {/* Concern Area Label Picker */}
          {isConcernArea && (
            <div className="mb-6">
              <ConcernLabelPicker
                value={concernLabel}
                onChange={setConcernLabel}
                customLabel={customLabel}
                onCustomLabelChange={setCustomLabel}
              />
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            {cameraSupported && (
              <button
                onClick={() => setActiveTab("camera")}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-colors",
                  activeTab === "camera"
                    ? "bg-black text-white"
                    : "bg-[#f5f5f5] text-[#666] hover:bg-[#eaeaea]",
                )}
              >
                <Camera className="h-4 w-4" />
                Camera
              </button>
            )}
            <button
              onClick={() => setActiveTab("upload")}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-colors",
                activeTab === "upload"
                  ? "bg-black text-white"
                  : "bg-[#f5f5f5] text-[#666] hover:bg-[#eaeaea]",
              )}
            >
              <Upload className="h-4 w-4" />
              Upload
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === "camera" && cameraSupported ? (
            <CameraCapture onCapture={handleCameraCapture} tips={tips} />
          ) : (
            <div>
              <FileUpload
                onUpload={handleUpload}
                maxFiles={1}
                label="Drag & drop photo"
                sublabel="or click to browse"
              />

              {/* Tips */}
              <div className="mt-6 p-4 bg-[#fafafa] rounded-lg">
                <p className="text-sm font-medium text-black mb-2">Tips:</p>
                <ul className="space-y-1">
                  {tips.map((tip, index) => (
                    <li
                      key={index}
                      className="text-sm text-[#666] flex items-start gap-2"
                    >
                      <span className="text-[#999]">•</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
