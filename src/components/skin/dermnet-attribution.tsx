import { ExternalLink } from "lucide-react";

interface DermNetAttributionProps {
  /** Optional additional class names */
  className?: string;
  /** Whether to show the compact version */
  compact?: boolean;
}

/**
 * Attribution component for DermNet NZ images.
 * Required by CC BY-NC-ND 3.0 NZ license whenever reference photos are displayed.
 *
 * @see https://creativecommons.org/licenses/by-nc-nd/3.0/nz/
 */
export function DermNetAttribution({
  className = "",
  compact = false,
}: DermNetAttributionProps) {
  if (compact) {
    return (
      <p className={`text-xs text-[#999] ${className}`}>
        Images{" "}
        <a
          href="https://dermnetnz.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-[#666]"
        >
          DermNet NZ
        </a>
      </p>
    );
  }

  return (
    <div
      className={`flex items-center gap-2 text-xs text-[#666] bg-[#fafafa] rounded-md px-3 py-2 border border-[#eaeaea] ${className}`}
    >
      <span>Reference images provided by</span>
      <a
        href="https://dermnetnz.org/"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 font-medium text-black hover:underline"
      >
        DermNet NZ
        <ExternalLink className="h-3 w-3" />
      </a>
      <span className="text-[#999]">
        (
        <a
          href="https://creativecommons.org/licenses/by-nc-nd/3.0/nz/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-[#666]"
        >
          CC BY-NC-ND 3.0 NZ
        </a>
        )
      </span>
    </div>
  );
}
