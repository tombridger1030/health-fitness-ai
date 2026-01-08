"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface WizardContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function WizardContainer({ children, className }: WizardContainerProps) {
  return (
    <div className={cn("min-h-screen bg-white", className)}>
      <div className="max-w-2xl mx-auto px-6 py-12">{children}</div>
    </div>
  );
}
