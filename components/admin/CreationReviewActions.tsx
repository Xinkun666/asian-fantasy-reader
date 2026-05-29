"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";

export function CreationReviewActions({ creationId }: { creationId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [reason, setReason] = useState("Does not meet community guidelines.");
  const [error, setError] = useState<string | null>(null);

  const act = async (action: "approve" | "reject") => {
    setBusy(action);
    setError(null);

    try {
      const response = await fetch(
        `/api/admin/creations/${creationId}/${action}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: action === "reject" ? JSON.stringify({ reason }) : undefined,
        }
      );
      const body = await response.json().catch(() => ({}));

      if (!response.ok) throw new Error(body.error ?? "Review failed.");
      router.refresh();
    } catch (reviewError) {
      setError(
        reviewError instanceof Error ? reviewError.message : "Review failed."
      );
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mt-4 space-y-3">
      <input
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        className="h-10 w-full rounded-md border border-neutral-200 bg-white px-3 text-sm dark:border-neutral-800 dark:bg-neutral-950"
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          disabled={Boolean(busy)}
          onClick={() => act("approve")}
        >
          {busy === "approve" ? "Approving..." : "Approve"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={Boolean(busy)}
          onClick={() => act("reject")}
        >
          {busy === "reject" ? "Rejecting..." : "Reject"}
        </Button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
