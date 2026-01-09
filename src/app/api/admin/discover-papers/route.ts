/**
 * Discovery API - Triggers PubMed paper discovery
 *
 * POST /api/admin/discover-papers
 * Body: { daysBack?: number } // Default 365 for bulk, 30 for ongoing
 *
 * This endpoint:
 * 1. Searches PubMed for papers matching skin condition queries
 * 2. Filters out papers already in evidence database
 * 3. Filters out papers already in pending queue
 * 4. Saves new papers to pending-papers.json
 * 5. Returns count and papers
 */

import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import {
  discoverAllPapers,
  filterExistingPapers,
  sortByRelevance,
  type PendingPaper,
} from "@/lib/skin/pubmed-search";

const PENDING_PAPERS_PATH = path.join(
  process.cwd(),
  "data",
  "pending-papers.json",
);

async function loadPendingPapers(): Promise<PendingPaper[]> {
  try {
    const data = await fs.readFile(PENDING_PAPERS_PATH, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function savePendingPapers(papers: PendingPaper[]): Promise<void> {
  await fs.writeFile(PENDING_PAPERS_PATH, JSON.stringify(papers, null, 2));
}

export async function POST(req: Request) {
  console.log("=== PAPER DISCOVERY API CALLED ===");
  const startTime = performance.now();

  try {
    const body = await req.json().catch(() => ({}));
    const daysBack = body.daysBack || 365; // Default to 1 year for bulk import
    const maxPerQuery = body.maxPerQuery || 10;

    console.log(`Parameters: daysBack=${daysBack}, maxPerQuery=${maxPerQuery}`);

    // Discover new papers from PubMed
    const discoveredPapers = await discoverAllPapers(daysBack, maxPerQuery);

    // Filter out papers already in evidence database
    const newPapers = filterExistingPapers(discoveredPapers);

    // Load existing pending papers
    const existingPending = await loadPendingPapers();
    const existingPmids = new Set(existingPending.map((p) => p.pmid));

    // Filter out papers already in pending queue
    const trulyNewPapers = newPapers.filter((p) => !existingPmids.has(p.pmid));
    console.log(
      `${newPapers.length - trulyNewPapers.length} papers already in pending queue`,
    );

    // Merge and sort by relevance
    const allPending = sortByRelevance([...existingPending, ...trulyNewPapers]);

    // Save updated pending list
    await savePendingPapers(allPending);

    const duration = performance.now() - startTime;
    console.log(`=== DISCOVERY COMPLETE in ${duration.toFixed(0)}ms ===`);
    console.log(`  Discovered: ${discoveredPapers.length}`);
    console.log(`  New (not in DB): ${newPapers.length}`);
    console.log(`  Added to pending: ${trulyNewPapers.length}`);
    console.log(`  Total pending: ${allPending.length}`);

    return NextResponse.json({
      success: true,
      discovered: discoveredPapers.length,
      newPapers: trulyNewPapers.length,
      totalPending: allPending.length,
      durationMs: Math.round(duration),
      papers: trulyNewPapers.slice(0, 20), // Return top 20 new papers
    });
  } catch (error) {
    console.error("Discovery error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Discovery failed",
      },
      { status: 500 },
    );
  }
}
