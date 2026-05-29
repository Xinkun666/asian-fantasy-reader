import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { CreationForm } from "@/components/creations/CreationForm";
import { EmptyState } from "@/components/ui/EmptyState";
import { getAuthStatus } from "@/lib/auth/user";
import { listBooks } from "@/lib/books/data";

export const metadata: Metadata = {
  title: "Submit Fan Creation - Chinese Fantasy Reader",
};

export default async function NewCreationPage() {
  const auth = await getAuthStatus();

  if (!auth.configured) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <EmptyState
          title="Creations need Supabase"
          description="Configure Supabase and run Phase 7 migrations before uploading community creations."
        />
      </div>
    );
  }

  if (!auth.authenticated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <EmptyState
          title="Log in to submit"
          description="Community uploads are tied to your account and reviewed before publication."
          action={
            <Link
              href="/login?redirect=/creations/new"
              className="rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white dark:bg-white dark:text-neutral-950"
            >
              Log in
            </Link>
          }
        />
      </div>
    );
  }

  const { books } = await listBooks({ pageSize: 100, sort: "popular" });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
          Community upload
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-neutral-950 dark:text-white">
          Submit a fan creation
        </h1>
        <p className="mt-3 text-neutral-600 dark:text-neutral-400">
          Upload images, audio, or video inspired by Chinese fantasy novels.
          Submissions are pending by default.
        </p>
      </div>
      <CreationForm books={books} />
    </div>
  );
}
