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

export const suttaBooks = {
  dn: "Dīgha Nikāya",
  mn: "Majjhima Nikāya",
  sn: "Saṃyutta Nikāya",
  an: "Aṅguttara Nikāya",
  kn: "Khuddaka Nikāya",
} as const;

export type SuttaBookCode = keyof typeof suttaBooks;

export interface SuttaPassage {
  id: string;
  english: string;
  pali: string;
}

export interface SuttaDataEntry {
  id: string;
  title: string;
  paliTitle: string;
  heading: string;
  book: SuttaBookCode;
  passages: SuttaPassage[];
  comments: { segment: string; text: string }[];
}

export type SuttasData = Record<string, SuttaDataEntry>;
