"use client";

import * as React from "react";
import { WizardContainer, WizardHeader } from "@/components/wizard";
import {
  StepSkill,
  StepLevel,
  StepGoal,
  StepSchedule,
  StepResources,
  StepAnalysis,
  StepResults,
} from "@/components/practice";
import { usePracticeWizard } from "@/lib/hooks/use-wizard";
import type { PracticeProgram } from "@/lib/types/practice-program";

const TOTAL_STEPS = 7;

export default function DeliberatePracticePage() {
  const {
    currentStep,
    data,
    nextStep,
    prevStep,
    setSkill,
    setLevel,
    setGoal,
    setSchedule,
    setResources,
    addResource,
    removeResource,
    toggleChapter,
    setSearching,
    setProgramResult,
    reset,
  } = usePracticeWizard();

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
    result: PracticeProgram | null,
    rawText: string,
  ) => {
    setProgramResult(result, rawText);
    nextStep();
  };

  // Adjust step display - step 6 is analysis, step 7 is results, but show as 6 and 7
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
        <StepSkill
          skill={data.skill}
          onSkillChange={setSkill}
          onNext={nextStep}
        />
      )}

      {currentStep === 2 && (
        <StepLevel
          level={data.level}
          onLevelChange={setLevel}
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
        <StepSchedule
          schedule={data.schedule}
          onScheduleChange={setSchedule}
          onBack={prevStep}
          onNext={nextStep}
        />
      )}

      {currentStep === 5 && (
        <StepResources
          skillName={data.skill.skillName}
          currentLevel={data.level.currentLevel}
          resources={data.resources}
          isSearching={data.isSearchingResources}
          onResourcesChange={setResources}
          onAddResource={addResource}
          onRemoveResource={removeResource}
          onToggleChapter={toggleChapter}
          onSearchingChange={setSearching}
          onBack={prevStep}
          onNext={nextStep}
        />
      )}

      {currentStep === 6 && (
        <StepAnalysis data={data} onComplete={handleAnalysisComplete} />
      )}

      {currentStep === 7 && (
        <StepResults
          result={data.programResult}
          rawText={data.rawProgramText || ""}
          onReset={handleReset}
        />
      )}
    </WizardContainer>
  );
}
