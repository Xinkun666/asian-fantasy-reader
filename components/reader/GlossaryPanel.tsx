import type { ProjectGlossaryTerm } from "@/lib/reader/types";

interface GlossaryPanelProps {
  terms: ProjectGlossaryTerm[];
  title: string;
  empty: string;
}

export function GlossaryPanel({ terms, title, empty }: GlossaryPanelProps) {
  const visibleTerms = terms.slice(0, 12);

  return (
    <section className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <h2 className="text-lg font-bold text-neutral-950 dark:text-white">
        {title}
      </h2>
      {visibleTerms.length === 0 ? (
        <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
          {empty}
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {visibleTerms.map((term) => (
            <div
              key={term.id}
              className="rounded-2xl bg-neutral-50 p-3 dark:bg-neutral-900"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-neutral-950 dark:text-white">
                  {term.term_zh}
                </p>
                {term.is_locked && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-900 dark:bg-amber-900/40 dark:text-amber-100">
                    locked
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm font-medium text-amber-800 dark:text-amber-200">
                {term.term_en}
              </p>
              <p className="mt-1 line-clamp-2 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                {term.explanation}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
