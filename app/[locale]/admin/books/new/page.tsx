import { getTranslations } from "next-intl/server";
import { AdminBookForm } from "@/components/admin/AdminBookForm";

export default async function NewBookPage() {
  const t = await getTranslations("admin");

  return (
    <div>
      <h1 className="mb-6 text-3xl font-black tracking-tight text-neutral-950 dark:text-white">
        {t("newBook")}
      </h1>
      <AdminBookForm />
    </div>
  );
}
