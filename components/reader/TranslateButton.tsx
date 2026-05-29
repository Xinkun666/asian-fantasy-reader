"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";

interface TranslateButtonProps {
  chapterId: string;
  label: string;
  busyLabel: string;
}

export function TranslateButton({
  chapterId,
  label,
  busyLabel,
}: TranslateButtonProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const translate = async () => {
    setBusy(true);
    setError(null);

    try {
      const response = await fetch("/api/ai/translate-chapter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapterId }),
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok) throw new Error(body.error ?? "Translation failed.");

      router.refresh();
    } catch (translateError) {
      setError(
        translateError instanceof Error
          ? translateError.message
          : "Translation failed."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <Button onClick={translate} disabled={busy} className="rounded-2xl">
        {busy ? busyLabel : label}
      </Button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
