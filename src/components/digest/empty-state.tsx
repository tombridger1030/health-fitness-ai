import { FileX, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface EmptyStateProps {
  title?: string;
  message?: string;
  showHomeLink?: boolean;
}

export function EmptyState({
  title = "No Digest Available",
  message = "No digest has been generated for this date yet.",
  showHomeLink = true,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="p-4 bg-[#fafafa] rounded-full mb-4">
        <FileX className="w-12 h-12 text-[#999]" />
      </div>
      <h2 className="text-xl font-semibold text-black mb-2">{title}</h2>
      <p className="text-[#666] max-w-md mb-6">{message}</p>
      {showHomeLink && (
        <Link
          href="/digest"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-black text-white text-sm font-medium hover:bg-black/90 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Today
        </Link>
      )}
    </div>
  );
}
