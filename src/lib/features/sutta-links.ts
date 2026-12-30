import { normalizePassageRange } from "./passage";

const whitespacePattern = /\s+/g;

export function getSuttaHref(slug: string, hash = ""): string {
  const cleanHash = hash && !hash.startsWith("#") ? `#${hash}` : hash;
  return `/suttas/${slug.toLowerCase()}${cleanHash}`;
}

export function getLegacySuttaHref(url: URL, suttaPaths: Record<string, string>) {
  const slug = url.searchParams.get("q")?.replace(whitespacePattern, "").toLowerCase();
  if (!slug || !Object.hasOwn(suttaPaths, slug)) return;

  const params = new URLSearchParams(url.searchParams);
  params.delete("q");

  const search = params.size ? `?${params}` : "";
  return `${suttaPaths[slug]}${search}${normalizePassageRange(url.hash)}`;
}
