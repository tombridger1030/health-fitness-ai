/**
 * Pending Papers API - List and manage pending papers
 *
 * GET /api/admin/pending-papers - List all pending papers
 * POST /api/admin/pending-papers - Approve or reject a paper
 *   Body: { pmid: string, action: "approve" | "reject", ingredientId?: string }
 */

import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import type { PendingPaper } from "@/lib/skin/pubmed-search";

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

/**
 * GET - List all pending papers
 */
export async function GET() {
  try {
    const papers = await loadPendingPapers();

    // Sort by relevance score (highest first)
    papers.sort((a, b) => b.relevanceScore - a.relevanceScore);

    return NextResponse.json({
      success: true,
      count: papers.length,
      papers,
    });
  } catch (error) {
    console.error("Error loading pending papers:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load pending papers" },
      { status: 500 },
    );
  }
}

/**
 * POST - Approve or reject a paper
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { pmid, action, ingredientId } = body;

    if (!pmid || !action) {
      return NextResponse.json(
        { success: false, error: "Missing pmid or action" },
        { status: 400 },
      );
    }

    if (action !== "approve" && action !== "reject") {
      return NextResponse.json(
        { success: false, error: "Action must be 'approve' or 'reject'" },
        { status: 400 },
      );
    }

    const papers = await loadPendingPapers();
    const paperIndex = papers.findIndex((p) => p.pmid === pmid);

    if (paperIndex === -1) {
      return NextResponse.json(
        { success: false, error: "Paper not found in pending queue" },
        { status: 404 },
      );
    }

    const paper = papers[paperIndex];

    if (action === "approve") {
      if (!ingredientId) {
        return NextResponse.json(
          { success: false, error: "ingredientId required for approval" },
          { status: 400 },
        );
      }

      // Note: The actual addition to evidence-database.ts would require
      // code generation or a separate admin tool. For now, we just log
      // the citation details that should be added.
      console.log("=== PAPER APPROVED ===");
      console.log(`PMID: ${paper.pmid}`);
      console.log(`Title: ${paper.title}`);
      console.log(`Journal: ${paper.journal}`);
      console.log(`Year: ${paper.year}`);
      console.log(`Ingredient: ${ingredientId}`);
      console.log(`URL: https://pubmed.ncbi.nlm.nih.gov/${paper.pmid}/`);
      console.log("");
      console.log("Add to evidence-database.ts:");
      console.log(`{
  pmid: "${paper.pmid}",
  title: "${paper.title.replace(/"/g, '\\"')}",
  year: ${paper.year},
  url: "https://pubmed.ncbi.nlm.nih.gov/${paper.pmid}/",
  journal: "${paper.journal.replace(/"/g, '\\"')}",
}`);

      // Remove from pending
      papers.splice(paperIndex, 1);
      await savePendingPapers(papers);

      return NextResponse.json({
        success: true,
        action: "approved",
        pmid: paper.pmid,
        ingredientId,
        citation: {
          pmid: paper.pmid,
          title: paper.title,
          year: paper.year,
          url: `https://pubmed.ncbi.nlm.nih.gov/${paper.pmid}/`,
          journal: paper.journal,
        },
        message: `Paper approved for ${ingredientId}. See console for citation to add.`,
      });
    } else {
      // Reject - just remove from pending
      papers.splice(paperIndex, 1);
      await savePendingPapers(papers);

      return NextResponse.json({
        success: true,
        action: "rejected",
        pmid: paper.pmid,
        message: "Paper removed from pending queue",
      });
    }
  } catch (error) {
    console.error("Error processing paper:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process paper" },
      { status: 500 },
    );
  }
}
