import { Button } from "@/components/ui/Button";
import { BOOK_SORTS, BOOK_STATUSES } from "@/lib/books/constants";
import { BookSearchBar } from "./BookSearchBar";

interface BookFilterPanelProps {
  genres: string[];
  q?: string;
  genre?: string;
  status?: string;
  sort?: string;
  labels: {
    searchPlaceholder: string;
    allGenres: string;
    allStatuses: string;
    sortLabel: string;
    apply: string;
  };
}

export function BookFilterPanel({
  genres,
  q,
  genre,
  status,
  sort,
  labels,
}: BookFilterPanelProps) {
  return (
    <form className="rounded-3xl border border-neutral-200 bg-white/85 p-4 shadow-sm backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/85">
      <div className="grid gap-3 lg:grid-cols-[1fr_180px_180px_180px_auto]">
        <BookSearchBar
          defaultValue={q}
          placeholder={labels.searchPlaceholder}
        />
        <select
          name="genre"
          defaultValue={genre ?? ""}
          className="h-12 rounded-2xl border border-neutral-200 bg-white px-4 text-sm shadow-sm outline-none dark:border-neutral-800 dark:bg-neutral-950"
        >
          <option value="">{labels.allGenres}</option>
          {genres.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          name="status"
          defaultValue={status ?? ""}
          className="h-12 rounded-2xl border border-neutral-200 bg-white px-4 text-sm shadow-sm outline-none dark:border-neutral-800 dark:bg-neutral-950"
        >
          <option value="">{labels.allStatuses}</option>
          {BOOK_STATUSES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          name="sort"
          defaultValue={sort ?? "popular"}
          aria-label={labels.sortLabel}
          className="h-12 rounded-2xl border border-neutral-200 bg-white px-4 text-sm shadow-sm outline-none dark:border-neutral-800 dark:bg-neutral-950"
        >
          {BOOK_SORTS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <Button type="submit" className="h-12 rounded-2xl px-6">
          {labels.apply}
        </Button>
      </div>
    </form>
  );
}
