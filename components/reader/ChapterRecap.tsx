interface ChapterRecapProps {
  recap: string | null;
  title: string;
  empty: string;
}

export function ChapterRecap({ recap, title, empty }: ChapterRecapProps) {
  return (
    <section className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <h2 className="text-lg font-bold text-neutral-950 dark:text-white">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
        {recap || empty}
      </p>
    </section>
  );
}
