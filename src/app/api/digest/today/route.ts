import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import type { DailyDigest } from "@/lib/types/digest";

const DIGESTS_DIR = path.join(process.cwd(), "data", "digests");

export async function GET() {
  try {
    const today = new Date().toISOString().split("T")[0];
    const digestPath = path.join(DIGESTS_DIR, `${today}.json`);

    try {
      const content = await fs.readFile(digestPath, "utf-8");
      const digest: DailyDigest = JSON.parse(content);
      return NextResponse.json(digest);
    } catch {
      // If today's digest doesn't exist, try yesterday
      const yesterday = new Date(Date.now() - 86400000)
        .toISOString()
        .split("T")[0];
      const yesterdayPath = path.join(DIGESTS_DIR, `${yesterday}.json`);

      try {
        const content = await fs.readFile(yesterdayPath, "utf-8");
        const digest: DailyDigest = JSON.parse(content);
        return NextResponse.json({
          ...digest,
          _note: "Using yesterday's digest, today's not yet generated",
        });
      } catch {
        return NextResponse.json(
          {
            error: "No digest available",
            message: "No digest found for today or yesterday",
          },
          { status: 404 },
        );
      }
    }
  } catch (error) {
    console.error("Error fetching today's digest:", error);
    return NextResponse.json(
      { error: "Failed to fetch digest" },
      { status: 500 },
    );
  }
}
