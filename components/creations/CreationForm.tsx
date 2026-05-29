"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { Book } from "@/lib/books/types";

export function CreationForm({
  books,
}: {
  books: Pick<Book, "id" | "title_en" | "title_zh">[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);

    const formData = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/creations", {
        method: "POST",
        body: formData,
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok) throw new Error(body.error ?? "Upload failed.");
      setMessage(
        "Submitted for review. It will appear publicly after approval."
      );
      event.currentTarget.reset();
      router.refresh();
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : "Upload failed."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="space-y-5 rounded-[2rem] border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950"
    >
      <Input name="title" label="Title" maxLength={120} required />
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
          Related book
        </label>
        <select
          name="bookId"
          className="h-10 w-full rounded-md border border-neutral-200 bg-white px-3 text-sm dark:border-neutral-800 dark:bg-neutral-950"
        >
          <option value="">No specific book</option>
          {books.map((book) => (
            <option key={book.id} value={book.id}>
              {book.title_en} / {book.title_zh}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
          Description
        </label>
        <textarea
          name="description"
          rows={5}
          className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm shadow-sm outline-none dark:border-neutral-800 dark:bg-neutral-950"
        />
      </div>
      <Input
        name="tags"
        label="Tags, comma separated"
        placeholder="fan art, trailer, soundtrack"
      />
      <Input
        name="file"
        label="Media file"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,audio/mpeg,audio/wav,audio/mp4,video/mp4,video/webm,video/quicktime"
        required
      />
      <p className="text-xs leading-5 text-neutral-500">
        Limits: images 10MB, audio 30MB, video 100MB. New submissions stay
        pending until an admin approves them.
      </p>
      <Button type="submit" disabled={busy} className="rounded-2xl">
        {busy ? "Submitting..." : "Submit for review"}
      </Button>
      {message && <p className="text-sm text-emerald-700">{message}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
