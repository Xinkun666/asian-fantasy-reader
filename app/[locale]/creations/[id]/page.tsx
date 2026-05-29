import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { CreationMedia } from "@/components/creations/CreationMedia";
import { CreationInteractionPanel } from "@/components/creations/CreationInteractionPanel";
import {
  getApprovedCreation,
  listCreationComments,
} from "@/lib/creations/data";

export const metadata: Metadata = {
  title: "Fan Creation - Chinese Fantasy Reader",
};

export default async function CreationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const creation = await getApprovedCreation(id);

  if (!creation) notFound();

  const comments = await listCreationComments(id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <main className="space-y-6">
          <CreationMedia creation={creation} />
          <section className="rounded-[2rem] border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
              {creation.media_type}
            </p>
            <h1 className="mt-3 text-4xl font-black tracking-tight text-neutral-950 dark:text-white">
              {creation.title}
            </h1>
            <p className="mt-4 leading-7 text-neutral-600 dark:text-neutral-400">
              {creation.description || "Fan creation from the community."}
            </p>
            {creation.books && (
              <Link
                href={`/books/${creation.books.slug}`}
                className="mt-5 inline-flex rounded-2xl bg-neutral-950 px-4 py-2 text-sm font-semibold text-white dark:bg-white dark:text-neutral-950"
              >
                Related book: {creation.books.title_en}
              </Link>
            )}
          </section>
          <section className="rounded-[2rem] border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
            <h2 className="text-xl font-bold text-neutral-950 dark:text-white">
              Comments
            </h2>
            <div className="mt-4 space-y-3">
              {comments.length === 0 ? (
                <p className="text-sm text-neutral-500">No comments yet.</p>
              ) : (
                comments.map((comment) => (
                  <article
                    key={comment.id}
                    className="rounded-2xl bg-neutral-50 p-4 dark:bg-neutral-900"
                  >
                    <p className="text-sm leading-6 text-neutral-700 dark:text-neutral-300">
                      {comment.body}
                    </p>
                    <p className="mt-2 text-xs text-neutral-500">
                      {new Date(comment.created_at).toLocaleString()}
                    </p>
                  </article>
                ))
              )}
            </div>
          </section>
        </main>
        <aside className="space-y-6">
          <section className="rounded-[2rem] border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
            <p className="text-sm text-neutral-500">Likes</p>
            <p className="mt-2 text-3xl font-black text-neutral-950 dark:text-white">
              {creation.like_count.toLocaleString()}
            </p>
            <p className="mt-4 text-sm text-neutral-500">
              Reports are private and only visible to admins.
            </p>
          </section>
          <CreationInteractionPanel creationId={creation.id} />
        </aside>
      </div>
    </div>
  );
}
