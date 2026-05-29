import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white p-8 dark:bg-neutral-950">
      <h1 className="text-4xl font-bold text-neutral-900 dark:text-white">
        404
      </h1>
      <p className="text-lg text-neutral-500 dark:text-neutral-400">
        Page not found
      </p>
      <Link
        href="/"
        className="text-sm font-medium text-neutral-900 underline dark:text-white"
      >
        Go Home
      </Link>
    </div>
  );
}
