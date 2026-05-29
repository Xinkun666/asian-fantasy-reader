"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";

export function MockCheckoutCompleteButton({
  sessionId,
}: {
  sessionId: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const complete = async () => {
    setBusy(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/credits/mock-checkout/${sessionId}/complete`,
        { method: "POST" }
      );
      const body = await response.json().catch(() => ({}));

      if (!response.ok) throw new Error(body.error ?? "Payment failed.");
      router.push(`/pricing/success?session=${sessionId}`);
      router.refresh();
    } catch (completeError) {
      setError(
        completeError instanceof Error
          ? completeError.message
          : "Payment failed."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <Button
        type="button"
        className="h-12 w-full rounded-2xl"
        disabled={busy}
        onClick={complete}
      >
        {busy ? "Completing..." : "Complete mock payment"}
      </Button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
