import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { getAdminStatus } from "@/lib/auth/admin";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { EmptyState } from "@/components/ui/EmptyState";

interface AdminLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function AdminLayout({
  children,
  params,
}: AdminLayoutProps) {
  const { locale } = await params;
  const t = await getTranslations("admin");
  const status = await getAdminStatus();

  if (!status.configured) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <EmptyState
          title={t("unavailableTitle")}
          description={t("unavailableDescription")}
        />
      </div>
    );
  }

  if (!status.authenticated) {
    redirect(`/${locale}/login?redirect=/${locale}/admin/books`);
  }

  if (!status.isAdmin) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <EmptyState
          title={t("forbiddenTitle")}
          description={t("forbiddenDescription")}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[240px_1fr] lg:py-14">
      <AdminSidebar />
      <div>{children}</div>
    </div>
  );
}
