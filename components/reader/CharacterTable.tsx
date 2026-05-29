"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import type { ProjectCharacter } from "@/lib/reader/types";

interface CharacterTableProps {
  projectId: string;
  characters: ProjectCharacter[];
  labels: {
    title: string;
    empty: string;
    chinese: string;
    english: string;
    role: string;
    description: string;
    aliases: string;
    save: string;
    saved: string;
  };
}

export function CharacterTable({
  projectId,
  characters,
  labels,
}: CharacterTableProps) {
  const router = useRouter();
  const [rows, setRows] = useState(characters);
  const [saving, setSaving] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const updateRow = (characterId: string, patch: Partial<ProjectCharacter>) => {
    setRows((current) =>
      current.map((row) =>
        row.id === characterId ? { ...row, ...patch } : row
      )
    );
  };

  const save = async (character: ProjectCharacter) => {
    setSaving(character.id);
    setMessage(null);

    try {
      const response = await fetch(
        `/api/reader/projects/${projectId}/characters/${character.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name_zh: character.name_zh,
            name_en: character.name_en,
            aliases: character.aliases,
            role: character.role,
            description: character.description,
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
        {rows.map((character) => (
          <div
            key={character.id}
            className="grid gap-3 rounded-3xl border border-neutral-200 p-4 dark:border-neutral-800 lg:grid-cols-2"
          >
            <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
              {labels.chinese}
              <input
                value={character.name_zh}
                onChange={(event) =>
                  updateRow(character.id, { name_zh: event.target.value })
                }
                className="mt-1 w-full rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
              />
            </label>
            <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
              {labels.english}
              <input
                value={character.name_en}
                onChange={(event) =>
                  updateRow(character.id, { name_en: event.target.value })
                }
                className="mt-1 w-full rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
              />
            </label>
            <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
              {labels.aliases}
              <input
                value={character.aliases.join(", ")}
                onChange={(event) =>
                  updateRow(character.id, {
                    aliases: event.target.value
                      .split(",")
                      .map((alias) => alias.trim())
                      .filter(Boolean),
                  })
                }
                className="mt-1 w-full rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
              />
            </label>
            <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
              {labels.role}
              <input
                value={character.role}
                onChange={(event) =>
                  updateRow(character.id, { role: event.target.value })
                }
                className="mt-1 w-full rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
              />
            </label>
            <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 lg:col-span-2">
              {labels.description}
              <textarea
                value={character.description}
                onChange={(event) =>
                  updateRow(character.id, { description: event.target.value })
                }
                rows={3}
                className="mt-1 w-full rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
              />
            </label>
            <div className="lg:col-span-2 lg:text-right">
              <Button
                type="button"
                onClick={() => save(character)}
                disabled={saving === character.id}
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
