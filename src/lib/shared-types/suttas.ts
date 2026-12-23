export interface SuttaMeta {
  id: string;
  title: string;
  pali_title: string;
  html_path: string;
  root_path: string;
  translation_path: string;
  comment_path?: string | null;
  date_added?: string | null;
  heading?: string;
  description?: string;
  author?: string;
}

export type SuttaCatalog = Record<string, SuttaMeta>;
export type SegmentMap = Record<string, string>;

export interface SuttaContent {
  slug: string;
  meta: SuttaMeta;
  html: SegmentMap;
  root: SegmentMap;
  translation: SegmentMap;
  comments: SegmentMap;
}
