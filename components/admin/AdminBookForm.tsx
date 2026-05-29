"use client";

import { useMemo, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { Book, BookFormInput, BookStatus } from "@/lib/books/types";

const emptyBook: BookFormInput = {
  slug: "",
  title_zh: "",
  title_en: "",
  author_name: "",
  source_platform: "Qidian",
  source_url: "https://www.qidian.com/",
  cover_url: "",
  status: "ongoing",
  word_count: 0,
  chapter_count: 0,
  language: "zh",
  original_country: "CN",
  synopsis_en: "",
  synopsis_zh: "",
  genres: [],
  tags: [],
  rating_avg: 0,
  rating_count: 0,
  view_count: 0,
};

interface AdminBookFormProps {
  book?: Book | null;
}

function toFormInput(book?: Book | null): BookFormInput {
  if (!book) return emptyBook;

  return {
    slug: book.slug,
    title_zh: book.title_zh,
    title_en: book.title_en,
    author_name: book.author_name,
    source_platform: book.source_platform,
    source_url: book.source_url,
    cover_url: book.cover_url,
    status: book.status,
    word_count: book.word_count,
    chapter_count: book.chapter_count,
    language: book.language,
    original_country: book.original_country,
    synopsis_en: book.synopsis_en,
    synopsis_zh: book.synopsis_zh,
    genres: book.genres,
    tags: book.tags,
    rating_avg: book.rating_avg,
    rating_count: book.rating_count,
    view_count: book.view_count,
  };
}

export function AdminBookForm({ book }: AdminBookFormProps) {
  const router = useRouter();
  const initial = useMemo(() => toFormInput(book), [book]);
  const [form, setForm] = useState(initial);
  const [genresText, setGenresText] = useState(initial.genres.join(", "));
  const [tagsText, setTagsText] = useState(initial.tags.join(", "));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = <K extends keyof BookFormInput>(
    key: K,
    value: BookFormInput[K]
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload = {
      ...form,
      genres: genresText
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      tags: tagsText
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    const response = await fetch(
      book ? `/api/admin/books/${book.id}` : "/api/admin/books",
      {
        method: book ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      setError(body.error ?? body.errors?.join(" ") ?? "Unable to save book.");
      setSubmitting(false);
      return;
    }

    router.push("/admin/books");
    router.refresh();
  };

  return (
    <form
      onSubmit={submit}
      className="space-y-6 rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950"
    >
      {error && (
        <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Input
          label="Slug"
          value={form.slug}
          onChange={(event) => update("slug", event.target.value)}
          required
        />
        <Input
          label="Author"
          value={form.author_name}
          onChange={(event) => update("author_name", event.target.value)}
          required
        />
        <Input
          label="English title"
          value={form.title_en}
          onChange={(event) => update("title_en", event.target.value)}
          required
        />
        <Input
          label="Chinese title"
          value={form.title_zh}
          onChange={(event) => update("title_zh", event.target.value)}
          required
        />
        <Input
          label="Source platform"
          value={form.source_platform ?? ""}
          onChange={(event) => update("source_platform", event.target.value)}
        />
        <Input
          label="Source URL"
          type="url"
          value={form.source_url ?? ""}
          onChange={(event) => update("source_url", event.target.value)}
        />
        <Input
          label="Cover URL"
          type="url"
          value={form.cover_url ?? ""}
          onChange={(event) => update("cover_url", event.target.value)}
        />
        <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
          Status
          <select
            value={form.status}
            onChange={(event) =>
              update("status", event.target.value as BookStatus)
            }
            className="mt-1 flex h-9 w-full rounded-md border border-neutral-200 bg-white px-3 py-1 text-sm shadow-sm dark:border-neutral-800 dark:bg-neutral-950"
          >
            <option value="ongoing">ongoing</option>
            <option value="completed">completed</option>
            <option value="hiatus">hiatus</option>
          </select>
        </label>
        <Input
          label="Word count"
          type="number"
          value={form.word_count}
          onChange={(event) => update("word_count", Number(event.target.value))}
        />
        <Input
          label="Chapter count"
          type="number"
          value={form.chapter_count}
          onChange={(event) =>
            update("chapter_count", Number(event.target.value))
          }
        />
        <Input
          label="Language"
          value={form.language}
          onChange={(event) => update("language", event.target.value)}
        />
        <Input
          label="Original country"
          value={form.original_country}
          onChange={(event) => update("original_country", event.target.value)}
        />
        <Input
          label="Rating average"
          type="number"
          step="0.1"
          value={form.rating_avg}
          onChange={(event) => update("rating_avg", Number(event.target.value))}
        />
        <Input
          label="Rating count"
          type="number"
          value={form.rating_count}
          onChange={(event) =>
            update("rating_count", Number(event.target.value))
          }
        />
        <Input
          label="View count"
          type="number"
          value={form.view_count}
          onChange={(event) => update("view_count", Number(event.target.value))}
        />
        <Input
          label="Genres"
          value={genresText}
          onChange={(event) => setGenresText(event.target.value)}
          placeholder="Xuanhuan, Cultivation"
        />
        <Input
          label="Tags"
          value={tagsText}
          onChange={(event) => setTagsText(event.target.value)}
          placeholder="Alchemy, Sect, Adventure"
        />
      </div>

      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
        English synopsis
        <textarea
          value={form.synopsis_en}
          onChange={(event) => update("synopsis_en", event.target.value)}
          rows={5}
          required
          className="mt-1 w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm shadow-sm dark:border-neutral-800 dark:bg-neutral-950"
        />
      </label>

      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
        Chinese synopsis
        <textarea
          value={form.synopsis_zh}
          onChange={(event) => update("synopsis_zh", event.target.value)}
          rows={5}
          required
          className="mt-1 w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm shadow-sm dark:border-neutral-800 dark:bg-neutral-950"
        />
      </label>

      <div className="flex justify-end">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : book ? "Save changes" : "Create book"}
        </Button>
      </div>
    </form>
  );
}
