"use client";

import * as React from "react";
import { WizardContainer, WizardHeader } from "@/components/wizard";
import {
  StepZoneUpload,
  StepQuestionnaire,
  StepConsent,
  StepAnalysis,
  StepResults,
} from "@/components/skin";
import { useSkinWizard } from "@/lib/hooks/use-wizard";
import type { EnhancedSkinAnalysisResult } from "@/lib/types/skin-analysis";

const TOTAL_STEPS = 5;

export default function SkinAnalysisPage() {
  const {
    currentStep,
    data,
    nextStep,
    prevStep,
    setZoneImage,
    addConcernArea,
    removeConcernArea,
    setQuestionnaire,
    setConsent,
    setAnalysisResult,
    reset,
  } = useSkinWizard();

  // Reset wizard state only when coming from home (with ?new=1 param)
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("new") === "1") {
      reset();
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  const handleReset = () => {
    reset();
  };

  const handleAnalysisComplete = (
    result: EnhancedSkinAnalysisResult | null,
    rawText: string | null,
  ) => {
    setAnalysisResult(result, rawText);
    nextStep();
  };

  return (
    <WizardContainer>
      <WizardHeader
        currentStep={currentStep}
        totalSteps={TOTAL_STEPS}
        backHref="/"
        backLabel="Back to Home"
      />

      {/* Step 1: Upload Photos */}
      {currentStep === 1 && (
        <StepZoneUpload
          zoneImages={data.zoneImages}
          concernAreas={data.concernAreas}
          onSetZoneImage={setZoneImage}
          onAddConcernArea={addConcernArea}
          onRemoveConcernArea={removeConcernArea}
          onNext={nextStep}
        />
      )}

      {/* Step 2: Questionnaire (NEW) */}
      {currentStep === 2 && (
        <StepQuestionnaire
          images={data.images}
          questionnaire={data.questionnaire}
          onQuestionnaireChange={setQuestionnaire}
          onBack={prevStep}
          onNext={nextStep}
        />
      )}

      {/* Step 3: Consent */}
      {currentStep === 3 && (
        <StepConsent
          consentGiven={data.consentGiven}
          onConsentChange={setConsent}
          onBack={prevStep}
          onNext={nextStep}
        />
      )}

      {/* Step 4: Analysis */}
      {currentStep === 4 && (
        <StepAnalysis
          images={data.images}
          zoneImages={data.zoneImages}
          concernAreas={data.concernAreas}
          questionnaire={data.questionnaire}
          onComplete={handleAnalysisComplete}
        />
      )}

      {/* Step 5: Results */}
      {currentStep === 5 && (data.analysisResult || data.rawAnalysisText) && (
        <StepResults
          result={data.analysisResult}
          rawText={data.rawAnalysisText}
          onReset={handleReset}
        />
      )}
    </WizardContainer>
  );
}
