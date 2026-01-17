import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import type {
  PapersResponse,
  ScoredPaper,
  TechnicalLayer,
} from "@/lib/types/digest";

const FILTERED_FILE = path.join(
  process.cwd(),
  "data",
  "arxiv",
  "filtered.json",
);

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const days = parseInt(searchParams.get("days") || "7", 10);
    const layer = searchParams.get("layer") as TechnicalLayer | null;
    const minScore = parseInt(searchParams.get("min_score") || "0", 10);

    try {
      const content = await fs.readFile(FILTERED_FILE, "utf-8");
      const data = JSON.parse(content);

      let papers: ScoredPaper[] = data.all_scored || [];

      // Filter by layer if specified
      if (layer) {
        papers = papers.filter((p) => p.layers.includes(layer));
      }

      // Filter by minimum score
      if (minScore > 0) {
        papers = papers.filter((p) => p.score >= minScore);
      }

      // Filter by date range
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);

      papers = papers.filter((p) => {
        try {
          const pubDate = new Date(p.published);
          return pubDate >= cutoff;
        } catch {
          return true; // Include if date parsing fails
        }
      });

      // Sort by score descending
      papers.sort((a, b) => b.score - a.score);

      return NextResponse.json<PapersResponse>({
        papers: papers.slice(0, 100), // Limit to 100
        total: papers.length,
        date_range: {
          from: cutoff.toISOString().split("T")[0],
          to: new Date().toISOString().split("T")[0],
        },
      });
    } catch {
      return NextResponse.json<PapersResponse>({
        papers: [],
        total: 0,
        date_range: {
          from: "",
          to: "",
        },
      });
    }
  } catch (error) {
    console.error("Error fetching papers:", error);
    return NextResponse.json(
      { error: "Failed to fetch papers" },
      { status: 500 },
    );
  }
}
