import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import catalogData from "../../../python/generated/available_suttas.json";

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

export const suttaCatalog = (catalogData as { available_suttas: SuttaCatalog }).available_suttas;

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

export function getSuttaHref(slug: string, hash = ""): string {
  const cleanHash = hash && !hash.startsWith("#") ? `#${hash}` : hash;
  return `/suttas/${slug.toLowerCase()}${cleanHash}`;
}

export function getCollectionName(slug: string): string {
  if (slug.startsWith("snp")) return "Khuddaka Nikāya";
  if (slug.startsWith("dn")) return "Dīgha Nikāya";
  if (slug.startsWith("mn")) return "Majjhima Nikāya";
  if (slug.startsWith("sn")) return "Saṃyutta Nikāya";
  if (slug.startsWith("an")) return "Aṅguttara Nikāya";
  return "Khuddaka Nikāya";
}

export function getGroupedSuttas() {
  const groups = new Map<string, Array<[string, SuttaMeta]>>();

  for (const entry of Object.entries(suttaCatalog)) {
    const name = getCollectionName(entry[0]);
    const group = groups.get(name);

    if (group) group.push(entry);
    else groups.set(name, [entry]);
  }

  return [...groups.entries()];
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

export async function getAllComments() {
  const records: Array<{
    slug: string;
    meta: SuttaMeta;
    comments: Array<[string, string]>;
  }> = [];

  for (const [slug, meta] of Object.entries(suttaCatalog)) {
    if (!meta.comment_path) continue;

    const comments = readJson<SegmentMap>(meta.comment_path);
    const nonEmptyComments = Object.entries(comments).filter(([, value]) => value.trim());
    if (nonEmptyComments.length) records.push({ slug, meta, comments: nonEmptyComments });
  }

  return records;
}
