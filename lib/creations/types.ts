import type { CreationMediaType } from "./constants";

export type CreationStatus = "pending" | "approved" | "rejected";

export interface CreationRecord {
  id: string;
  user_id: string;
  book_id: string | null;
  title: string;
  description: string;
  media_type: CreationMediaType;
  media_path: string;
  tags: string[];
  status: CreationStatus;
  rejection_reason: string;
  like_count: number;
  comment_count: number;
  report_count: number;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
  books?: {
    slug: string;
    title_en: string;
    title_zh: string;
  } | null;
}

export interface CreationWithMedia extends CreationRecord {
  mediaUrl: string | null;
}

export interface CreationComment {
  id: string;
  creation_id: string;
  user_id: string;
  body: string;
  status: "visible" | "hidden";
  created_at: string;
  updated_at: string;
}
