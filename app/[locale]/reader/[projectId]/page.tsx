import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { EmptyState } from "@/components/ui/EmptyState";
import { ChapterBatchSelector } from "@/components/reader/ChapterBatchSelector";
import { TranslationProgress } from "@/components/reader/TranslationProgress";
import { TranslationStatusBadge } from "@/components/reader/TranslationStatusBadge";
import { getAuthStatus } from "@/lib/auth/user";
import { getReaderProjectDetails } from "@/lib/reader/data";

interface ReaderProjectPageProps {
  params: Promise<{ projectId: string }>;
}

export default async function ReaderProjectPage({
  params,
}: ReaderProjectPageProps) {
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
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
            {t("projectEyebrow")}
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-neutral-950 dark:text-white sm:text-5xl">
            {details.project.title}
          </h1>
          <p className="mt-3 text-neutral-600 dark:text-neutral-400">
            {details.project.original_filename} ·{" "}
            {details.project.file_type.toUpperCase()}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/reader/${details.project.id}/glossary`}
            className="inline-flex rounded-2xl border border-neutral-200 px-5 py-3 text-sm font-semibold text-neutral-950 dark:border-neutral-800 dark:text-white"
          >
            {t("manageGlossary")}
          </Link>
          <Link
            href={`/reader/${details.project.id}/characters`}
            className="inline-flex rounded-2xl border border-neutral-200 px-5 py-3 text-sm font-semibold text-neutral-950 dark:border-neutral-800 dark:text-white"
          >
            {t("manageCharacters")}
          </Link>
          <Link
            href={`/reader/${details.project.id}/read`}
            className="inline-flex rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white dark:bg-white dark:text-neutral-950"
          >
            {t("openBilingualReader")}
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-4">
        <ProjectStat
          label={t("chapters")}
          value={details.project.chapter_count.toLocaleString()}
        />
        <ProjectStat
          label={t("characters")}
          value={(
            details.project.total_chars || details.project.char_count
          ).toLocaleString()}
        />
        <ProjectStat
          label={t("glossaryTerms")}
          value={details.glossaryTerms.length.toLocaleString()}
        />
        <ProjectStat label={t("status")} value={details.project.status} />
      </div>

      <div className="mt-8">
        <TranslationProgress
          project={details.project}
          chapters={details.chapters}
          labels={{
            title: t("translationProgressTitle"),
            chars: t("progressChars"),
            chapters: t("progressChapters"),
            nextBatch: t("nextBatchStartsAt"),
            allDone: t("allTranslated"),
          }}
        />
      </div>

      <div className="mt-8">
        <ChapterBatchSelector
          projectId={details.project.id}
          chapters={details.chapters}
          labels={{
            title: t("selectChaptersTitle"),
            description: t("selectChaptersDescription"),
            translate: t("translateSelected"),
            translating: t("translating"),
            extractGlossary: t("extractGlossary"),
            extracting: t("extractingGlossary"),
            extractCharacters: t("extractCharacters"),
            extractingCharacters: t("extractingCharacters"),
            selectNext: t("selectNextBatch"),
            clear: t("clearSelection"),
            limit: t("chapterLimit"),
            modalTitle: t("creditEstimateTitle"),
            modalDescription: t("creditEstimateDescription"),
            modalConfirm: t("creditEstimateConfirm"),
            modalCancel: t("creditEstimateCancel"),
            modalChapters: t("creditEstimateChapters"),
            modalTokens: t("creditEstimateTokens"),
            modalCredits: t("creditEstimateCredits"),
            modalBalance: t("creditEstimateBalance"),
            insufficientTitle: t("insufficientCreditsTitle"),
            insufficientDescription: t("insufficientCreditsDescription"),
            close: t("close"),
          }}
        />
      </div>

      <section className="mt-8 rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
        <h2 className="text-2xl font-bold text-neutral-950 dark:text-white">
          {t("chapterStatusTitle")}
        </h2>
        <div className="mt-5 divide-y divide-neutral-100 dark:divide-neutral-900">
          {details.chapters.map((chapter) => (
            <div key={chapter.id} className="flex items-center gap-4 py-4">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-neutral-950 dark:text-white">
                  {chapter.chapter_number}. {chapter.title}
                </p>
                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                  {chapter.original_char_count.toLocaleString()} characters ·{" "}
                  {Math.round(chapter.reading_progress ?? 0)}% read
                </p>
              </div>
              <TranslationStatusBadge status={chapter.translation_status} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function ProjectStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
        {label}
      </p>
      <p className="mt-3 text-2xl font-black capitalize text-neutral-950 dark:text-white">
        {value}
      </p>
    </div>
  );
}
