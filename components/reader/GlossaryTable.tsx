"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import type { ProjectGlossaryTerm } from "@/lib/reader/types";

interface GlossaryTableProps {
  projectId: string;
  terms: ProjectGlossaryTerm[];
  labels: {
    title: string;
    empty: string;
    chinese: string;
    english: string;
    explanation: string;
    locked: string;
    save: string;
    saved: string;
  };
}

export function GlossaryTable({
  projectId,
  terms,
  labels,
}: GlossaryTableProps) {
  const router = useRouter();
  const [rows, setRows] = useState(terms);
  const [saving, setSaving] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const updateRow = (termId: string, patch: Partial<ProjectGlossaryTerm>) => {
    setRows((current) =>
      current.map((row) => (row.id === termId ? { ...row, ...patch } : row))
    );
  };

  const save = async (term: ProjectGlossaryTerm) => {
    setSaving(term.id);
    setMessage(null);

    try {
      const response = await fetch(
        `/api/reader/projects/${projectId}/glossary/${term.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            term_zh: term.term_zh,
            term_en: term.term_en,
            explanation: term.explanation,
            is_locked: term.is_locked,
            source_priority: term.source_priority,
          }),
        }
      );
      const body = await response.json().catch(() => ({}));

      if (!response.ok) throw new Error(body.error ?? "Save failed.");

      setMessage(labels.saved);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed.");
    } finally {
      setSaving(null);
    }
  };

  if (rows.length === 0) {
    return (
      <section className="rounded-3xl border border-neutral-200 bg-white p-8 text-center dark:border-neutral-800 dark:bg-neutral-950">
        <h2 className="text-2xl font-bold text-neutral-950 dark:text-white">
          {labels.title}
        </h2>
        <p className="mt-2 text-neutral-500 dark:text-neutral-400">
          {labels.empty}
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h2 className="text-2xl font-bold text-neutral-950 dark:text-white">
          {labels.title}
        </h2>
        {message && (
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
            {message}
          </p>
        )}
      </div>
      <div className="mt-5 space-y-4">
        {rows.map((term) => (
          <div
            key={term.id}
            className="grid gap-3 rounded-3xl border border-neutral-200 p-4 dark:border-neutral-800 lg:grid-cols-[1fr_1fr_2fr_auto] lg:items-center"
          >
            <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
              {labels.chinese}
              <input
                value={term.term_zh}
                onChange={(event) =>
                  updateRow(term.id, { term_zh: event.target.value })
                }
                className="mt-1 w-full rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
              />
            </label>
            <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
              {labels.english}
              <input
                value={term.term_en}
                onChange={(event) =>
                  updateRow(term.id, { term_en: event.target.value })
                }
                className="mt-1 w-full rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
              />
            </label>
            <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
              {labels.explanation}
              <input
                value={term.explanation}
                onChange={(event) =>
                  updateRow(term.id, { explanation: event.target.value })
                }
                className="mt-1 w-full rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
              />
            </label>
            <div className="flex items-center gap-3 lg:justify-end">
              <label className="flex items-center gap-2 text-sm font-semibold text-neutral-700 dark:text-neutral-300">
                <input
                  type="checkbox"
                  checked={term.is_locked}
                  onChange={(event) =>
                    updateRow(term.id, { is_locked: event.target.checked })
                  }
                  className="h-4 w-4 rounded border-neutral-300 text-neutral-950 focus:ring-neutral-950"
                />
                {labels.locked}
              </label>
              <Button
                type="button"
                onClick={() => save(term)}
                disabled={saving === term.id}
              >
                {labels.save}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
