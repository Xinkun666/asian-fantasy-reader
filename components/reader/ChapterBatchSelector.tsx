"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import { InsufficientCreditsModal } from "@/components/credits/InsufficientCreditsModal";
import { MAX_TRANSLATION_CHAPTERS } from "@/lib/reader/constants";
import type { ReaderChapter } from "@/lib/reader/types";
import { CreditEstimateModal } from "./CreditEstimateModal";
import { TranslationStatusBadge } from "./TranslationStatusBadge";

interface ChapterBatchSelectorProps {
  projectId: string;
  chapters: ReaderChapter[];
  labels: {
    title: string;
    description: string;
    translate: string;
    translating: string;
    extractGlossary: string;
    extracting: string;
    extractCharacters: string;
    extractingCharacters: string;
    selectNext: string;
    clear: string;
    limit: string;
    modalTitle: string;
    modalDescription: string;
    modalConfirm: string;
    modalCancel: string;
    modalChapters: string;
    modalTokens: string;
    modalCredits: string;
    modalBalance: string;
    insufficientTitle: string;
    insufficientDescription: string;
    close: string;
  };
}

export function ChapterBatchSelector({
  projectId,
  chapters,
  labels,
}: ChapterBatchSelectorProps) {
  const t = useTranslations("reader");
  const router = useRouter();
  const defaultSelection = useMemo(
    () =>
      chapters
        .filter((chapter) => chapter.translation_status !== "translated")
        .slice(0, MAX_TRANSLATION_CHAPTERS)
        .map((chapter) => chapter.id),
    [chapters]
  );
  const [selected, setSelected] = useState<string[]>(defaultSelection);
  const [busy, setBusy] = useState<
    "translate" | "glossary" | "characters" | null
  >(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [insufficientOpen, setInsufficientOpen] = useState(false);
  const [estimatedCredits, setEstimatedCredits] = useState(0);
  const [estimatedTotalTokens, setEstimatedTotalTokens] = useState(0);
  const [balance, setBalance] = useState<number | null>(null);

  const selectedChapters = chapters.filter((chapter) =>
    selected.includes(chapter.id)
  );
  const estimatedTokens = selectedChapters.reduce(
    (total, chapter) => total + chapter.estimated_tokens,
    0
  );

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

  const selectNext = () => {
    setError(null);
    setSelected(defaultSelection);
  };

  const startTranslate = async () => {
    if (selected.length === 0) {
      setError(t("selectAtLeastOne"));
      return;
    }

    setBusy("translate");
    setError(null);

    try {
      const response = await fetch(
        `/api/reader/projects/${projectId}/estimate-translation`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chapterIds: selected }),
        }
      );
      const body = await response.json().catch(() => ({}));

      if (!response.ok) throw new Error(body.error ?? "Estimate failed.");

      setEstimatedCredits(Number(body.estimate?.creditCost ?? 0));
      setEstimatedTotalTokens(
        Number(body.estimate?.totalTokens ?? estimatedTokens)
      );
      setBalance(Number(body.balance ?? 0));

      if (!body.withinDailyLimit) {
        setError(t("dailyTokenLimitExceeded"));
        return;
      }

      if (!body.canAfford) {
        setInsufficientOpen(true);
        return;
      }

      setConfirmOpen(true);
    } catch (estimateError) {
      setError(
        estimateError instanceof Error
          ? estimateError.message
          : t("translationFailed")
      );
    } finally {
      setBusy(null);
    }
  };

  const translate = async () => {
    setConfirmOpen(false);
    setBusy("translate");
    setError(null);
    setMessage(null);

    try {
      const response = await fetch(
        `/api/reader/projects/${projectId}/translate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chapterIds: selected }),
        }
      );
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
      const response = await fetch("/api/ai/extract-project-glossary", {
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

  const extractCharacters = async () => {
    setBusy("characters");
    setError(null);
    setMessage(null);

    try {
      const response = await fetch("/api/ai/extract-characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId }),
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok) throw new Error(body.error ?? t("charactersFailed"));

      setMessage(
        t("charactersExtracted", { count: body.characters?.length ?? 0 })
      );
      router.refresh();
    } catch (characterError) {
      setError(
        characterError instanceof Error
          ? characterError.message
          : t("charactersFailed")
      );
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-start">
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
            onClick={selectNext}
            disabled={busy !== null}
          >
            {labels.selectNext}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setSelected([])}
            disabled={busy !== null}
          >
            {labels.clear}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={extractGlossary}
            disabled={busy !== null || chapters.length === 0}
          >
            {busy === "glossary" ? labels.extracting : labels.extractGlossary}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={extractCharacters}
            disabled={busy !== null || chapters.length === 0}
          >
            {busy === "characters"
              ? labels.extractingCharacters
              : labels.extractCharacters}
          </Button>
          <Button
            type="button"
            onClick={startTranslate}
            disabled={busy !== null || selected.length === 0}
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

      <CreditEstimateModal
        open={confirmOpen}
        selectedCount={selected.length}
        estimatedTokens={estimatedTotalTokens || estimatedTokens}
        estimatedCredits={estimatedCredits}
        balance={balance}
        onClose={() => setConfirmOpen(false)}
        onConfirm={translate}
        labels={{
          title: labels.modalTitle,
          description: labels.modalDescription,
          confirm: labels.modalConfirm,
          cancel: labels.modalCancel,
          chapters: labels.modalChapters,
          tokens: labels.modalTokens,
          credits: labels.modalCredits,
          balance: labels.modalBalance,
        }}
      />
      <InsufficientCreditsModal
        open={insufficientOpen}
        requiredCredits={estimatedCredits}
        balance={balance}
        onClose={() => setInsufficientOpen(false)}
        labels={{
          title: labels.insufficientTitle,
          description: labels.insufficientDescription,
          close: labels.close,
        }}
      />
    </section>
  );
}
