import { NextResponse } from "next/server";
import { listBooks } from "@/lib/books/data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const result = await listBooks({
    q: searchParams.get("q") ?? undefined,
    genre: searchParams.get("genre") ?? undefined,
    status: searchParams.get("status") ?? undefined,
    sort: searchParams.get("sort") ?? undefined,
    page: Number(searchParams.get("page") ?? 1),
    pageSize: Number(searchParams.get("pageSize") ?? 12),
  });

  return NextResponse.json(result);
}
