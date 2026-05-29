import type { CreationWithMedia } from "@/lib/creations/types";

export function CreationMedia({ creation }: { creation: CreationWithMedia }) {
  if (!creation.mediaUrl) {
    return (
      <div className="grid aspect-video place-items-center rounded-2xl bg-neutral-100 text-sm text-neutral-500 dark:bg-neutral-900">
        Media unavailable
      </div>
    );
  }

  if (creation.media_type === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={creation.mediaUrl}
        alt={creation.title}
        className="aspect-video w-full rounded-2xl object-cover"
      />
    );
  }

  if (creation.media_type === "audio") {
    return (
      <div className="rounded-2xl bg-neutral-100 p-6 dark:bg-neutral-900">
        <audio className="w-full" src={creation.mediaUrl} controls />
      </div>
    );
  }

  return (
    <video
      className="aspect-video w-full rounded-2xl bg-black object-contain"
      src={creation.mediaUrl}
      controls
    />
  );
}
