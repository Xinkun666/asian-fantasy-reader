import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  pageCount: number;
  pathname: string;
  searchParams?: Record<string, string | undefined>;
}

function hrefFor(
  pathname: string,
  searchParams: Record<string, string | undefined>,
  page: number
) {
  const params = new URLSearchParams();

  Object.entries(searchParams).forEach(([key, value]) => {
    if (value && !(key === "page" && page === 1)) {
      params.set(key, value);
    }
  });

  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function Pagination({
  page,
  pageCount,
  pathname,
  searchParams = {},
}: PaginationProps) {
  if (pageCount <= 1) return null;

  const pages = Array.from(
    { length: pageCount },
    (_, index) => index + 1
  ).filter(
    (item) => item === 1 || item === pageCount || Math.abs(item - page) <= 1
  );

  return (
    <nav
      className="flex flex-wrap items-center justify-center gap-2"
      aria-label="Pagination"
    >
      <Link
        href={hrefFor(pathname, searchParams, Math.max(page - 1, 1))}
        className={cn(
          "rounded-full border border-neutral-200 px-4 py-2 text-sm font-medium transition hover:border-neutral-900 dark:border-neutral-800 dark:hover:border-white",
          page === 1 && "pointer-events-none opacity-40"
        )}
      >
        Previous
      </Link>
      {pages.map((item, index) => {
        const previous = pages[index - 1];
        const showGap = previous && item - previous > 1;
        return (
          <span key={item} className="flex items-center gap-2">
            {showGap && <span className="text-neutral-400">...</span>}
            <Link
              href={hrefFor(pathname, searchParams, item)}
              className={cn(
                "grid h-10 w-10 place-items-center rounded-full border border-neutral-200 text-sm font-medium transition hover:border-neutral-900 dark:border-neutral-800 dark:hover:border-white",
                item === page &&
                  "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
              )}
            >
              {item}
            </Link>
          </span>
        );
      })}
      <Link
        href={hrefFor(pathname, searchParams, Math.min(page + 1, pageCount))}
        className={cn(
          "rounded-full border border-neutral-200 px-4 py-2 text-sm font-medium transition hover:border-neutral-900 dark:border-neutral-800 dark:hover:border-white",
          page === pageCount && "pointer-events-none opacity-40"
        )}
      >
        Next
      </Link>
    </nav>
  );
}
