import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { EmptyState } from "@/components/ui/EmptyState";
import { AIAssistantPanel } from "@/components/reader/AIAssistantPanel";
import { ChapterNav } from "@/components/reader/ChapterNav";
import { ReaderLayout } from "@/components/reader/ReaderLayout";
import { ReadingArea } from "@/components/reader/ReadingArea";
import { getAuthStatus } from "@/lib/auth/user";
import { getReaderReadData } from "@/lib/reader/data";

interface ReadPageProps {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getParam(
  searchParams: Record<string, string | string[] | undefined>,
  key: string
) {
  const value = searchParams[key];
  return Array.isArray(value) ? value[0] : value;
}

export default async function ReadPage({
  params,
  searchParams,
}: ReadPageProps) {
  const { projectId } = await params;
  const query = await searchParams;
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

  const data = await getReaderReadData(projectId, getParam(query, "chapter"));
  if (!data) notFound();

  return (
    <div className="mx-auto max-w-[96rem] px-4 py-8 sm:px-6 lg:py-10">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
            {t("readEyebrow")}
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-neutral-950 dark:text-white">
            {data.project.title}
          </h1>
        </div>
        <Link
          href={`/reader/${data.project.id}`}
          className="text-sm font-semibold text-amber-800 underline underline-offset-4 dark:text-amber-200"
        >
          {t("backToProject")}
        </Link>
      </div>
      <ReaderLayout
        navigation={
          <ChapterNav
            projectId={data.project.id}
            chapters={data.chapters}
            selectedChapterId={data.selectedChapter?.id}
            title={t("chapterNavTitle")}
          />
        }
        content={
          <ReadingArea
            chapter={data.selectedChapter}
            glossaryTerms={data.glossaryTerms}
            labels={{
              noChaptersTitle: t("noChaptersTitle"),
              noChaptersDescription: t("noChaptersDescription"),
              chapter: data.selectedChapter
                ? t("chapterLabel", {
                    number: data.selectedChapter.chapter_number,
                  })
                : t("chapters"),
              untranslatedNotice: t("untranslatedNotice"),
              progress: t("readingProgress"),
              modes: {
                english: t("modeEnglish"),
                chinese: t("modeChinese"),
                bilingual: t("modeBilingual"),
                comparison: t("modeComparison"),
              },
            }}
          />
        }
        assistant={
          <AIAssistantPanel
            chapter={data.selectedChapter}
            glossaryTerms={data.glossaryTerms}
            characters={data.characters}
            labels={{
              title: t("assistantTitle"),
              recap: t("chapterRecapTitle"),
              recapEmpty: t("chapterRecapEmpty"),
              glossary: t("assistantGlossaryTitle"),
              glossaryEmpty: t("assistantGlossaryEmpty"),
              characters: t("assistantCharactersTitle"),
              charactersEmpty: t("assistantCharactersEmpty"),
            }}
          />
        }
      />
    </div>
  );
}
