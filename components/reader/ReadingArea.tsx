"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  ProjectGlossaryTerm,
  ReaderChapter,
  ReadingMode,
} from "@/lib/reader/types";
import { BilingualView } from "./BilingualView";
import { ChineseOnlyView } from "./ChineseOnlyView";
import { EnglishOnlyView } from "./EnglishOnlyView";
import { ParagraphComparisonView } from "./ParagraphComparisonView";
import { ReadingModeSwitch } from "./ReadingModeSwitch";
import { ReadingProgressIndicator } from "./ReadingProgressIndicator";

interface ReadingAreaProps {
  chapter: ReaderChapter | null;
  glossaryTerms: ProjectGlossaryTerm[];
  labels: {
    noChaptersTitle: string;
    noChaptersDescription: string;
    chapter: string;
    untranslatedNotice: string;
    progress: string;
    modes: Record<ReadingMode, string>;
  };
}

export function ReadingArea({
  chapter,
  glossaryTerms,
  labels,
}: ReadingAreaProps) {
  const [mode, setMode] = useState<ReadingMode>("bilingual");
  const lastSavedProgress = useRef(chapter?.reading_progress ?? 0);

  useEffect(() => {
    const saved = window.localStorage.getItem(
      "reader-mode"
    ) as ReadingMode | null;
    if (
      saved &&
      ["english", "chinese", "bilingual", "comparison"].includes(saved)
    ) {
      setMode(saved);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem("reader-mode", mode);
  }, [mode]);

  useEffect(() => {
    if (!chapter) return;
    lastSavedProgress.current = chapter.reading_progress ?? 0;

    if ((chapter.reading_progress ?? 0) <= 1) return;

    const timer = window.setTimeout(() => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      window.scrollTo({
        top: Math.round((scrollable * chapter.reading_progress) / 100),
        behavior: "smooth",
      });
    }, 250);

    return () => window.clearTimeout(timer);
  }, [chapter]);

  const saveProgress = useCallback(
    async (progress: number) => {
      if (!chapter) return;

      if (Math.abs(progress - lastSavedProgress.current) < 3 && progress < 98) {
        return;
      }

      lastSavedProgress.current = progress;

      await fetch(`/api/reader/chapters/${chapter.id}/progress`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progress }),
      }).catch(() => undefined);
    },
    [chapter]
  );

  useEffect(() => {
    if (!chapter) return;
    let timer: number | undefined;

    const onScroll = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const scrollable =
          document.documentElement.scrollHeight - window.innerHeight;
        const progress =
          scrollable <= 0
            ? 100
            : Math.min(Math.max((window.scrollY / scrollable) * 100, 0), 100);
        void saveProgress(Math.round(progress * 10) / 10);
      }, 350);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      if (timer) window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [chapter, saveProgress]);

  if (!chapter) {
    return (
      <div className="rounded-3xl border border-neutral-200 bg-white p-8 text-center dark:border-neutral-800 dark:bg-neutral-950">
        <h2 className="text-2xl font-bold text-neutral-950 dark:text-white">
          {labels.noChaptersTitle}
        </h2>
        <p className="mt-2 text-neutral-500 dark:text-neutral-400">
          {labels.noChaptersDescription}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <ReadingModeSwitch
          mode={mode}
          onModeChange={setMode}
          labels={labels.modes}
        />
        <ReadingProgressIndicator
          value={chapter.reading_progress ?? 0}
          label={labels.progress}
        />
      </div>

      {mode === "english" && (
        <EnglishOnlyView
          chapter={chapter}
          labels={{
            chapter: labels.chapter,
            untranslatedNotice: labels.untranslatedNotice,
          }}
        />
      )}
      {mode === "chinese" && (
        <ChineseOnlyView
          chapter={chapter}
          glossaryTerms={glossaryTerms}
          labels={{ chapter: labels.chapter }}
        />
      )}
      {mode === "bilingual" && (
        <BilingualView
          chapter={chapter}
          glossaryTerms={glossaryTerms}
          labels={{
            chapter: labels.chapter,
            untranslatedNotice: labels.untranslatedNotice,
          }}
        />
      )}
      {mode === "comparison" && (
        <ParagraphComparisonView
          chapter={chapter}
          glossaryTerms={glossaryTerms}
          labels={{
            chapter: labels.chapter,
            untranslatedNotice: labels.untranslatedNotice,
          }}
        />
      )}
    </div>
  );
}
