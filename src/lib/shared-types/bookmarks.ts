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
