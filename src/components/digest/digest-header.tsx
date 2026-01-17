"use client";

import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import Link from "next/link";

interface DigestHeaderProps {
  date: string;
  availableDates?: string[];
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr + "T12:00:00");
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function getAdjacentDates(
  currentDate: string,
  availableDates: string[],
): { prev: string | null; next: string | null } {
  const sorted = [...availableDates].sort();
  const currentIndex = sorted.indexOf(currentDate);

  return {
    prev: currentIndex > 0 ? sorted[currentIndex - 1] : null,
    next:
      currentIndex < sorted.length - 1 && currentIndex >= 0
        ? sorted[currentIndex + 1]
        : null,
  };
}

function getTodayDate(): string {
  return new Date().toISOString().split("T")[0];
}

export function DigestHeader({ date, availableDates = [] }: DigestHeaderProps) {
  const { prev, next } = getAdjacentDates(date, availableDates);
  const today = getTodayDate();
  const isToday = date === today;

  return (
    <div className="flex items-center justify-between gap-4 py-4">
      {/* Date */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-[#0ea371]/10 rounded-lg">
          <Calendar className="w-5 h-5 text-[#0ea371]" />
        </div>
        <div>
          <p className="text-xs font-medium text-[#999] uppercase tracking-wider">
            Daily Intelligence Digest
          </p>
          <h1 className="text-xl font-bold text-black">{formatDate(date)}</h1>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center gap-2">
        {prev ? (
          <Link
            href={`/digest/${prev}`}
            className="p-2 rounded-lg border border-[#eaeaea] hover:bg-[#fafafa] transition-colors"
            title="Previous digest"
          >
            <ChevronLeft className="w-5 h-5 text-[#666]" />
          </Link>
        ) : (
          <button
            disabled
            className="p-2 rounded-lg border border-[#eaeaea] opacity-50 cursor-not-allowed"
          >
            <ChevronLeft className="w-5 h-5 text-[#999]" />
          </button>
        )}

        {!isToday ? (
          <Link
            href="/digest"
            className="px-4 py-2 rounded-lg border border-[#eaeaea] text-sm font-medium text-[#666] hover:bg-[#fafafa] transition-colors"
          >
            Today
          </Link>
        ) : (
          <span className="px-4 py-2 rounded-lg bg-[#0ea371]/10 text-sm font-medium text-[#0ea371]">
            Today
          </span>
        )}

        {next ? (
          <Link
            href={`/digest/${next}`}
            className="p-2 rounded-lg border border-[#eaeaea] hover:bg-[#fafafa] transition-colors"
            title="Next digest"
          >
            <ChevronRight className="w-5 h-5 text-[#666]" />
          </Link>
        ) : (
          <button
            disabled
            className="p-2 rounded-lg border border-[#eaeaea] opacity-50 cursor-not-allowed"
          >
            <ChevronRight className="w-5 h-5 text-[#999]" />
          </button>
        )}
      </div>
    </div>
  );
}
