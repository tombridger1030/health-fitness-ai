"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type {
  Phase3Result,
  GlassSkinEnhancement,
  ProductRecommendationWithEvidence,
  RoutineStep,
} from "@/lib/types/skin-analysis";
import {
  Sparkles,
  Layers,
  Droplets,
  FlaskConical,
  ShoppingBag,
  Sun,
  Moon,
  Award,
  Beaker,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Pill,
} from "lucide-react";

interface GlassSkinEnhancementSectionProps {
  phase3: Phase3Result;
}

const metricIcons = {
  luminosity: Sparkles,
  texture: Layers,
  hydration: Droplets,
};

const metricColors = {
  luminosity: {
    bg: "bg-amber-50",
    border: "border-amber-200",
    text: "text-amber-700",
    icon: "text-amber-500",
  },
  texture: {
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    text: "text-emerald-700",
    icon: "text-emerald-500",
  },
  hydration: {
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-700",
    icon: "text-blue-500",
  },
};

function EnhancementCard({
  enhancement,
}: {
  enhancement: GlassSkinEnhancement;
}) {
  const Icon = metricIcons[enhancement.targetMetric];
  const colors = metricColors[enhancement.targetMetric];

  return (
    <div className={`p-4 rounded-lg border ${colors.bg} ${colors.border}`}>
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-md bg-white/80 ${colors.icon}`}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className={`text-sm font-medium ${colors.text} capitalize`}>
              {enhancement.targetMetric} Enhancement
            </p>
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                enhancement.evidenceLevel === "strong"
                  ? "bg-green-100 text-green-700"
                  : enhancement.evidenceLevel === "moderate"
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-gray-100 text-gray-700"
              }`}
            >
              {enhancement.evidenceLevel} evidence
            </span>
          </div>
          <p className={`text-sm font-semibold ${colors.text} mb-1`}>
            {enhancement.ingredient}
          </p>
          <p className="text-xs text-[#666] mb-2">{enhancement.mechanism}</p>
          <p className="text-xs text-[#999] italic">
            {enhancement.expectedImprovement}
          </p>
        </div>
      </div>
    </div>
  );
}

function ProductCard({
  product,
}: {
  product: ProductRecommendationWithEvidence;
}) {
  const isClinical = product.evidenceTier === "clinically_tested";

  return (
    <div className="p-4 rounded-lg border border-[#eaeaea] bg-white">
      {/* Evidence Badge */}
      <div className="flex items-center gap-2 mb-3">
        <div
          className={`flex items-center gap-1.5 px-2 py-1 rounded-full ${
            isClinical
              ? "bg-amber-50 text-amber-700 border border-amber-200"
              : "bg-slate-50 text-slate-700 border border-slate-200"
          }`}
        >
          {isClinical ? (
            <Award className="h-3 w-3" />
          ) : (
            <Beaker className="h-3 w-3" />
          )}
          <span className="text-xs font-medium">
            {isClinical ? "Clinically Tested" : "Evidence-Based"}
          </span>
        </div>
        {product.priorityRank && (
          <span className="text-xs text-[#999]">#{product.priorityRank}</span>
        )}
      </div>

      {/* Prescription Badge */}
      {product.availability === "prescription" && (
        <div className="mb-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-purple-600 text-white">
              <Pill className="h-3 w-3" />
              PRESCRIPTION
            </span>
            {product.prescriptionName && (
              <span className="text-xs text-purple-700 font-medium">
                {product.prescriptionName}
              </span>
            )}
          </div>
          {product.howToObtain && (
            <div className="text-xs text-purple-700 mb-2">
              <span className="font-medium">How to get: </span>
              {product.howToObtain}
            </div>
          )}
          {product.otcAlternative && (
            <div className="text-xs text-purple-600 border-t border-purple-200 pt-2 mt-2">
              <span className="font-medium">OTC Alternative: </span>
              {product.otcAlternative}
            </div>
          )}
        </div>
      )}

      {/* Product Info */}
      <div className="mb-3">
        <p className="text-sm font-semibold text-black">{product.name}</p>
        <p className="text-xs text-[#666]">{product.brand}</p>
      </div>

      {/* Evidence Description */}
      <p className="text-xs text-[#666] mb-2">{product.evidenceDescription}</p>
      {product.studyReference && (
        <p className="text-xs text-purple-600 italic mb-2">
          {product.studyReference}
        </p>
      )}
      {product.activeConcentration && (
        <p className="text-xs text-emerald-600 font-medium mb-2">
          {product.activeConcentration}
        </p>
      )}

      {/* Key Ingredients */}
      {product.keyIngredients && product.keyIngredients.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {product.keyIngredients.slice(0, 3).map((ing, i) => (
            <span
              key={i}
              className="text-xs px-2 py-0.5 bg-[#f5f5f5] text-[#666] rounded-full"
            >
              {ing}
            </span>
          ))}
        </div>
      )}

      {/* Price & Links */}
      <div className="flex items-center justify-between pt-2 border-t border-[#f0f0f0]">
        <div>
          <p className="text-sm font-semibold text-black">{product.price}</p>
          <p className="text-xs text-[#999]">{product.retailer}</p>
        </div>
        {product.link && (
          <a
            href={product.link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-purple-600 hover:text-purple-700 transition-colors"
          >
            View <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </div>
  );
}

function RoutineDisplay({
  title,
  icon: Icon,
  routine,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  routine: RoutineStep[];
}) {
  const [expanded, setExpanded] = React.useState(true);

  if (!routine || routine.length === 0) return null;

  return (
    <div className="border border-[#eaeaea] rounded-lg overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 bg-[#fafafa] hover:bg-[#f5f5f5] transition-colors"
      >
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-purple-500" />
          <span className="text-sm font-medium text-black">{title}</span>
          <span className="text-xs text-[#999]">
            ({routine.length} step{routine.length !== 1 ? "s" : ""})
          </span>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-[#999]" />
        ) : (
          <ChevronDown className="h-4 w-4 text-[#999]" />
        )}
      </button>
      {expanded && (
        <div className="p-4 space-y-3">
          {routine.map((step, index) => (
            <div key={index} className="flex gap-3">
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs font-medium">
                {step.step || index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-black">{step.action}</p>
                {step.product && (
                  <p className="text-xs text-purple-600">{step.product}</p>
                )}
                {step.duration && (
                  <p className="text-xs text-[#999]">{step.duration}</p>
                )}
                {step.tip && (
                  <p className="text-xs text-[#666] mt-1 italic">{step.tip}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function GlassSkinEnhancementSection({
  phase3,
}: GlassSkinEnhancementSectionProps) {
  return (
    <Card className="border-2 border-purple-100 bg-gradient-to-br from-purple-50/30 to-pink-50/30">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-gradient-to-br from-purple-100 to-pink-100">
            <Sparkles className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#999] uppercase tracking-wider">
              Phase 3
            </p>
            <h3 className="text-lg font-semibold text-black">
              Glass Skin Enhancement Plan
            </h3>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Summary */}
        {phase3.glassSummary && (
          <div className="p-4 rounded-lg bg-white border border-purple-100">
            <p className="text-sm text-[#666] leading-relaxed">
              {phase3.glassSummary}
            </p>
          </div>
        )}

        {/* Enhancements */}
        {phase3.glassSkinEnhancements &&
          phase3.glassSkinEnhancements.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <FlaskConical className="h-4 w-4 text-purple-500" />
                <h4 className="text-sm font-medium text-black">
                  Key Enhancements
                </h4>
              </div>
              <div className="space-y-3">
                {phase3.glassSkinEnhancements.map((enhancement, index) => (
                  <EnhancementCard key={index} enhancement={enhancement} />
                ))}
              </div>
            </div>
          )}

        {/* Products */}
        {phase3.glassProducts && phase3.glassProducts.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <ShoppingBag className="h-4 w-4 text-purple-500" />
              <h4 className="text-sm font-medium text-black">
                Glass Skin Products
              </h4>
              <span className="text-xs text-[#999]">
                Evidence-backed recommendations
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {phase3.glassProducts.map((product, index) => (
                <ProductCard key={index} product={product} />
              ))}
            </div>
          </div>
        )}

        {/* K-Beauty Routines */}
        {((phase3.glassMorningRoutine &&
          phase3.glassMorningRoutine.length > 0) ||
          (phase3.glassEveningRoutine &&
            phase3.glassEveningRoutine.length > 0)) && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-4 w-4 text-purple-500" />
              <h4 className="text-sm font-medium text-black">
                K-Beauty Glass Skin Routine
              </h4>
            </div>
            <div className="space-y-4">
              <RoutineDisplay
                title="Morning Routine"
                icon={Sun}
                routine={phase3.glassMorningRoutine}
              />
              <RoutineDisplay
                title="Evening Routine"
                icon={Moon}
                routine={phase3.glassEveningRoutine}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
