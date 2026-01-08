"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { RootCause } from "@/lib/types/skin-analysis";
import { Search } from "lucide-react";

interface RootCausesSectionProps {
  rootCauses: RootCause[];
}

export function RootCausesSection({ rootCauses }: RootCausesSectionProps) {
  if (rootCauses.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <p className="text-xs font-medium text-[#999] uppercase tracking-wider">
          Possible Root Causes
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {rootCauses.map((cause, idx) => (
            <div
              key={idx}
              className="flex gap-3 p-3 rounded-lg bg-[#fafafa] border border-[#eaeaea]"
            >
              <Search className="h-4 w-4 text-[#999] flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-black text-sm">{cause.cause}</p>
                <p className="text-sm text-[#666] mt-1">{cause.explanation}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
