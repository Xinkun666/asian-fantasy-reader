import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { getBookById } from "@/lib/books/data";
import { AdminBookForm } from "@/components/admin/AdminBookForm";

interface EditBookPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditBookPage({ params }: EditBookPageProps) {
  const { id } = await params;
  const t = await getTranslations("admin");
  const book = await getBookById(id);

  if (!book) notFound();

  return (
    <div>
      <h1 className="mb-6 text-3xl font-black tracking-tight text-neutral-950 dark:text-white">
        {t("editBook")}: {book.title_en}
      </h1>
      <AdminBookForm book={book} />
    </div>
  );
}
