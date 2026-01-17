import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import type { BooksResponse } from "@/lib/types/digest";

const METADATA_FILE = path.join(
  process.cwd(),
  "data",
  "books",
  "metadata.json",
);

export async function GET() {
  try {
    try {
      const content = await fs.readFile(METADATA_FILE, "utf-8");
      const data = JSON.parse(content);

      return NextResponse.json<BooksResponse>({
        books: data.books || [],
        total_passages: data.total_passages || 0,
      });
    } catch {
      return NextResponse.json<BooksResponse>({
        books: [],
        total_passages: 0,
      });
    }
  } catch (error) {
    console.error("Error fetching books:", error);
    return NextResponse.json(
      { error: "Failed to fetch books" },
      { status: 500 },
    );
  }
}
