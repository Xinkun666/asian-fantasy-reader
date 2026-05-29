"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";

export function AdminCreditAdjustForm() {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("Manual admin adjustment");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setMessage(null);

    try {
      const response = await fetch("/api/admin/credits/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, amount: Number(amount), description }),
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok) throw new Error(body.error ?? "Adjustment failed.");

      setMessage("Credit adjustment saved.");
      setUserId("");
      setAmount("");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Adjustment failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950"
    >
      <h2 className="text-xl font-bold text-neutral-950 dark:text-white">
        Manual adjustment
      </h2>
      <div className="mt-5 grid gap-4 md:grid-cols-[1fr_180px]">
        <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
          User ID
          <input
            value={userId}
            onChange={(event) => setUserId(event.target.value)}
            required
            className="mt-1 w-full rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
          />
        </label>
        <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
          Amount
          <input
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
            type="number"
            className="mt-1 w-full rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
          />
        </label>
      </div>
      <label className="mt-4 block text-sm font-semibold text-neutral-700 dark:text-neutral-300">
        Description
        <input
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="mt-1 w-full rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
        />
      </label>
      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Positive adds credits; negative removes credits.
        </p>
        <Button type="submit" disabled={busy}>
          {busy ? "Saving..." : "Adjust"}
        </Button>
      </div>
      {message && (
        <p className="mt-3 text-sm text-amber-700 dark:text-amber-300">
          {message}
        </p>
      )}
    </form>
  );
}
