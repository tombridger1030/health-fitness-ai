import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import type { DigestListResponse, DigestListItem } from "@/lib/types/digest";

const DIGESTS_DIR = path.join(process.cwd(), "data", "digests");

export async function GET() {
  try {
    // Ensure directory exists
    try {
      await fs.access(DIGESTS_DIR);
    } catch {
      return NextResponse.json<DigestListResponse>({
        digests: [],
        total: 0,
      });
    }

    const files = await fs.readdir(DIGESTS_DIR);
    const jsonFiles = files
      .filter((f) => f.endsWith(".json"))
      .sort()
      .reverse(); // Most recent first

    const digests: DigestListItem[] = [];

    for (const file of jsonFiles.slice(0, 30)) {
      // Last 30 days
      try {
        const content = await fs.readFile(
          path.join(DIGESTS_DIR, file),
          "utf-8",
        );
        const data = JSON.parse(content);

        digests.push({
          date: data.date,
          generated_at: data.generated_at,
          paper_count:
            (data.critical?.length || 0) + (data.notable?.length || 0),
          layers_covered: data.stats?.layers_covered || [],
        });
      } catch {
        // Skip invalid files
        continue;
      }
    }

    return NextResponse.json<DigestListResponse>({
      digests,
      total: digests.length,
    });
  } catch (error) {
    console.error("Error listing digests:", error);
    return NextResponse.json(
      { error: "Failed to list digests" },
      { status: 500 },
    );
  }
}
