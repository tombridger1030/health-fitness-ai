import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import type { MentalModelPassage } from "@/lib/types/digest";

const BOOKS_INDEX = path.join(process.cwd(), "data", "books", "index.json");

export async function GET() {
  try {
    try {
      const content = await fs.readFile(BOOKS_INDEX, "utf-8");
      const data = JSON.parse(content);

      const passages: MentalModelPassage[] = data.passages || [];

      if (passages.length === 0) {
        return NextResponse.json(
          { error: "No mental model passages indexed" },
          { status: 404 },
        );
      }

      // Select random passage
      const randomIndex = Math.floor(Math.random() * passages.length);
      const passage = passages[randomIndex];

      return NextResponse.json(passage);
    } catch {
      return NextResponse.json(
        {
          error: "No mental model passages indexed",
          message: "Run index_books.py first",
        },
        { status: 404 },
      );
    }
  } catch (error) {
    console.error("Error fetching mental model:", error);
    return NextResponse.json(
      { error: "Failed to fetch mental model" },
      { status: 500 },
    );
  }
}
