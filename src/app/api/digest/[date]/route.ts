import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import type { DailyDigest } from "@/lib/types/digest";

const DIGESTS_DIR = path.join(process.cwd(), "data", "digests");

// Validate date format YYYY-MM-DD
function isValidDate(dateStr: string): boolean {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateStr)) return false;

  const date = new Date(dateStr);
  return !isNaN(date.getTime());
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ date: string }> },
) {
  try {
    const { date } = await params;

    if (!isValidDate(date)) {
      return NextResponse.json(
        { error: "Invalid date format. Use YYYY-MM-DD" },
        { status: 400 },
      );
    }

    const digestPath = path.join(DIGESTS_DIR, `${date}.json`);

    try {
      const content = await fs.readFile(digestPath, "utf-8");
      const digest: DailyDigest = JSON.parse(content);
      return NextResponse.json(digest);
    } catch {
      return NextResponse.json(
        { error: "Digest not found", date },
        { status: 404 },
      );
    }
  } catch (error) {
    console.error("Error fetching digest:", error);
    return NextResponse.json(
      { error: "Failed to fetch digest" },
      { status: 500 },
    );
  }
}
