import { CalendarDays, FileArchive, FileText } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { ReaderProject } from "@/lib/reader/types";

interface ReaderProjectCardProps {
  project: ReaderProject;
  labels: {
    chapters: string;
    characters: string;
  };
}

export function ReaderProjectCard({ project, labels }: ReaderProjectCardProps) {
  const totalChars = project.total_chars || project.char_count || 0;
  const progress = totalChars
    ? Math.min(
        Math.round(((project.translated_chars || 0) / totalChars) * 100),
        100
      )
    : 0;
  const FileIcon = project.file_type === "epub" ? FileArchive : FileText;

  return (
    <Link
      href={`/reader/${project.id}`}
      className="group block rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-neutral-900 hover:shadow-xl dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-white"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
          <FileIcon className="h-5 w-5" />
        </div>
        <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-semibold capitalize text-neutral-600 dark:bg-neutral-900 dark:text-neutral-300">
          {project.status}
        </span>
      </div>
      <h3 className="mt-5 line-clamp-2 text-xl font-bold text-neutral-950 group-hover:text-amber-800 dark:text-white dark:group-hover:text-amber-200">
        {project.title}
      </h3>
      <p className="mt-2 line-clamp-1 text-sm text-neutral-500 dark:text-neutral-400">
        {project.original_filename}
      </p>
      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-2xl bg-neutral-50 p-3 dark:bg-neutral-900">
          <p className="text-xs text-neutral-500">{labels.chapters}</p>
          <p className="mt-1 font-semibold text-neutral-950 dark:text-white">
            {project.chapter_count.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl bg-neutral-50 p-3 dark:bg-neutral-900">
          <p className="text-xs text-neutral-500">{labels.characters}</p>
          <p className="mt-1 font-semibold text-neutral-950 dark:text-white">
            {project.char_count.toLocaleString()}
          </p>
        </div>
      </div>
      <div className="mt-5 h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="mt-5 flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
        <CalendarDays className="h-3.5 w-3.5" />
        {new Date(project.created_at).toLocaleDateString()}
      </div>
    </Link>
  );
}
