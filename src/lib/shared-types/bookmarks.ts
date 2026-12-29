import type { SegmentMap } from "./suttas";

export interface BookmarkData {
  bookmarks: Record<string, string[]>;
  detailsState?: Record<string, boolean>;
  passageSlugs?: Record<string, string>;
  updatedAt?: string;
}

export interface BookmarkLabelSubmission {
  label?: string;
  name: string;
  onError: (message: string) => void;
  onSaved: () => void;
}

export interface BookmarkSutta {
  id: string;
  title: string;
  passages: SegmentMap;
  rootFallbacks: SegmentMap;
}

export type BookmarkCatalog = Record<string, BookmarkSutta>;
