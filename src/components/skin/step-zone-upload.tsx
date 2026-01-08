"use client";

import * as React from "react";
import { Lightbulb } from "lucide-react";
import { WizardNavigation } from "@/components/wizard";
import { type ProcessedImage } from "@/components/ui/file-upload";
import {
  ZoneCard,
  CaptureModal,
  ConcernAreaList,
} from "@/components/skin/zone-capture";
import {
  ZONE_CONFIGS,
  type ZoneId,
  type ZoneImages,
  type ConcernArea,
  type ConcernAreaLabel,
} from "@/lib/types/zone-capture";

interface StepZoneUploadProps {
  zoneImages: ZoneImages;
  concernAreas: ConcernArea[];
  onSetZoneImage: (zoneId: ZoneId, image: ProcessedImage | null) => void;
  onAddConcernArea: (
    label: ConcernAreaLabel,
    image: ProcessedImage,
    customLabel?: string,
  ) => void;
  onRemoveConcernArea: (id: string) => void;
  onNext: () => void;
}

interface ModalState {
  isOpen: boolean;
  zoneId: ZoneId | null;
  isConcernArea: boolean;
}

export function StepZoneUpload({
  zoneImages,
  concernAreas,
  onSetZoneImage,
  onAddConcernArea,
  onRemoveConcernArea,
  onNext,
}: StepZoneUploadProps) {
  const [modalState, setModalState] = React.useState<ModalState>({
    isOpen: false,
    zoneId: null,
    isConcernArea: false,
  });

  // Check if Full Face (required) is captured
  const hasRequiredImage = zoneImages.fullFace !== null;

  // Count captured zones
  const capturedZoneCount = Object.values(zoneImages).filter(
    (img) => img !== null,
  ).length;

  const openZoneModal = (zoneId: ZoneId) => {
    setModalState({ isOpen: true, zoneId, isConcernArea: false });
  };

  const openConcernModal = () => {
    setModalState({ isOpen: true, zoneId: null, isConcernArea: true });
  };

  const closeModal = () => {
    setModalState({ isOpen: false, zoneId: null, isConcernArea: false });
  };

  const handleZoneCapture = (image: ProcessedImage) => {
    if (modalState.zoneId) {
      onSetZoneImage(modalState.zoneId, image);
    }
  };

  const handleZoneRemove = (zoneId: ZoneId) => {
    onSetZoneImage(zoneId, null);
  };

  const handleConcernCapture = (
    label: ConcernAreaLabel,
    image: ProcessedImage,
    customLabel?: string,
  ) => {
    onAddConcernArea(label, image, customLabel);
  };

  const currentZone = modalState.zoneId
    ? ZONE_CONFIGS.find((z) => z.id === modalState.zoneId)
    : undefined;

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          Capture Your Skin Photos
        </h1>
        <p className="text-[#666]">
          Follow the zones below for the best analysis results
        </p>
      </div>

      {/* Zone Grid */}
      <div className="mb-8">
        <h2 className="text-sm font-medium text-black mb-3">Standard Zones</h2>
        <div className="grid grid-cols-3 gap-4">
          {ZONE_CONFIGS.map((zone) => (
            <ZoneCard
              key={zone.id}
              zone={zone}
              image={zoneImages[zone.id]}
              onCapture={() => openZoneModal(zone.id)}
              onRemove={() => handleZoneRemove(zone.id)}
            />
          ))}
        </div>
      </div>

      {/* Concern Areas */}
      <div className="mb-8">
        <ConcernAreaList
          concernAreas={concernAreas}
          onAdd={openConcernModal}
          onRemove={onRemoveConcernArea}
        />
      </div>

      {/* Tips */}
      <div className="bg-[#fafafa] rounded-lg p-4 border border-[#eaeaea] mb-6">
        <div className="flex items-start gap-3">
          <Lightbulb className="h-5 w-5 text-[#666] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-black mb-2">
              Tips for best results:
            </p>
            <ul className="text-sm text-[#666] space-y-1">
              <li>Use natural lighting</li>
              <li>Clean skin without makeup</li>
              <li>Face the camera directly for Full Face</li>
              <li>Get close for T-Zone and concern areas</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Progress indicator */}
      <p className="text-sm text-[#666] text-center mb-4">
        {capturedZoneCount}/3 zones captured
        {!hasRequiredImage && (
          <span className="text-[#0070f3]"> (Full Face required)</span>
        )}
      </p>

      {/* Capture Modal */}
      <CaptureModal
        isOpen={modalState.isOpen}
        onClose={closeModal}
        onCapture={handleZoneCapture}
        zone={currentZone}
        isConcernArea={modalState.isConcernArea}
        onConcernCapture={handleConcernCapture}
      />

      <WizardNavigation
        onNext={onNext}
        nextDisabled={!hasRequiredImage}
        showBack={false}
      />
    </div>
  );
}
