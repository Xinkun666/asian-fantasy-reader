"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import type { Book } from "@/lib/books/types";
import { formatWordCount } from "@/lib/books/format";

interface AdminBookTableProps {
  books: Book[];
}

export function AdminBookTable({ books }: AdminBookTableProps) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const deleteBook = async (book: Book) => {
    if (!window.confirm(`Delete ${book.title_en}? This cannot be undone.`))
      return;

    setDeletingId(book.id);
    setError(null);

    const response = await fetch(`/api/admin/books/${book.id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      setError(payload.error ?? "Unable to delete book.");
      setDeletingId(null);
      return;
    }

    router.refresh();
    setDeletingId(null);
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      {error && (
        <div className="border-b border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-neutral-200 text-sm dark:divide-neutral-800">
          <thead className="bg-neutral-50 text-left text-xs uppercase tracking-[0.18em] text-neutral-500 dark:bg-neutral-900 dark:text-neutral-400">
            <tr>
              <th className="px-5 py-4">Title</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Scale</th>
              <th className="px-5 py-4">Views</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-900">
            {books.map((book) => (
              <tr key={book.id}>
                <td className="px-5 py-4">
                  <div className="font-semibold text-neutral-950 dark:text-white">
                    {book.title_en}
                  </div>
                  <div className="text-xs text-neutral-500">
                    {book.title_zh} · {book.author_name}
                  </div>
                </td>
                <td className="px-5 py-4 capitalize text-neutral-700 dark:text-neutral-300">
                  {book.status}
                </td>
                <td className="px-5 py-4 text-neutral-600 dark:text-neutral-400">
                  {formatWordCount(book.word_count)} / {book.chapter_count} ch.
                </td>
                <td className="px-5 py-4 text-neutral-600 dark:text-neutral-400">
                  {book.view_count.toLocaleString()}
                </td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <Link
                      href={`/admin/books/${book.id}/edit`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition hover:border-neutral-900 hover:text-neutral-950 dark:border-neutral-800 dark:text-neutral-400 dark:hover:border-white dark:hover:text-white"
                      aria-label={`Edit ${book.title_en}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => deleteBook(book)}
                      disabled={deletingId === book.id}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-red-200 text-red-600 transition hover:border-red-700 hover:text-red-700 disabled:opacity-50 dark:border-red-900 dark:text-red-300"
                      aria-label={`Delete ${book.title_en}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
