"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { EnhancedSkinAnalysisResult } from "@/lib/types/skin-analysis";
import {
  ExternalLink,
  ShoppingBag,
  Check,
  ArrowUp,
  Plus,
  Pill,
} from "lucide-react";
import { cn } from "@/lib/utils";

type EnhancedProduct = EnhancedSkinAnalysisResult["products"][number];

// Product status badge configuration
type ProductStatus = "keep" | "upgrade" | "new";

function getProductStatus(product: EnhancedProduct): ProductStatus {
  if (product.isExisting) return "keep";
  if (product.replacesProduct) return "upgrade";
  return "new";
}

const STATUS_CONFIG: Record<
  ProductStatus,
  { label: string; icon: React.ElementType; bg: string; text: string }
> = {
  keep: {
    label: "KEEP",
    icon: Check,
    bg: "bg-emerald-500",
    text: "text-white",
  },
  upgrade: {
    label: "UPGRADE",
    icon: ArrowUp,
    bg: "bg-amber-500",
    text: "text-white",
  },
  new: {
    label: "NEW",
    icon: Plus,
    bg: "bg-blue-500",
    text: "text-white",
  },
};

interface ProductSectionProps {
  products: EnhancedProduct[];
}

interface SingleProductProps {
  product: EnhancedProduct;
}

// Retailer styling configuration
const RETAILER_STYLES: Record<string, { bg: string; text: string }> = {
  "Shoppers Drug Mart": { bg: "bg-red-600", text: "text-white" },
  "Sephora Canada": { bg: "bg-black", text: "text-white" },
  Sephora: { bg: "bg-black", text: "text-white" },
  "Well.ca": { bg: "bg-green-600", text: "text-white" },
  "Amazon Canada": { bg: "bg-orange-500", text: "text-white" },
  Amazon: { bg: "bg-orange-500", text: "text-white" },
  "The Ordinary": { bg: "bg-neutral-800", text: "text-white" },
  CeraVe: { bg: "bg-blue-600", text: "text-white" },
  "La Roche-Posay": { bg: "bg-sky-600", text: "text-white" },
};

function getRetailerStyle(retailer: string): { bg: string; text: string } {
  // Try exact match first
  if (RETAILER_STYLES[retailer]) {
    return RETAILER_STYLES[retailer];
  }
  // Try partial match
  for (const [key, value] of Object.entries(RETAILER_STYLES)) {
    if (retailer.toLowerCase().includes(key.toLowerCase())) {
      return value;
    }
  }
  // Default style
  return { bg: "bg-black", text: "text-white" };
}

function SingleProduct({ product }: SingleProductProps) {
  const hasLinks = product.purchaseLinks && product.purchaseLinks.length > 0;
  const hasConditionTargeting =
    product.addressesConditions && product.addressesConditions.length > 0;

  const status = getProductStatus(product);
  const statusConfig = STATUS_CONFIG[status];
  const StatusIcon = statusConfig.icon;

  return (
    <div className="p-4 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
      {/* Status Badge */}
      <div className="flex items-center gap-2 mb-2">
        <span
          className={cn(
            "inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded",
            statusConfig.bg,
            statusConfig.text,
          )}
        >
          <StatusIcon className="h-3 w-3" />
          {statusConfig.label}
        </span>
        {status === "keep" && (
          <span className="text-[10px] text-[var(--text-secondary)]">
            from your current routine
          </span>
        )}
        {status === "upgrade" && product.replacesProduct && (
          <span className="text-[10px] text-[var(--text-secondary)]">
            replaces: {product.replacesProduct}
          </span>
        )}
        {status === "new" && (
          <span className="text-[10px] text-[var(--text-secondary)]">
            missing from your routine
          </span>
        )}
      </div>

      {/* Replacement Reason for Upgrades */}
      {status === "upgrade" && product.replacementReason && (
        <div className="mb-2 p-2 bg-amber-50 border border-amber-200 rounded text-xs text-amber-800">
          <span className="font-medium">Why upgrade: </span>
          {product.replacementReason}
        </div>
      )}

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

      {/* Header: Name, Brand, Price, Priority Badge */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-medium text-black">{product.name}</h4>
            {product.priorityRank && product.priorityRank <= 3 && (
              <span className="text-[10px] px-1.5 py-0.5 bg-emerald-500 text-white rounded font-medium">
                #{product.priorityRank}
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--text-muted)]">{product.brand}</p>
        </div>
        <span className="text-sm font-semibold text-black whitespace-nowrap">
          {product.price}
        </span>
      </div>

      {/* Condition Tags - Compact */}
      {hasConditionTargeting && (
        <div className="flex flex-wrap gap-1.5 mb-2">
          {product.addressesConditions?.map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 text-xs px-2 py-0.5 bg-emerald-500/10 text-emerald-600 rounded-full capitalize"
            >
              <svg
                className="h-2.5 w-2.5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              {item.condition}
            </span>
          ))}
        </div>
      )}

      {/* Description */}
      <p className="text-sm text-[var(--text-secondary)] mb-3">
        {product.whyRecommended}
      </p>

      {/* Key Ingredients */}
      {product.keyIngredients.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {product.keyIngredients.map((ingredient, idx) => (
            <span
              key={idx}
              className="text-[11px] px-2 py-0.5 bg-white border border-[var(--border)] text-[var(--text-secondary)] rounded-full"
            >
              {ingredient}
            </span>
          ))}
        </div>
      )}

      {/* Purchase Links with retailer colors */}
      {hasLinks && (
        <div className="flex flex-wrap gap-1.5">
          {product.purchaseLinks?.map((link, idx) => {
            const style = getRetailerStyle(link.retailer);
            return (
              <a
                key={idx}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded transition-opacity hover:opacity-80",
                  style.bg,
                  style.text,
                )}
              >
                <ShoppingBag className="h-3 w-3" />
                <span>{link.retailer}</span>
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            );
          })}
        </div>
      )}

      {/* Fallback retailer if no links */}
      {!hasLinks && product.retailer && (
        <p className="text-xs text-[var(--text-muted)]">
          Available at: {product.retailer}
        </p>
      )}
    </div>
  );
}

export function ProductSection({ products }: ProductSectionProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <p className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
          Recommended Products
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2">
          {products.map((product, idx) => (
            <SingleProduct key={idx} product={product} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
