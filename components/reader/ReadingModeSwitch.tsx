"use client";

import { cn } from "@/lib/utils";
import type { ReadingMode } from "@/lib/reader/types";

interface ReadingModeSwitchProps {
  mode: ReadingMode;
  onModeChange: (mode: ReadingMode) => void;
  labels: Record<ReadingMode, string>;
}

const modes: ReadingMode[] = ["bilingual", "comparison", "english", "chinese"];

export function ReadingModeSwitch({
  mode,
  onModeChange,
  labels,
}: ReadingModeSwitchProps) {
  return (
    <div className="flex flex-wrap gap-2 rounded-3xl border border-neutral-200 bg-white p-2 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      {modes.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onModeChange(item)}
          className={cn(
            "rounded-2xl px-3 py-2 text-xs font-semibold transition sm:text-sm",
            item === mode
              ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
              : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900"
          )}
        >
          {labels[item]}
        </button>
      ))}
    </div>
  );
}
