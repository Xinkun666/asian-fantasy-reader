export const CREATION_BUCKET = "creation_uploads";

export const CREATION_MEDIA_LIMITS = {
  image: 10 * 1024 * 1024,
  audio: 30 * 1024 * 1024,
  video: 100 * 1024 * 1024,
} as const;

export const CREATION_ALLOWED_MIME_TYPES = {
  "image/jpeg": "image",
  "image/png": "image",
  "image/webp": "image",
  "image/gif": "image",
  "audio/mpeg": "audio",
  "audio/wav": "audio",
  "audio/mp4": "audio",
  "video/mp4": "video",
  "video/webm": "video",
  "video/quicktime": "video",
} as const;

export type CreationMediaType =
  (typeof CREATION_ALLOWED_MIME_TYPES)[keyof typeof CREATION_ALLOWED_MIME_TYPES];

export function getCreationMediaType(mimeType: string) {
  return CREATION_ALLOWED_MIME_TYPES[
    mimeType as keyof typeof CREATION_ALLOWED_MIME_TYPES
  ];
}
