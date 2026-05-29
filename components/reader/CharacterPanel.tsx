import type { ProjectCharacter } from "@/lib/reader/types";

interface CharacterPanelProps {
  characters: ProjectCharacter[];
  title: string;
  empty: string;
}

export function CharacterPanel({
  characters,
  title,
  empty,
}: CharacterPanelProps) {
  const visibleCharacters = characters.slice(0, 10);

  return (
    <section className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <h2 className="text-lg font-bold text-neutral-950 dark:text-white">
        {title}
      </h2>
      {visibleCharacters.length === 0 ? (
        <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
          {empty}
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {visibleCharacters.map((character) => (
            <div
              key={character.id}
              className="rounded-2xl bg-neutral-50 p-3 dark:bg-neutral-900"
            >
              <p className="font-semibold text-neutral-950 dark:text-white">
                {character.name_zh} / {character.name_en}
              </p>
              {character.role && (
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-300">
                  {character.role}
                </p>
              )}
              <p className="mt-2 line-clamp-3 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                {character.description}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
