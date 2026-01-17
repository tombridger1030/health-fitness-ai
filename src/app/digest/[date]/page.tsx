import { notFound } from "next/navigation";
import type { DailyDigest, DigestListResponse } from "@/lib/types/digest";
import { DigestHeader } from "@/components/digest/digest-header";
import { MentalModelCard } from "@/components/digest/mental-model-card";
import { LayerSections } from "@/components/digest/layer-section";
import { DigestStats } from "@/components/digest/digest-stats";
import { EmptyState } from "@/components/digest/empty-state";
// Legacy imports for backwards compatibility
import { PaperCard } from "@/components/digest/paper-card";
import { PaperList } from "@/components/digest/paper-list";
import { Zap } from "lucide-react";

interface PageProps {
  params: Promise<{ date: string }>;
}

async function getDigest(date: string): Promise<DailyDigest | null> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/digest/${date}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function getAvailableDates(): Promise<string[]> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/digests`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data: DigestListResponse = await res.json();
    return data.digests.map((d) => d.date);
  } catch {
    return [];
  }
}

// Validate date format
function isValidDate(dateStr: string): boolean {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateStr)) return false;
  const date = new Date(dateStr);
  return !isNaN(date.getTime());
}

export default async function DigestDatePage({ params }: PageProps) {
  const { date } = await params;

  if (!isValidDate(date)) {
    notFound();
  }

  const [digest, availableDates] = await Promise.all([
    getDigest(date),
    getAvailableDates(),
  ]);

  if (!digest) {
    return (
      <div className="min-h-screen bg-[#fafafa]">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <DigestHeader date={date} availableDates={availableDates} />
          <EmptyState
            title="Digest Not Found"
            message={`No digest available for ${date}. It may not have been generated yet.`}
          />
        </div>
      </div>
    );
  }

  // Check if this is the new multi-source format
  const isNewFormat = !!digest.items_by_layer;

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {/* Header */}
        <DigestHeader date={digest.date} availableDates={availableDates} />

        {/* Mental Model */}
        {digest.mental_model && (
          <MentalModelCard passage={digest.mental_model} />
        )}

        {/* New multi-source format: items grouped by layer */}
        {isNewFormat && digest.items_by_layer && (
          <LayerSections itemsByLayer={digest.items_by_layer} />
        )}

        {/* Legacy format: critical/notable/raw_feed */}
        {!isNewFormat && (
          <>
            {/* Critical Papers */}
            {digest.critical && digest.critical.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Zap className="w-5 h-5 text-[#0ea371]" />
                  <h2 className="text-lg font-semibold text-black">
                    Critical Papers
                  </h2>
                  <span className="text-sm text-[#999]">Score &ge; 12</span>
                </div>
                <div className="space-y-4">
                  {digest.critical.map((paper) => (
                    <PaperCard
                      key={paper.url}
                      paper={paper}
                      variant="critical"
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Notable Papers */}
            {digest.notable && digest.notable.length > 0 && (
              <PaperList
                papers={digest.notable}
                title="Notable Papers"
                description="Score 6-11"
                variant="notable"
              />
            )}

            {/* Raw Feed */}
            {digest.raw_feed && digest.raw_feed.length > 0 && (
              <PaperList
                papers={digest.raw_feed}
                title="Raw Feed"
                description="Additional papers of interest"
                variant="raw"
              />
            )}
          </>
        )}

        {/* Stats */}
        {digest.stats && (
          <DigestStats stats={digest.stats} generatedAt={digest.generated_at} />
        )}
      </div>
    </div>
  );
}
