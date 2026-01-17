"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { SkinCondition } from "@/lib/types/skin-analysis";
import { AlertCircle, AlertTriangle, Info } from "lucide-react";

interface ConditionCardProps {
  conditions: SkinCondition[];
}

interface SingleConditionProps {
  condition: SkinCondition;
}

const severityConfig = {
  mild: {
    icon: Info,
    variant: "success" as const,
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    textColor: "text-green-700",
  },
  moderate: {
    icon: AlertTriangle,
    variant: "warning" as const,
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    textColor: "text-amber-700",
  },
  severe: {
    icon: AlertCircle,
    variant: "error" as const,
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    textColor: "text-red-700",
  },
};

function SingleCondition({ condition }: SingleConditionProps) {
  // Normalize severity to lowercase and fallback to mild if unknown
  const normalizedSeverity = (condition.severity?.toLowerCase() ||
    "mild") as keyof typeof severityConfig;
  const config = severityConfig[normalizedSeverity] || severityConfig.mild;
  const Icon = config.icon;

  return (
    <div
      className={`p-4 rounded-lg border ${config.bgColor} ${config.borderColor}`}
    >
      <div className="flex items-start gap-3">
        <Icon className={`h-5 w-5 ${config.textColor} flex-shrink-0 mt-0.5`} />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-medium text-black">{condition.name}</h4>
            <Badge variant={config.variant} className="capitalize">
              {condition.severity}
            </Badge>
          </div>
          <p className="text-sm text-[var(--text-secondary)] mb-2">
            {condition.description}
          </p>
          {condition.affectedAreas.length > 0 && (
            <div className="flex flex-wrap gap-1">
              <span className="text-xs text-[var(--text-muted)]">
                Affected areas:
              </span>
              {condition.affectedAreas.map((area, idx) => (
                <span
                  key={idx}
                  className="text-xs text-[var(--text-secondary)]"
                >
                  {area}
                  {idx < condition.affectedAreas.length - 1 ? "," : ""}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ConditionCard({ conditions }: ConditionCardProps) {
  if (conditions.length === 0) {
    return null;
  }

  // Sort by severity (severe first)
  const sortedConditions = [...conditions].sort((a, b) => {
    const order: Record<string, number> = { severe: 0, moderate: 1, mild: 2 };
    const aSeverity = a.severity?.toLowerCase() || "mild";
    const bSeverity = b.severity?.toLowerCase() || "mild";
    return (order[aSeverity] ?? 2) - (order[bSeverity] ?? 2);
  });

  return (
    <Card>
      <CardHeader className="pb-2">
        <p className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
          Detected Conditions
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {sortedConditions.map((condition, idx) => (
            <SingleCondition key={idx} condition={condition} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
