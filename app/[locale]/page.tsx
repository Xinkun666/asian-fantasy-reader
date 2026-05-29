import {
  ArrowRight,
  BookMarked,
  Languages,
  LibraryBig,
  Sparkles,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { listBooks } from "@/lib/books/data";
import { listApprovedCreations } from "@/lib/creations/data";
import { BookGrid } from "@/components/books/BookGrid";
import { CreationGrid } from "@/components/creations/CreationGrid";

export default async function HomePage() {
  const t = await getTranslations("home");
  const { books } = await listBooks({ pageSize: 8, sort: "popular" });
  const creations = await listApprovedCreations({ limit: 3 });

  return (
    <div className="overflow-hidden">
      <section className="relative px-4 py-20 sm:px-6 lg:py-28">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(245,158,11,0.22),transparent_35%),linear-gradient(180deg,rgba(250,250,249,1),rgba(255,255,255,0))] dark:bg-[radial-gradient(circle_at_top_left,rgba(245,158,11,0.14),transparent_35%),linear-gradient(180deg,rgba(12,10,9,1),rgba(10,10,10,0))]" />
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              China-focused library
            </p>
            <h1 className="mt-6 max-w-4xl text-5xl font-black tracking-tight text-neutral-950 dark:text-white sm:text-6xl lg:text-7xl">
              {t("heroTitle")}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-neutral-600 dark:text-neutral-400">
              {t("heroSubtitle")}
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href="/books"
                className="inline-flex items-center gap-2 rounded-2xl bg-neutral-950 px-6 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
              >
                {t("browseBooks")}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/reader"
                className="inline-flex items-center gap-2 rounded-2xl border border-neutral-200 bg-white px-6 py-3 text-base font-semibold text-neutral-950 transition hover:border-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:hover:border-white"
              >
                Open AI Reader
              </Link>
            </div>
          </div>
          <div className="relative min-h-[420px] rounded-[2.5rem] border border-neutral-200 bg-neutral-950 p-4 shadow-2xl dark:border-neutral-800">
            <div className="absolute inset-0 rounded-[2.5rem] bg-[radial-gradient(circle_at_30%_20%,rgba(251,191,36,0.28),transparent_32%),radial-gradient(circle_at_80%_80%,rgba(20,184,166,0.18),transparent_30%)]" />
            <div className="relative grid h-full grid-cols-2 gap-4">
              {books.slice(0, 4).map((book, index) => (
                <Link
                  key={book.id}
                  href={`/books/${book.slug}`}
                  className="group flex min-h-44 flex-col justify-between rounded-[2rem] border border-white/10 bg-white/10 p-5 text-white backdrop-blur transition hover:-translate-y-1 hover:bg-white/15"
                >
                  <span className="text-xs uppercase tracking-[0.25em] text-amber-100/80">
                    0{index + 1}
                  </span>
                  <div>
                    <p className="font-serif text-2xl text-amber-100">
                      {book.title_zh}
                    </p>
                    <h3 className="mt-2 line-clamp-2 text-lg font-bold">
                      {book.title_en}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-3xl font-black tracking-tight text-neutral-950 dark:text-white">
              {t("trendingTitle")}
            </h2>
            <p className="mt-2 max-w-2xl text-neutral-600 dark:text-neutral-400">
              {t("trendingSubtitle")}
            </p>
          </div>
          <Link
            href="/books"
            className="text-sm font-semibold text-amber-800 underline underline-offset-4 dark:text-amber-200"
          >
            {t("browseBooks")}
          </Link>
        </div>
        <BookGrid books={books} />
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="rounded-[2rem] border border-neutral-200 bg-stone-50 p-8 dark:border-neutral-800 dark:bg-neutral-950">
          <h2 className="text-3xl font-black tracking-tight text-neutral-950 dark:text-white">
            {t("whyTitle")}
          </h2>
          <p className="mt-3 max-w-3xl text-neutral-600 dark:text-neutral-400">
            {t("whySubtitle")}
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <InfoCard
              icon={<Sparkles className="h-5 w-5" />}
              title={t("whyOneTitle")}
              text={t("whyOneText")}
            />
            <InfoCard
              icon={<Languages className="h-5 w-5" />}
              title={t("whyTwoTitle")}
              text={t("whyTwoText")}
            />
            <InfoCard
              icon={<LibraryBig className="h-5 w-5" />}
              title={t("whyThreeTitle")}
              text={t("whyThreeText")}
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8">
          <h2 className="text-3xl font-black tracking-tight text-neutral-950 dark:text-white">
            {t("featuresTitle")}
          </h2>
          <p className="mt-2 max-w-2xl text-neutral-600 dark:text-neutral-400">
            {t("featuresSubtitle")}
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          <InfoCard
            icon={<BookMarked className="h-5 w-5" />}
            title={t("glossaryFeature")}
            text={t("glossaryFeatureText")}
          />
          <InfoCard
            icon={<Languages className="h-5 w-5" />}
            title={t("bilingualFeature")}
            text={t("bilingualFeatureText")}
          />
          <InfoCard
            icon={<Sparkles className="h-5 w-5" />}
            title={t("translationFeature")}
            text={t("translationFeatureText")}
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-3xl font-black tracking-tight text-neutral-950 dark:text-white">
              Trending fan creations
            </h2>
            <p className="mt-2 max-w-2xl text-neutral-600 dark:text-neutral-400">
              Phase 7 community works appear here after admin review. AI
              creation tools stay Coming Soon.
            </p>
          </div>
          <Link
            href="/creations"
            className="text-sm font-semibold text-amber-800 underline underline-offset-4 dark:text-amber-200"
          >
            Browse creations
          </Link>
        </div>
        <CreationGrid creations={creations} />
      </section>
    </div>
  );
}

function InfoCard({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <div className="mb-5 grid h-11 w-11 place-items-center rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-neutral-950 dark:text-white">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
        {text}
      </p>
    </div>
  );
}
