import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { EmptyState } from "@/components/ui/EmptyState";
import { FileUploader } from "@/components/reader/FileUploader";
import { ReaderProjectList } from "@/components/reader/ReaderProjectList";
import { getReaderProjectsForCurrentUser } from "@/lib/reader/data";

export const metadata: Metadata = {
  title: "Reader - Chinese Fantasy Reader",
  description:
    "Upload Chinese TXT or EPUB novels, parse chapters, translate batches, and read xuanhuan, xianxia, and wuxia with AI glossary tools.",
};

export default async function ReaderPage() {
  const t = await getTranslations("reader");
  const data = await getReaderProjectsForCurrentUser();

  if (!data.configured) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <EmptyState
          title={t("notConfiguredTitle")}
          description={t("notConfiguredDescription")}
        />
      </div>
    );
  }

  if (!data.authenticated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <EmptyState
          title={t("loginRequiredTitle")}
          description={t("loginRequiredDescription")}
          action={
            <Link
              href="/login?redirect=/reader"
              className="rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white dark:bg-white dark:text-neutral-950"
            >
              {t("loginCta")}
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <section className="relative overflow-hidden rounded-[2rem] bg-neutral-950 p-8 text-white shadow-2xl lg:p-12">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_10%,rgba(245,158,11,0.28),transparent_32%),radial-gradient(circle_at_90%_20%,rgba(20,184,166,0.18),transparent_28%)]" />
        <div className="relative max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-200">
            Phase 3 Reader MVP
          </p>
          <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-6xl">
            {t("title")}
          </h1>
          <p className="mt-5 text-lg leading-8 text-neutral-300">
            {t("subtitle")}
          </p>
        </div>
      </section>

      <div className="mt-8 grid gap-5 md:grid-cols-4">
        <MetricCard
          label={t("parseSuccessRate")}
          value={`${data.metrics.parseSuccessRate}%`}
        />
        <MetricCard
          label={t("translationSuccessRate")}
          value={`${data.metrics.translationSuccessRate}%`}
        />
        <MetricCard
          label={t("averageDuration")}
          value={`${Math.round(data.metrics.averageDurationMs / 1000)}s`}
        />
        <MetricCard
          label={t("averageTokens")}
          value={data.metrics.averageTotalTokens.toLocaleString()}
        />
      </div>

      <div className="mt-8">
        <FileUploader
          labels={{
            title: t("uploadTitle"),
            description: t("uploadDescription"),
            choose: t("chooseTxt"),
            uploading: t("uploading"),
            limit: t("uploadLimit"),
          }}
        />
      </div>

      <section className="mt-12">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-black tracking-tight text-neutral-950 dark:text-white">
              {t("projectsTitle")}
            </h2>
            <p className="mt-2 text-neutral-600 dark:text-neutral-400">
              {t("projectsDescription")}
            </p>
          </div>
        </div>
        <ReaderProjectList
          projects={data.projects}
          labels={{
            emptyTitle: t("noProjectsTitle"),
            emptyDescription: t("noProjectsDescription"),
            chapters: t("readerCardChapters"),
            characters: t("readerCardCharacters"),
          }}
        />
      </section>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
        {label}
      </p>
      <p className="mt-3 text-3xl font-black text-neutral-950 dark:text-white">
        {value}
      </p>
    </div>
  );
}
