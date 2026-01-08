"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface StreamingTextProps {
  text: string;
  isStreaming?: boolean;
  className?: string;
}

export function StreamingText({
  text,
  isStreaming = false,
  className,
}: StreamingTextProps) {
  return (
    <div
      className={cn(
        "prose prose-sm max-w-none",
        "prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-black",
        "prose-h2:text-lg prose-h2:mt-6 prose-h2:mb-3",
        "prose-h3:text-base prose-h3:mt-4 prose-h3:mb-2",
        "prose-p:text-[#666] prose-p:leading-relaxed",
        "prose-li:text-[#666]",
        "prose-strong:text-black prose-strong:font-semibold",
        "prose-a:text-[#0070f3] prose-a:no-underline hover:prose-a:underline",
        className,
      )}
    >
      <div className="whitespace-pre-wrap font-mono text-sm">
        {text}
        {isStreaming && (
          <span className="inline-block w-2 h-4 bg-black animate-pulse ml-0.5" />
        )}
      </div>
    </div>
  );
}
