"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface CheckboxProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  label?: React.ReactNode;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, id, ...props }, ref) => {
    const checkboxId = id || React.useId();

    return (
      <div className="flex items-start gap-3">
        <div className="relative flex items-center">
          <input
            type="checkbox"
            id={checkboxId}
            ref={ref}
            className="peer sr-only"
            {...props}
          />
          <div
            className={cn(
              "h-5 w-5 rounded border border-[var(--border)] bg-white",
              "peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--accent)] peer-focus-visible:ring-offset-2",
              "peer-checked:bg-black peer-checked:border-black",
              "transition-colors cursor-pointer",
              className,
            )}
            onClick={() => {
              const input = document.getElementById(
                checkboxId,
              ) as HTMLInputElement;
              if (input) input.click();
            }}
          >
            <Check className="h-4 w-4 text-white opacity-0 peer-checked:opacity-100 absolute top-0.5 left-0.5 transition-opacity pointer-events-none" />
          </div>
        </div>
        {label && (
          <label
            htmlFor={checkboxId}
            className="text-sm text-[var(--text-secondary)] cursor-pointer leading-5"
          >
            {label}
          </label>
        )}
      </div>
    );
  },
);
Checkbox.displayName = "Checkbox";

export { Checkbox };
