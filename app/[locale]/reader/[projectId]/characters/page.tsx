import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { EmptyState } from "@/components/ui/EmptyState";
import { CharacterTable } from "@/components/reader/CharacterTable";
import { getAuthStatus } from "@/lib/auth/user";
import { getReaderProjectDetails } from "@/lib/reader/data";

interface CharactersPageProps {
  params: Promise<{ projectId: string }>;
}

export default async function CharactersPage({ params }: CharactersPageProps) {
  const { projectId } = await params;
  const t = await getTranslations("reader");
  const auth = await getAuthStatus();

  if (!auth.configured) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <EmptyState
          title={t("notConfiguredTitle")}
          description={t("notConfiguredDescription")}
        />
      </div>
    );
  }

  if (!auth.authenticated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <EmptyState
          title={t("loginRequiredTitle")}
          description={t("loginRequiredDescription")}
        />
      </div>
    );
  }

  const details = await getReaderProjectDetails(projectId);
  if (!details) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
            {t("charactersPageEyebrow")}
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-neutral-950 dark:text-white">
            {details.project.title}
          </h1>
        </div>
        <Link
          href={`/reader/${details.project.id}`}
          className="text-sm font-semibold text-amber-800 underline underline-offset-4 dark:text-amber-200"
        >
          {t("backToProject")}
        </Link>
      </div>
      <CharacterTable
        projectId={details.project.id}
        characters={details.characters}
        labels={{
          title: t("charactersTableTitle"),
          empty: t("charactersTableEmpty"),
          chinese: t("characterChinese"),
          english: t("characterEnglish"),
          role: t("characterRole"),
          description: t("characterDescription"),
          aliases: t("characterAliases"),
          save: t("save"),
          saved: t("saved"),
        }}
      />
    </div>
  );
}
