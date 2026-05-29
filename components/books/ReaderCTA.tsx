import { ArrowRight, UploadCloud } from "lucide-react";
import { Link } from "@/i18n/navigation";

interface ReaderCTAProps {
  title: string;
  description: string;
  cta: string;
}

export function ReaderCTA({ title, description, cta }: ReaderCTAProps) {
  return (
    <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-neutral-950 via-stone-900 to-amber-950 p-6 text-white shadow-xl">
      <div className="grid gap-5 sm:grid-cols-[auto_1fr_auto] sm:items-center">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10 text-amber-100">
          <UploadCloud className="h-7 w-7" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">{title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-300">
            {description}
          </p>
        </div>
        <Link
          href="/reader"
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-amber-100"
        >
          {cta} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
