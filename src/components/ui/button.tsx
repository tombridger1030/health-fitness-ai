"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  size?: "default" | "sm" | "lg";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "default", ...props }, ref) => {
    return (
      <button
        className={cn(
          // Base styles
          "inline-flex items-center justify-center font-medium transition-shadow rounded-md",
          // Disabled state
          "disabled:opacity-50 disabled:cursor-not-allowed",
          // Size variants
          size === "default" && "h-10 px-4 text-sm",
          size === "sm" && "h-8 px-3 text-xs",
          size === "lg" && "h-12 px-6 text-base",
          // Variant styles - Vercel aesthetic
          variant === "primary" && [
            "bg-black text-white",
            "hover:shadow-md",
            "active:scale-[0.98]",
          ],
          variant === "secondary" && [
            "bg-white text-black border border-[var(--border)]",
            "hover:border-[var(--border-hover)] hover:shadow-sm",
            "active:scale-[0.98]",
          ],
          variant === "ghost" && [
            "bg-transparent text-[var(--text-secondary)]",
            "hover:bg-[var(--surface)] hover:text-black",
          ],
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button };
