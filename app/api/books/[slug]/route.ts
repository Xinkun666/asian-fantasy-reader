import { NextResponse } from "next/server";
import { getBookBySlug, getSimilarBooks } from "@/lib/books/data";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const book = await getBookBySlug(slug);

  if (!book) {
    return NextResponse.json({ error: "Book not found" }, { status: 404 });
  }

  const similar = await getSimilarBooks(book, 4);

  return NextResponse.json({ book, similar });
}
