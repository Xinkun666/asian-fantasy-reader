import { Search } from "lucide-react";

interface BookSearchBarProps {
  defaultValue?: string;
  placeholder: string;
}

export function BookSearchBar({
  defaultValue,
  placeholder,
}: BookSearchBarProps) {
  return (
    <label className="relative block flex-1">
      <span className="sr-only">Search books</span>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="h-12 w-full rounded-2xl border border-neutral-200 bg-white pl-11 pr-4 text-sm shadow-sm outline-none transition focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-800 dark:bg-neutral-950 dark:focus:border-white"
      />
    </label>
  );
}
