"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CONCERN_AREA_CONFIGS,
  type ConcernAreaLabel,
} from "@/lib/types/zone-capture";

interface ConcernLabelPickerProps {
  value: ConcernAreaLabel;
  onChange: (label: ConcernAreaLabel) => void;
  customLabel: string;
  onCustomLabelChange: (label: string) => void;
  usedLabels?: ConcernAreaLabel[];
}

export function ConcernLabelPicker({
  value,
  onChange,
  customLabel,
  onCustomLabelChange,
  usedLabels = [],
}: ConcernLabelPickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const selectedConfig = CONCERN_AREA_CONFIGS.find(
    (config) => config.label === value,
  );

  const availableConfigs = CONCERN_AREA_CONFIGS.filter(
    (config) => config.label === "custom" || !usedLabels.includes(config.label),
  );

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-black">
        Select area:
      </label>

      {/* Dropdown */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "w-full flex items-center justify-between px-4 py-3 rounded-lg border text-left transition-colors",
            isOpen
              ? "border-black ring-1 ring-black"
              : "border-[#eaeaea] hover:border-[#999]",
          )}
        >
          <div>
            <span className="text-sm font-medium text-black">
              {selectedConfig?.displayName || "Select area"}
            </span>
            {selectedConfig && (
              <p className="text-xs text-[#666] mt-0.5">
                {selectedConfig.commonConcerns}
              </p>
            )}
          </div>
          <ChevronDown
            className={cn(
              "h-5 w-5 text-[#666] transition-transform",
              isOpen && "rotate-180",
            )}
          />
        </button>

        {/* Dropdown menu */}
        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-10"
              onClick={() => setIsOpen(false)}
            />

            {/* Menu */}
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#eaeaea] rounded-lg shadow-lg z-20 max-h-64 overflow-y-auto">
              {availableConfigs.map((config) => (
                <button
                  key={config.label}
                  type="button"
                  onClick={() => {
                    onChange(config.label);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full px-4 py-3 text-left hover:bg-[#f5f5f5] transition-colors",
                    value === config.label && "bg-[#f5f5f5]",
                  )}
                >
                  <span className="text-sm font-medium text-black">
                    {config.displayName}
                  </span>
                  <p className="text-xs text-[#666] mt-0.5">
                    {config.commonConcerns}
                  </p>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Custom label input */}
      {value === "custom" && (
        <div>
          <label className="block text-sm text-[#666] mb-1">
            Describe the area:
          </label>
          <input
            type="text"
            value={customLabel}
            onChange={(e) => onCustomLabelChange(e.target.value)}
            placeholder="e.g., Left cheek near ear"
            className="w-full px-4 py-2 rounded-lg border border-[#eaeaea] focus:border-black focus:ring-1 focus:ring-black outline-none text-sm"
            maxLength={50}
          />
        </div>
      )}
    </div>
  );
}
