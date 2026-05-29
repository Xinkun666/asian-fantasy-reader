"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import { MAX_TRANSLATION_CHAPTERS } from "@/lib/reader/constants";
import type { ReaderChapter } from "@/lib/reader/types";
import { TranslationStatusBadge } from "./TranslationStatusBadge";

interface ChapterSelectorProps {
  projectId: string;
  chapters: ReaderChapter[];
  labels: {
    title: string;
    description: string;
    translate: string;
    translating: string;
    extractGlossary: string;
    extracting: string;
    limit: string;
  };
}

export function ChapterSelector({
  projectId,
  chapters,
  labels,
}: ChapterSelectorProps) {
  const t = useTranslations("reader");
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState<"translate" | "glossary" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const toggle = (chapterId: string) => {
    setError(null);
    setSelected((current) => {
      if (current.includes(chapterId)) {
        return current.filter((id) => id !== chapterId);
      }

      if (current.length >= MAX_TRANSLATION_CHAPTERS) {
        setError(labels.limit);
        return current;
      }

      return [...current, chapterId];
    });
  };

  const translate = async () => {
    if (selected.length === 0) {
      setError(t("selectAtLeastOne"));
      return;
    }

    setBusy("translate");
    setError(null);
    setMessage(null);

    try {
      const response = await fetch("/api/ai/translate-chapter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapterIds: selected }),
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok) throw new Error(body.error ?? "Translation failed.");

      setMessage(t("translationCompleted"));
      setSelected([]);
      router.refresh();
    } catch (translateError) {
      setError(
        translateError instanceof Error
          ? translateError.message
          : t("translationFailed")
      );
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  const extractGlossary = async () => {
    setBusy("glossary");
    setError(null);
    setMessage(null);

    try {
      const response = await fetch("/api/ai/extract-glossary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId }),
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok) throw new Error(body.error ?? t("glossaryFailed"));

      setMessage(t("glossaryExtracted", { count: body.terms?.length ?? 0 }));
      router.refresh();
    } catch (glossaryError) {
      setError(
        glossaryError instanceof Error
          ? glossaryError.message
          : t("glossaryFailed")
      );
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <h2 className="text-2xl font-bold text-neutral-950 dark:text-white">
            {labels.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-600 dark:text-neutral-400">
            {labels.description}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={extractGlossary}
            disabled={busy !== null || chapters.length === 0}
            className="rounded-2xl"
          >
            {busy === "glossary" ? labels.extracting : labels.extractGlossary}
          </Button>
          <Button
            type="button"
            onClick={translate}
            disabled={busy !== null || selected.length === 0}
            className="rounded-2xl"
          >
            {busy === "translate" ? labels.translating : labels.translate}
          </Button>
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-2xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}
      {message && (
        <div className="mt-4 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          {message}
        </div>
      )}

      <div className="mt-6 divide-y divide-neutral-100 overflow-hidden rounded-2xl border border-neutral-200 dark:divide-neutral-900 dark:border-neutral-800">
        {chapters.map((chapter) => (
          <label
            key={chapter.id}
            className="flex cursor-pointer items-center gap-4 bg-white p-4 transition hover:bg-neutral-50 dark:bg-neutral-950 dark:hover:bg-neutral-900"
          >
            <input
              type="checkbox"
              checked={selected.includes(chapter.id)}
              disabled={busy !== null}
              onChange={() => toggle(chapter.id)}
              className="h-4 w-4 rounded border-neutral-300 text-neutral-950 focus:ring-neutral-950"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-neutral-950 dark:text-white">
                {chapter.chapter_number}. {chapter.title}
              </p>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                {chapter.original_char_count.toLocaleString()} characters · ~
                {chapter.estimated_tokens.toLocaleString()} tokens
              </p>
            </div>
            <TranslationStatusBadge status={chapter.translation_status} />
          </label>
        ))}
      </div>
    </section>
  );
}
