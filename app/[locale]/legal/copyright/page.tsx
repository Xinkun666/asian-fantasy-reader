import type { Metadata } from "next";
import { CopyrightReportForm } from "@/components/legal/CopyrightReportForm";

export const metadata: Metadata = {
  title: "Copyright / DMCA - Chinese Fantasy Reader",
  description: "Submit copyright concerns for Chinese Fantasy Reader.",
};

export default function CopyrightPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
        Legal
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-neutral-950 dark:text-white">
        Copyright / DMCA
      </h1>
      <p className="mt-4 max-w-3xl leading-7 text-neutral-600 dark:text-neutral-400">
        Use this form to report material on Chinese Fantasy Reader that you
        believe infringes copyright. Reader uploads are private user files;
        public reports usually concern book metadata, community creations, or
        public pages.
      </p>
      <CopyrightReportForm />
    </main>
  );
}
