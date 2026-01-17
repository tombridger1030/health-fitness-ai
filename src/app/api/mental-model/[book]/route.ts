import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import type { MentalModelPassage } from "@/lib/types/digest";

const BOOKS_INDEX = path.join(process.cwd(), "data", "books", "index.json");

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ book: string }> },
) {
  try {
    const { book } = await params;
    const bookName = decodeURIComponent(book).toLowerCase();

    try {
      const content = await fs.readFile(BOOKS_INDEX, "utf-8");
      const data = JSON.parse(content);

      const passages: MentalModelPassage[] = data.passages || [];

      // Filter by book name (case-insensitive partial match)
      const bookPassages = passages.filter(
        (p) =>
          p.book.toLowerCase().includes(bookName) ||
          p.subject.toLowerCase().includes(bookName),
      );

      if (bookPassages.length === 0) {
        return NextResponse.json(
          {
            error: "No passages found for this book",
            book: bookName,
            available_books: [...new Set(passages.map((p) => p.book))],
          },
          { status: 404 },
        );
      }

      // Select random passage from this book
      const randomIndex = Math.floor(Math.random() * bookPassages.length);
      const passage = bookPassages[randomIndex];

      return NextResponse.json({
        passage,
        total_passages_in_book: bookPassages.length,
      });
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
