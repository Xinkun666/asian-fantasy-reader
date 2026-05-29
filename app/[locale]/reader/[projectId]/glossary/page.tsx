import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { EmptyState } from "@/components/ui/EmptyState";
import { GlossaryTable } from "@/components/reader/GlossaryTable";
import { getAuthStatus } from "@/lib/auth/user";
import { getReaderProjectDetails } from "@/lib/reader/data";

interface GlossaryPageProps {
  params: Promise<{ projectId: string }>;
}

export default async function GlossaryPage({ params }: GlossaryPageProps) {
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
            {t("glossaryPageEyebrow")}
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
      <GlossaryTable
        projectId={details.project.id}
        terms={details.glossaryTerms}
        labels={{
          title: t("glossaryTableTitle"),
          empty: t("glossaryTableEmpty"),
          chinese: t("glossaryChinese"),
          english: t("glossaryEnglish"),
          explanation: t("glossaryExplanation"),
          locked: t("glossaryLocked"),
          save: t("save"),
          saved: t("saved"),
        }}
      />
    </div>
  );
}
