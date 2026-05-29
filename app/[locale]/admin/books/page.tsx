import { Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { listBooks } from "@/lib/books/data";
import { AdminBookTable } from "@/components/admin/AdminBookTable";

export default async function AdminBooksPage() {
  const t = await getTranslations("admin");
  const { books } = await listBooks({ pageSize: 100, sort: "newest" });

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-neutral-950 dark:text-white">
            {t("booksTitle")}
          </h1>
          <p className="mt-2 text-neutral-600 dark:text-neutral-400">
            {t("booksSubtitle")}
          </p>
        </div>
        <Link
          href="/admin/books/new"
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          <Plus className="h-4 w-4" />
          {t("newBook")}
        </Link>
      </div>
      <AdminBookTable books={books} />
    </div>
  );
}
