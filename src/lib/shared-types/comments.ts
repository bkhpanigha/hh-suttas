import type { SuttaMeta } from "@lib/features/suttas";

export interface RenderedComment {
  segment: string;
  html: string;
}

export interface CommentRecord {
  slug: string;
  meta: SuttaMeta;
  comments: RenderedComment[];
}
