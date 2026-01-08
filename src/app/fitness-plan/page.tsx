"use client";

import * as React from "react";
import { WizardContainer, WizardHeader } from "@/components/wizard";
import {
  StepPhotos,
  StepMeasurements,
  StepGoal,
  StepActivity,
  StepExperience,
  StepRecovery,
  StepAnalysis,
  StepResults,
} from "@/components/fitness";
import { useFitnessWizard } from "@/lib/hooks/use-wizard";
import type { FitnessAnalysisResult } from "@/lib/types/fitness-analysis";

const TOTAL_STEPS = 7;

export default function FitnessPlanPage() {
  const {
    currentStep,
    data,
    nextStep,
    prevStep,
    setPhoto,
    setMeasurements,
    setGoal,
    setActivity,
    setExperience,
    setRecovery,
    setAnalysisResult,
    reset,
  } = useFitnessWizard();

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
    result: FitnessAnalysisResult | null,
    rawText: string,
  ) => {
    setAnalysisResult(result, rawText);
    nextStep();
  };

  // Adjust step display - step 7 is analysis, step 8 is results
  const displayStep = currentStep > 7 ? 7 : currentStep;

  return (
    <WizardContainer>
      <WizardHeader
        currentStep={displayStep}
        totalSteps={TOTAL_STEPS}
        backHref="/"
        backLabel="Back to Home"
      />

      {currentStep === 1 && (
        <StepPhotos
          photos={data.photos}
          onPhotoChange={setPhoto}
          onNext={nextStep}
        />
      )}

      {currentStep === 2 && (
        <StepMeasurements
          measurements={data.measurements}
          onMeasurementsChange={setMeasurements}
          onBack={prevStep}
          onNext={nextStep}
        />
      )}

      {currentStep === 3 && (
        <StepGoal
          goal={data.goal}
          onGoalChange={setGoal}
          onBack={prevStep}
          onNext={nextStep}
        />
      )}

      {currentStep === 4 && (
        <StepActivity
          activity={data.activity}
          onActivityChange={setActivity}
          onBack={prevStep}
          onNext={nextStep}
        />
      )}

      {currentStep === 5 && (
        <StepExperience
          experience={data.experience}
          onExperienceChange={setExperience}
          onBack={prevStep}
          onNext={nextStep}
        />
      )}

      {currentStep === 6 && (
        <StepRecovery
          recovery={data.recovery}
          onRecoveryChange={setRecovery}
          onBack={prevStep}
          onNext={nextStep}
        />
      )}

      {currentStep === 7 && (
        <StepAnalysis data={data} onComplete={handleAnalysisComplete} />
      )}

      {currentStep === 8 && (
        <StepResults
          result={data.analysisResult}
          rawText={data.rawAnalysisText || ""}
          onReset={handleReset}
        />
      )}
    </WizardContainer>
  );
}
