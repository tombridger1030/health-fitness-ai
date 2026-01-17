"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SkinType } from "@/lib/types/skin-analysis";
import { Droplets, Sun, Leaf, Sparkles, Shield } from "lucide-react";

interface SkinTypeCardProps {
  skinType: SkinType;
}

const skinTypeIcons: Record<SkinType["type"], React.ReactNode> = {
  oily: <Droplets className="h-6 w-6" />,
  dry: <Sun className="h-6 w-6" />,
  combination: <Leaf className="h-6 w-6" />,
  normal: <Sparkles className="h-6 w-6" />,
  sensitive: <Shield className="h-6 w-6" />,
};

const skinTypeColors: Record<SkinType["type"], string> = {
  oily: "bg-blue-50 text-blue-600 border-blue-200",
  dry: "bg-amber-50 text-amber-600 border-amber-200",
  combination: "bg-green-50 text-green-600 border-green-200",
  normal: "bg-purple-50 text-purple-600 border-purple-200",
  sensitive: "bg-pink-50 text-pink-600 border-pink-200",
};

export function SkinTypeCard({ skinType }: SkinTypeCardProps) {
  const colorClass = skinTypeColors[skinType.type] || skinTypeColors.normal;

  return (
    <Card>
      <CardHeader className="pb-2">
        <p className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
          Skin Type
        </p>
      </CardHeader>
      <CardContent>
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-lg border ${colorClass}`}>
            {skinTypeIcons[skinType.type]}
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-black capitalize mb-1">
              {skinType.type}
            </h3>
            <p className="text-sm text-[var(--text-secondary)] mb-3">
              {skinType.description}
            </p>
            {skinType.characteristics.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {skinType.characteristics.map((char, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2 py-1 bg-[var(--surface)] text-[var(--text-secondary)] rounded-full"
                  >
                    {char}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
