"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, type SelectOption } from "@/components/ui/select";
import { WizardNavigation } from "@/components/wizard";

interface Measurements {
  height: string;
  heightUnit: "ft" | "cm";
  weight: string;
  weightUnit: "lbs" | "kg";
  chest?: string;
  waist?: string;
  arms?: string;
  thighs?: string;
}

interface StepMeasurementsProps {
  measurements: Measurements;
  onMeasurementsChange: (measurements: Partial<Measurements>) => void;
  onBack: () => void;
  onNext: () => void;
}

const heightOptions: SelectOption[] = [
  { value: "ft", label: "feet" },
  { value: "cm", label: "cm" },
];

const weightOptions: SelectOption[] = [
  { value: "lbs", label: "lbs" },
  { value: "kg", label: "kg" },
];

export function StepMeasurements({
  measurements,
  onMeasurementsChange,
  onBack,
  onNext,
}: StepMeasurementsProps) {
  const isValid = measurements.height && measurements.weight;

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black mb-2">
          Your Body Measurements
        </h1>
      </div>

      {/* Required Measurements */}
      <div className="bg-white rounded-lg p-6 border border-[#eaeaea] mb-6">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <Label htmlFor="height">Height</Label>
            <div className="flex gap-2 mt-1.5">
              <Input
                id="height"
                type="text"
                placeholder="5'10&quot;"
                value={measurements.height}
                onChange={(e) =>
                  onMeasurementsChange({ height: e.target.value })
                }
                className="flex-1"
              />
              <Select
                options={heightOptions}
                value={measurements.heightUnit}
                onChange={(value) =>
                  onMeasurementsChange({ heightUnit: value as "ft" | "cm" })
                }
                className="w-24"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="weight">Weight</Label>
            <div className="flex gap-2 mt-1.5">
              <Input
                id="weight"
                type="number"
                placeholder="180"
                value={measurements.weight}
                onChange={(e) =>
                  onMeasurementsChange({ weight: e.target.value })
                }
                className="flex-1"
              />
              <Select
                options={weightOptions}
                value={measurements.weightUnit}
                onChange={(value) =>
                  onMeasurementsChange({ weightUnit: value as "lbs" | "kg" })
                }
                className="w-24"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Optional Measurements */}
      <div className="bg-[#fafafa] rounded-lg p-6 border border-[#eaeaea]">
        <p className="text-sm font-medium text-black mb-4">
          Body Measurements (optional but recommended)
        </p>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="chest">Chest</Label>
            <Input
              id="chest"
              type="number"
              placeholder="40"
              suffix="in"
              value={measurements.chest || ""}
              onChange={(e) => onMeasurementsChange({ chest: e.target.value })}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="waist">Waist</Label>
            <Input
              id="waist"
              type="number"
              placeholder="34"
              suffix="in"
              value={measurements.waist || ""}
              onChange={(e) => onMeasurementsChange({ waist: e.target.value })}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="arms">Arms</Label>
            <Input
              id="arms"
              type="number"
              placeholder="15"
              suffix="in"
              value={measurements.arms || ""}
              onChange={(e) => onMeasurementsChange({ arms: e.target.value })}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="thighs">Thighs</Label>
            <Input
              id="thighs"
              type="number"
              placeholder="22"
              suffix="in"
              value={measurements.thighs || ""}
              onChange={(e) => onMeasurementsChange({ thighs: e.target.value })}
              className="mt-1.5"
            />
          </div>
        </div>
      </div>

      <WizardNavigation
        onBack={onBack}
        onNext={onNext}
        nextDisabled={!isValid}
      />
    </div>
  );
}
