"use client";

import { useState } from "react";

interface GlossaryTooltipProps {
  term: string;
  translation: string;
  explanation: string;
}

export function GlossaryTooltip({
  term,
  translation,
  explanation,
}: GlossaryTooltipProps) {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="rounded-md bg-amber-100 px-1 font-semibold text-amber-900 underline decoration-amber-400 decoration-dotted underline-offset-4 dark:bg-amber-900/40 dark:text-amber-100"
      >
        {term}
      </button>
      {open && (
        <span className="absolute bottom-full left-0 z-20 mb-2 w-72 rounded-2xl border border-neutral-200 bg-white p-4 text-left text-sm leading-6 text-neutral-700 shadow-xl dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300">
          <span className="block font-bold text-neutral-950 dark:text-white">
            {translation}
          </span>
          <span className="mt-1 block">{explanation}</span>
        </span>
      )}
    </span>
  );
}
