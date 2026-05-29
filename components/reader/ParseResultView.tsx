"use client";

import { useTranslations } from "next-intl";
import type { ParseResult } from "@/lib/reader/types";

interface ParseResultViewProps {
  result: ParseResult;
}

export function ParseResultView({ result }: ParseResultViewProps) {
  const t = useTranslations("reader");

  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
      <p className="font-semibold">{t("parsedSuccessfully")}</p>
      <p className="mt-1">
        {t("parsedSummary", {
          chapters: result.chapters.length.toLocaleString(),
          characters: result.charCount.toLocaleString(),
          headings: result.recognizedHeadings.toLocaleString(),
        })}
      </p>
      {result.parserWarnings.length > 0 && (
        <ul className="mt-2 list-inside list-disc text-amber-800 dark:text-amber-200">
          {result.parserWarnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
