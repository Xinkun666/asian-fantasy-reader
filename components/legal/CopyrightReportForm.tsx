"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function CopyrightReportForm() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    setError(null);

    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());

    try {
      const response = await fetch("/api/legal/copyright-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          goodFaith: form.get("goodFaith") === "on",
        }),
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok)
        throw new Error(body.error ?? "Unable to submit report.");
      event.currentTarget.reset();
      setMessage(
        "Report submitted. The admin team can review it in the console."
      );
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to submit report."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="mt-8 space-y-4 rounded-[2rem] border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Input name="reporterName" label="Your name" required />
        <Input name="reporterEmail" label="Email" type="email" required />
        <Input name="rightsHolder" label="Rights holder" required />
        <Input name="workTitle" label="Original work title" required />
      </div>
      <Input
        name="infringingUrl"
        label="URL on this site"
        type="url"
        required
      />
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
          Description
        </label>
        <textarea
          name="description"
          required
          rows={6}
          className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm shadow-sm outline-none dark:border-neutral-800 dark:bg-neutral-950"
          placeholder="Describe the copyrighted work, the allegedly infringing material, and how we can verify ownership."
        />
      </div>
      <label className="flex gap-3 text-sm text-neutral-600 dark:text-neutral-400">
        <input name="goodFaith" type="checkbox" required className="mt-1" />I
        believe in good faith that the disputed use is not authorized by the
        copyright owner, its agent, or the law.
      </label>
      <Button type="submit" disabled={busy} className="rounded-2xl">
        {busy ? "Submitting..." : "Submit copyright report"}
      </Button>
      {message && <p className="text-sm text-emerald-700">{message}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
