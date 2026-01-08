"use client";

import * as React from "react";
import { FileUpload, type ProcessedImage } from "@/components/ui/file-upload";
import { WizardNavigation } from "@/components/wizard";
import { X, Upload, Loader2, AlertTriangle, Sparkles } from "lucide-react";
import { useClassifyPoses } from "@/lib/hooks/use-classify-poses";

interface PhotoSlot {
  key: string;
  label: string;
  description: string;
}

const PHOTO_SLOTS: PhotoSlot[] = [
  { key: "frontRelaxed", label: "Front", description: "Relaxed" },
  { key: "frontFlexed", label: "Front", description: "Flexed" },
  { key: "sideRelaxed", label: "Side", description: "Relaxed" },
  { key: "sideFlexed", label: "Side", description: "Flexed" },
  { key: "backRelaxed", label: "Back", description: "Relaxed" },
  { key: "backFlexed", label: "Back", description: "Flexed" },
];

interface Photos {
  frontRelaxed: ProcessedImage | null;
  frontFlexed: ProcessedImage | null;
  sideRelaxed: ProcessedImage | null;
  sideFlexed: ProcessedImage | null;
  backRelaxed: ProcessedImage | null;
  backFlexed: ProcessedImage | null;
}

interface StepPhotosProps {
  photos: Photos;
  onPhotoChange: (key: keyof Photos, photo: ProcessedImage | null) => void;
  onNext: () => void;
}

// Confidence threshold styles
function getConfidenceStyle(confidence: number): {
  border: string;
  badge: string;
  text: string;
} {
  if (confidence >= 0.8) {
    return {
      border: "border-[#0ea371]",
      badge: "bg-[#0ea371] text-white",
      text: "High confidence",
    };
  } else if (confidence >= 0.5) {
    return {
      border: "border-amber-400",
      badge: "bg-amber-100 text-amber-700",
      text: "Review suggested",
    };
  }
  return {
    border: "border-red-400",
    badge: "bg-red-100 text-red-700",
    text: "Low confidence",
  };
}

// Store classification confidence per slot
interface SlotConfidence {
  [key: string]: number;
}

export function StepPhotos({ photos, onPhotoChange, onNext }: StepPhotosProps) {
  const { isClassifying, error, classifyImages, clearError } =
    useClassifyPoses();
  const [slotConfidences, setSlotConfidences] = React.useState<SlotConfidence>(
    {},
  );
  const [classificationError, setClassificationError] = React.useState<
    string | null
  >(null);

  const uploadedCount = Object.values(photos).filter(Boolean).length;
  const allPhotosUploaded = uploadedCount === 6;

  // Get list of empty slot keys
  const getEmptySlots = (): (keyof Photos)[] => {
    return PHOTO_SLOTS.filter((slot) => !photos[slot.key as keyof Photos]).map(
      (slot) => slot.key as keyof Photos,
    );
  };

  // Handle bulk upload with AI classification
  const handleBulkUpload = async (images: ProcessedImage[]) => {
    if (images.length === 0) return;

    setClassificationError(null);

    // Try AI classification
    const result = await classifyImages(images);

    if (result) {
      // Successfully classified - assign to slots
      const newConfidences: SlotConfidence = {};

      result.results.forEach((imageWithClassification, slotKey) => {
        const image = imageWithClassification as ProcessedImage & {
          classification?: { confidence: number };
        };
        onPhotoChange(slotKey as keyof Photos, image);

        // Store confidence for UI
        if (image.classification) {
          newConfidences[slotKey] = image.classification.confidence;
        }
      });

      setSlotConfidences((prev) => ({ ...prev, ...newConfidences }));

      // Handle any images that weren't assigned (conflicts or unrecognized)
      if (result.conflicts.length > 0) {
        setClassificationError(
          `Some poses detected multiple times. Please review the assignments.`,
        );
      }
    } else {
      // Fallback to sequential assignment
      setClassificationError(
        "Auto-sort unavailable. Photos assigned in order.",
      );
      const emptySlots = getEmptySlots();
      images.forEach((image, index) => {
        if (index < emptySlots.length) {
          onPhotoChange(emptySlots[index], image);
        }
      });
    }
  };

  const handleRemove = (key: keyof Photos) => {
    onPhotoChange(key, null);
    // Clear confidence for this slot
    setSlotConfidences((prev) => {
      const updated = { ...prev };
      delete updated[key];
      return updated;
    });
  };

  // Handle single slot upload (direct assignment, no classification)
  const handleSlotUpload =
    (key: keyof Photos) => (images: ProcessedImage[]) => {
      if (images.length > 0) {
        onPhotoChange(key, images[0]);
        // Clear confidence since this is manual assignment
        setSlotConfidences((prev) => {
          const updated = { ...prev };
          delete updated[key];
          return updated;
        });
      }
    };

  const emptySlotCount = 6 - uploadedCount;

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          Upload Your Physique Photos
        </h1>
        <p className="text-[#666]">
          Upload 6 photos for accurate physique analysis
        </p>
      </div>

      {/* Bulk Upload Dropzone - only show if there are empty slots */}
      {emptySlotCount > 0 && !isClassifying && (
        <div className="mb-6">
          <FileUpload
            onUpload={handleBulkUpload}
            maxFiles={emptySlotCount}
            maxSizeMB={10}
            label={
              <span className="flex items-center gap-2 justify-center">
                <Sparkles className="h-4 w-4 text-[#0ea371]" />
                {`Drop up to ${emptySlotCount} photo${emptySlotCount > 1 ? "s" : ""} - AI will sort them`}
              </span>
            }
            sublabel="Auto-detects front/side/back and relaxed/flexed poses"
          />
        </div>
      )}

      {/* Loading State */}
      {isClassifying && (
        <div className="mb-6 p-6 rounded-lg border-2 border-dashed border-[#0ea371] bg-[#0ea371]/5">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 text-[#0ea371] animate-spin" />
            <div className="text-center">
              <p className="text-sm font-medium text-black">
                Analyzing poses...
              </p>
              <p className="text-xs text-[#666]">
                AI is detecting front/side/back and relaxed/flexed
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Classification Error/Warning */}
      {(classificationError || error) && (
        <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm text-amber-700">
              {classificationError || error}
            </p>
            <p className="text-xs text-amber-600 mt-1">
              You can drag photos to rearrange or click individual slots to
              upload.
            </p>
          </div>
          <button
            onClick={() => {
              setClassificationError(null);
              clearError();
            }}
            className="ml-auto text-amber-600 hover:text-amber-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Photo Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        {PHOTO_SLOTS.map((slot) => {
          const photo = photos[slot.key as keyof Photos];
          const confidence = slotConfidences[slot.key];
          const confidenceStyle = confidence
            ? getConfidenceStyle(confidence)
            : null;

          return (
            <div
              key={slot.key}
              className={`relative aspect-square rounded-lg border-2 overflow-hidden ${
                photo && confidenceStyle
                  ? `border-solid ${confidenceStyle.border}`
                  : "border-dashed border-[#eaeaea]"
              } bg-[#fafafa]`}
            >
              {photo ? (
                <>
                  <img
                    src={photo.preview}
                    alt={`${slot.label} ${slot.description}`}
                    className="w-full h-full object-cover"
                  />
                  {/* Confidence Badge - show if AI classified */}
                  {confidence !== undefined && (
                    <div
                      className={`absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-medium flex items-center gap-1 ${confidenceStyle?.badge}`}
                    >
                      <Sparkles className="h-2.5 w-2.5" />
                      {Math.round(confidence * 100)}%
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-2 py-1">
                    <p className="text-xs text-white text-center">
                      {slot.label} - {slot.description}
                    </p>
                  </div>
                  <button
                    onClick={() => handleRemove(slot.key as keyof Photos)}
                    className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <SlotUploader
                  slot={slot}
                  onUpload={handleSlotUpload(slot.key as keyof Photos)}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Progress */}
      <p className="text-sm text-[#666] text-center mb-6">
        {uploadedCount}/6 photos uploaded
      </p>

      <WizardNavigation
        onNext={onNext}
        nextDisabled={!allPhotosUploaded}
        showBack={false}
      />
    </div>
  );
}

// Individual slot uploader component
function SlotUploader({
  slot,
  onUpload,
}: {
  slot: PhotoSlot;
  onUpload: (images: ProcessedImage[]) => void;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = React.useState(false);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      // Dynamic import to avoid SSR issues
      const imageCompression = (await import("browser-image-compression"))
        .default;

      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
      };

      const compressedFile = await imageCompression(file, options);
      const preview = URL.createObjectURL(compressedFile);

      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          const base64Data = result.split(",")[1];
          resolve(base64Data);
        };
        reader.onerror = reject;
        reader.readAsDataURL(compressedFile);
      });

      onUpload([{ file: compressedFile, preview, base64 }]);
    } catch (error) {
      console.error("Error processing image:", error);
    } finally {
      setIsProcessing(false);
      // Reset input so same file can be selected again
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={isProcessing}
      className="w-full h-full flex flex-col items-center justify-center hover:bg-[#f0f0f0] transition-colors disabled:opacity-50"
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      {isProcessing ? (
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#eaeaea] border-t-[#0070f3]" />
      ) : (
        <>
          <Upload className="h-6 w-6 text-[#999] mb-2" />
          <p className="text-sm font-medium text-black">{slot.label}</p>
          <p className="text-xs text-[#666]">{slot.description}</p>
        </>
      )}
    </button>
  );
}
