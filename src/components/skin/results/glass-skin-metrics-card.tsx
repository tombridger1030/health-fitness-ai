"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { GlassSkinMetrics } from "@/lib/types/skin-analysis";
import { Sparkles, Layers, Droplets, Target } from "lucide-react";

interface GlassSkinMetricsCardProps {
  metrics: GlassSkinMetrics;
}

const metricConfig = {
  luminosity: {
    icon: Sparkles,
    label: "Luminosity",
    description: "Light reflection and glow",
    levels: {
      dull: {
        color: "bg-gray-50 text-gray-600 border-gray-200",
        label: "Dull",
      },
      fair: {
        color: "bg-yellow-50 text-yellow-600 border-yellow-200",
        label: "Fair",
      },
      good: {
        color: "bg-amber-50 text-amber-600 border-amber-200",
        label: "Good",
      },
      radiant: {
        color: "bg-orange-50 text-orange-600 border-orange-200",
        label: "Radiant",
      },
    },
  },
  texture: {
    icon: Layers,
    label: "Texture",
    description: "Surface smoothness",
    levels: {
      rough: {
        color: "bg-red-50 text-red-600 border-red-200",
        label: "Rough",
      },
      uneven: {
        color: "bg-orange-50 text-orange-600 border-orange-200",
        label: "Uneven",
      },
      smooth: {
        color: "bg-green-50 text-green-600 border-green-200",
        label: "Smooth",
      },
      porcelain: {
        color: "bg-emerald-50 text-emerald-600 border-emerald-200",
        label: "Porcelain",
      },
    },
  },
  hydration: {
    icon: Droplets,
    label: "Hydration",
    description: "Moisture and plumpness",
    levels: {
      dehydrated: {
        color: "bg-red-50 text-red-600 border-red-200",
        label: "Dehydrated",
      },
      normal: {
        color: "bg-blue-50 text-blue-600 border-blue-200",
        label: "Normal",
      },
      hydrated: {
        color: "bg-cyan-50 text-cyan-600 border-cyan-200",
        label: "Hydrated",
      },
      plump: {
        color: "bg-teal-50 text-teal-600 border-teal-200",
        label: "Plump",
      },
    },
  },
};

function MetricBar({
  score,
  maxScore = 10,
}: {
  score: number;
  maxScore?: number;
}) {
  const percentage = (score / maxScore) * 100;

  // Color based on score
  let barColor = "bg-red-400";
  if (percentage >= 70) {
    barColor = "bg-emerald-400";
  } else if (percentage >= 50) {
    barColor = "bg-amber-400";
  } else if (percentage >= 30) {
    barColor = "bg-orange-400";
  }

  return (
    <div className="h-2 bg-[#f0f0f0] rounded-full overflow-hidden">
      <div
        className={`h-full ${barColor} rounded-full transition-all duration-500`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

interface LevelConfig {
  color: string;
  label: string;
}

function MetricRow({
  metricKey,
  data,
}: {
  metricKey: "luminosity" | "texture" | "hydration";
  data: { score: number; level: string; observations: string[] };
}) {
  const config = metricConfig[metricKey];
  const Icon = config.icon;
  const levels = config.levels as Record<string, LevelConfig>;
  const levelConfig: LevelConfig =
    levels[data.level] || levels[Object.keys(levels)[0]];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-md border ${levelConfig.color}`}>
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <span className="text-sm font-medium text-black">
              {config.label}
            </span>
            <span className="text-xs text-[#999] ml-2 hidden sm:inline">
              {config.description}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`text-xs px-2 py-0.5 rounded-full ${levelConfig.color}`}
          >
            {levelConfig.label}
          </span>
          <span className="text-sm font-semibold text-black">
            {data.score}/10
          </span>
        </div>
      </div>
      <MetricBar score={data.score} />
      {data.observations.length > 0 && (
        <p className="text-xs text-[#666] pl-9">
          {data.observations.join(", ")}
        </p>
      )}
    </div>
  );
}

export function GlassSkinMetricsCard({ metrics }: GlassSkinMetricsCardProps) {
  // Determine readiness level message
  let readinessMessage = "";
  let readinessColor = "";
  if (metrics.overallReadiness >= 80) {
    readinessMessage = "Near Glass Skin - Maintenance Phase";
    readinessColor = "text-emerald-600";
  } else if (metrics.overallReadiness >= 60) {
    readinessMessage = "Good Progress - Refinement Phase";
    readinessColor = "text-amber-600";
  } else if (metrics.overallReadiness >= 40) {
    readinessMessage = "Foundation Building - Optimization Phase";
    readinessColor = "text-orange-600";
  } else {
    readinessMessage = "Starting Point - Focus on Fundamentals";
    readinessColor = "text-red-600";
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100">
              <Target className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#999] uppercase tracking-wider">
                Glass Skin Readiness
              </p>
              <p className={`text-sm font-medium ${readinessColor}`}>
                {readinessMessage}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-black">
              {metrics.overallReadiness}%
            </p>
          </div>
        </div>
        {/* Overall progress bar */}
        <div className="mt-3">
          <div className="h-3 bg-[#f0f0f0] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-400 to-pink-400 rounded-full transition-all duration-500"
              style={{ width: `${metrics.overallReadiness}%` }}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <MetricRow metricKey="luminosity" data={metrics.luminosity} />
        <MetricRow metricKey="texture" data={metrics.texture} />
        <MetricRow metricKey="hydration" data={metrics.hydration} />
      </CardContent>
    </Card>
  );
}
