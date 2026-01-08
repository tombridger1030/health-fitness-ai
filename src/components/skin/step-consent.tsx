"use client";

import * as React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { WizardNavigation } from "@/components/wizard";
import { AlertTriangle } from "lucide-react";

interface StepConsentProps {
  consentGiven: boolean;
  onConsentChange: (consent: boolean) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepConsent({
  consentGiven,
  onConsentChange,
  onBack,
  onNext,
}: StepConsentProps) {
  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          Before We Analyze
        </h1>
      </div>

      <div className="bg-[#fffbeb] rounded-lg p-6 border border-[#fde68a] mb-8">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-[#d97706] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-[#92400e] mb-3">
              Important Disclaimer
            </p>
            <p className="text-sm text-[#a16207] mb-4">
              This AI analysis is for informational purposes only and is NOT a
              substitute for professional medical advice, diagnosis, or
              treatment.
            </p>
            <ul className="text-sm text-[#a16207] space-y-2">
              <li>Results are AI-generated estimates</li>
              <li>Always consult a dermatologist for concerns</li>
              <li>Seek immediate care for severe symptoms</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg p-4 border border-[#eaeaea]">
        <Checkbox
          checked={consentGiven}
          onChange={(e) => onConsentChange(e.target.checked)}
          label="I understand this is not medical advice and I will consult a professional for any concerns"
        />
      </div>

      <WizardNavigation
        onBack={onBack}
        onNext={onNext}
        nextLabel="Start Analysis"
        nextDisabled={!consentGiven}
      />
    </div>
  );
}
