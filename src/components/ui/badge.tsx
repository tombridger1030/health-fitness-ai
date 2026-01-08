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
            "bg-[#fafafa] text-[#666] border border-[#eaeaea]",
          variant === "success" && "bg-[#e6f4ed] text-[#0ea371]",
          variant === "warning" && "bg-[#fef3cd] text-[#946800]",
          variant === "error" && "bg-[#fee] text-[#ee0000]",
          className,
        )}
        {...props}
      />
    );
  },
);
Badge.displayName = "Badge";

export { Badge };
