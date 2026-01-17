"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "error";
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
          variant === "default" &&
            "bg-[var(--surface)] text-[var(--text-secondary)] border border-[var(--border)]",
          variant === "success" && "bg-emerald-50 text-emerald-600",
          variant === "warning" && "bg-amber-50 text-amber-700",
          variant === "error" && "bg-red-50 text-red-600",
          className,
        )}
        {...props}
      />
    );
  },
);
Badge.displayName = "Badge";

export { Badge };
