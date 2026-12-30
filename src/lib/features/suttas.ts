import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import catalogData from "../../../python/generated/available_suttas.json";
import {
  suttaBooks,
  type SegmentMap,
  type SuttaBookCode,
  type SuttaCatalog,
  type SuttaContent,
  type SuttaMeta,
} from "@lib/shared-types/suttas";
import { getSuttaHref } from "./suttaLinks";

export const suttaCatalog = (catalogData as { available_suttas: SuttaCatalog }).available_suttas;
export const suttaPaths = Object.fromEntries(
  Object.keys(suttaCatalog).map((slug) => [slug, getSuttaHref(slug)]),
);

const recentSuttaMaxAgeDays = 30;
const recentSuttaMaxItems = 5;

function readJson<T>(relativePath: string): T {
  return JSON.parse(readFileSync(resolve(process.cwd(), relativePath), "utf8")) as T;
}

export function loadSutta(slug: string): SuttaContent | undefined {
  const normalizedSlug = slug.toLowerCase();
  const meta = suttaCatalog[normalizedSlug];
  if (!meta) return undefined;

  return {
    slug: normalizedSlug,
    meta,
    html: readJson<SegmentMap>(meta.html_path),
    root: readJson<SegmentMap>(meta.root_path),
    translation: readJson<SegmentMap>(meta.translation_path),
    comments: meta.comment_path ? readJson<SegmentMap>(meta.comment_path) : {},
  };
}

export function getSuttaBookCode(slug: string): SuttaBookCode {
  if (slug.startsWith("snp")) return "kn";
  if (slug.startsWith("dn")) return "dn";
  if (slug.startsWith("mn")) return "mn";
  if (slug.startsWith("sn")) return "sn";
  if (slug.startsWith("an")) return "an";
  return "kn";
}

export function getSuttaBookName(slug: string): string {
  return suttaBooks[getSuttaBookCode(slug)];
}

export function getSuttasByBook() {
  const suttasByBook = new Map<string, Array<[string, SuttaMeta]>>();

  for (const entry of Object.entries(suttaCatalog)) {
    const bookName = getSuttaBookName(entry[0]);
    const group = suttasByBook.get(bookName);

    if (group) group.push(entry);
    else suttasByBook.set(bookName, [entry]);
  }

  return [...suttasByBook.entries()];
}

function formatDaysAgo(days: number) {
  if (days === 0) return "today";
  if (days === 1) return "1 day ago";
  return `${days} days ago`;
}

export function getSuttaHistory() {
  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  const now = Date.now();
  const history = [];

  for (const [slug, sutta] of Object.entries(suttaCatalog)) {
    if (!sutta.date_added) continue;

    const addedAt = Date.parse(sutta.date_added);
    if (!Number.isFinite(addedAt) || addedAt > now) continue;

    const daysAgo = Math.floor((now - addedAt) / millisecondsPerDay);
    history.push({ slug, sutta, addedAt, daysAgo, label: `Added ${formatDaysAgo(daysAgo)}` });
  }

  return history.sort((a, b) => b.addedAt - a.addedAt);
}

export function getRecentSuttas(limit = recentSuttaMaxItems) {
  return getSuttaHistory()
    .filter(({ daysAgo }) => daysAgo <= recentSuttaMaxAgeDays)
    .slice(0, limit);
}

export function getCommentEntries(comments: SegmentMap) {
  return Object.entries(comments).filter(([, text]) => text.trim());
}

export async function getAllComments() {
  const records: Array<{
    slug: string;
    meta: SuttaMeta;
    comments: Array<[string, string]>;
  }> = [];

  for (const [slug, meta] of Object.entries(suttaCatalog)) {
    if (!meta.comment_path) continue;

    const comments = readJson<SegmentMap>(meta.comment_path);
    const nonEmptyComments = getCommentEntries(comments);
    if (nonEmptyComments.length) records.push({ slug, meta, comments: nonEmptyComments });
  }

  return records;
}
