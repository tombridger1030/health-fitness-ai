"use client";

import * as React from "react";
import { WizardNavigation } from "@/components/wizard";
import { Progress } from "@/components/ui/progress";
import type { ProcessedImage } from "@/components/ui/file-upload";
import type {
  QuestionnaireData,
  QuickDetectionResult,
  DetectedCondition,
  ConditionConfirmation,
  ConditionName,
} from "@/lib/types/skin-analysis";
import { getConditionSubtypes } from "@/lib/types/skin-analysis";
import { ContextQuestions } from "./questionnaire/context-questions";
import { ConditionTypeSelector } from "./questionnaire/condition-type-selector";
import { Loader2 } from "lucide-react";

interface StepQuestionnaireProps {
  images: ProcessedImage[];
  questionnaire: QuestionnaireData;
  onQuestionnaireChange: (updates: Partial<QuestionnaireData>) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepQuestionnaire({
  images,
  questionnaire,
  onQuestionnaireChange,
  onBack,
  onNext,
}: StepQuestionnaireProps) {
  const [isDetecting, setIsDetecting] = React.useState(false);
  const [detectError, setDetectError] = React.useState<string | null>(null);
  const hasStartedDetection = React.useRef(false);

  // Run quick detection on mount
  React.useEffect(() => {
    if (hasStartedDetection.current) return;
    if (questionnaire.quickDetection) return; // Already have results
    hasStartedDetection.current = true;

    const runDetection = async () => {
      setIsDetecting(true);
      setDetectError(null);

      try {
        const imageData = images.map((img) => ({
          base64: img.base64,
          type: img.file.type,
        }));

        const response = await fetch("/api/quick-detect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ images: imageData }),
        });

        if (!response.ok) {
          throw new Error("Quick detection failed");
        }

        const result: QuickDetectionResult = await response.json();
        onQuestionnaireChange({ quickDetection: result });
      } catch (err) {
        console.error("Quick detection error:", err);
        setDetectError("Could not analyze photos. You can still continue.");
      } finally {
        setIsDetecting(false);
      }
    };

    runDetection();
  }, [images, questionnaire.quickDetection, onQuestionnaireChange]);

  // Get conditions that have subtypes available for type confirmation
  const typeableConditions =
    questionnaire.quickDetection?.detectedConditions.filter(
      (c) => getConditionSubtypes(c.name).length > 0,
    ) || [];

  // Handle type confirmation
  const handleTypeConfirm = (confirmation: ConditionConfirmation) => {
    const existing = questionnaire.conditionConfirmations;
    const filtered = existing.filter((c) => c.name !== confirmation.name);
    onQuestionnaireChange({
      conditionConfirmations: [...filtered, confirmation],
    });
  };

  // Get selected types for a condition
  const getSelectedTypes = (conditionName: ConditionName): string[] => {
    const confirmation = questionnaire.conditionConfirmations.find(
      (c) => c.name === conditionName,
    );
    return confirmation?.confirmedTypes ?? [];
  };

  // Check if form is valid enough to continue
  const isValid = questionnaire.duration !== null && questionnaire.age !== "";

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          Tell Us About Your Skin
        </h1>
        <p className="text-sm text-[#666]">
          This helps us provide more accurate and personalized recommendations
        </p>
      </div>

      {/* Image Preview */}
      <div className="flex justify-center gap-4 mb-6">
        {images.map((image, index) => (
          <img
            key={index}
            src={image.preview}
            alt={`Uploaded skin image ${index + 1}`}
            className="w-16 h-16 object-cover rounded-lg border border-[#eaeaea]"
          />
        ))}
      </div>

      {/* Quick Detection Loading */}
      {isDetecting && (
        <div className="bg-[#fafafa] rounded-lg p-6 border border-[#eaeaea] mb-6">
          <div className="flex items-center justify-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-[#666]" />
            <span className="text-sm text-[#666]">
              Analyzing your photos to personalize questions...
            </span>
          </div>
          <Progress value={50} className="mt-4" />
        </div>
      )}

      {/* Detection Error */}
      {detectError && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 p-4 rounded-lg mb-6">
          <p className="text-sm">{detectError}</p>
        </div>
      )}

      {/* Main Form */}
      <div className="bg-white rounded-lg p-6 border border-[#eaeaea] mb-6">
        <ContextQuestions
          data={questionnaire}
          onChange={onQuestionnaireChange}
        />
      </div>

      {/* Type Confirmation for Detected Conditions */}
      {!isDetecting && typeableConditions.length > 0 && (
        <div className="space-y-6 mb-6">
          <div className="text-center">
            <h2 className="text-lg font-medium text-black mb-1">
              Confirm What We Detected
            </h2>
            <p className="text-sm text-[#666]">
              Select the types that match what you see in your photos
            </p>
          </div>

          {typeableConditions.map((condition) => (
            <div
              key={condition.name}
              className="bg-white rounded-lg p-6 border border-[#eaeaea]"
            >
              <ConditionTypeSelector
                condition={condition}
                selectedTypes={getSelectedTypes(condition.name)}
                onSelect={handleTypeConfirm}
              />
            </div>
          ))}
        </div>
      )}

      {/* Quick Detection Results Summary */}
      {!isDetecting && questionnaire.quickDetection && (
        <div className="bg-[#fafafa] rounded-lg p-4 border border-[#eaeaea] mb-6">
          <p className="text-xs text-[#666]">
            <span className="font-medium">Detected skin type:</span>{" "}
            <span className="capitalize">
              {questionnaire.quickDetection.skinTypeGuess}
            </span>
            {questionnaire.quickDetection.detectedConditions.length > 0 && (
              <>
                {" "}
                | <span className="font-medium">Possible concerns:</span>{" "}
                {questionnaire.quickDetection.detectedConditions
                  .map((c) => c.name)
                  .join(", ")}
              </>
            )}
          </p>
        </div>
      )}

      <WizardNavigation
        onBack={onBack}
        onNext={onNext}
        nextDisabled={!isValid || isDetecting}
        nextLabel="Continue"
      />
    </div>
  );
}
