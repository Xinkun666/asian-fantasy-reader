"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";

export function CreationInteractionPanel({
  creationId,
}: {
  creationId: string;
}) {
  const router = useRouter();
  const [comment, setComment] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState(
    "Copyright or ownership concern"
  );
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const request = async (url: string, options: RequestInit = {}) => {
    setBusy(url);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch(url, options);
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error ?? "Action failed.");
      router.refresh();
      return body;
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Action failed."
      );
      return null;
    } finally {
      setBusy(null);
    }
  };

  const addComment = async () => {
    if (!comment.trim()) return;
    const result = await request(`/api/creations/${creationId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: comment }),
    });
    if (result) setComment("");
  };

  const report = async () => {
    const result = await request(`/api/creations/${creationId}/reports`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: reportReason }),
    });
    if (result) {
      setReportOpen(false);
      setMessage("Report submitted for admin review.");
    }
  };

  return (
    <section className="rounded-[2rem] border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <h2 className="text-xl font-bold text-neutral-950 dark:text-white">
        Community actions
      </h2>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={Boolean(busy)}
          onClick={() =>
            request(`/api/creations/${creationId}/like`, { method: "POST" })
          }
        >
          Like
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={Boolean(busy)}
          onClick={() =>
            request(`/api/creations/${creationId}/like`, { method: "DELETE" })
          }
        >
          Unlike
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setReportOpen((value) => !value)}
        >
          Report
        </Button>
      </div>
      <div className="mt-5 space-y-3">
        <textarea
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={4}
          placeholder="Add a comment..."
          className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm shadow-sm outline-none dark:border-neutral-800 dark:bg-neutral-950"
        />
        <Button type="button" disabled={Boolean(busy)} onClick={addComment}>
          Post comment
        </Button>
      </div>
      {reportOpen && (
        <div className="mt-5 space-y-3 rounded-2xl bg-neutral-50 p-4 dark:bg-neutral-900">
          <input
            value={reportReason}
            onChange={(event) => setReportReason(event.target.value)}
            className="h-10 w-full rounded-md border border-neutral-200 bg-white px-3 text-sm dark:border-neutral-800 dark:bg-neutral-950"
          />
          <Button type="button" disabled={Boolean(busy)} onClick={report}>
            Submit report
          </Button>
        </div>
      )}
      {message && <p className="mt-3 text-sm text-emerald-700">{message}</p>}
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </section>
  );
}
