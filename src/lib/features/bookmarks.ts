import type { BookmarkCatalog, BookmarkData } from "@lib/shared-types/bookmarks";

export const bookmarksStorageKey = "bookmarksData";
export const unlabelledBookmarkGroup = "unlabeled";
export const bookmarkLoadErrorMessage = "Failed to load bookmarks.";
export const bookmarkSaveErrorMessage = "Failed to save bookmarks.";

export interface BookmarkLabelOption {
  name: string;
  isSelected: boolean;
}

export interface BookmarkImportResult {
  data: BookmarkData;
  hasChanges: boolean;
  addedBookmarks: number;
  addedLabels: number;
  updatedBookmarks: number;
}

export interface BookmarkPassage {
  slug: string;
  id: string;
  title: string;
  text: string;
}

const passageIdPattern = /^[a-z0-9][a-z0-9.-]*:[a-z0-9.-]+$/i;
const suttaSlugPattern = /^[a-z0-9][a-z0-9.-]*$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPassageBookmark(value: unknown): value is string {
  if (typeof value !== "string") return false;

  const ids = value.split("_");
  return ids.length <= 2 && ids.every((id) => passageIdPattern.test(id));
}

export function emptyBookmarks(): BookmarkData {
  return { bookmarks: { [unlabelledBookmarkGroup]: [] }, detailsState: {}, passageSlugs: {} };
}

export function getBookmarkLabelOptions(
  data: BookmarkData,
  bookmark: string,
): BookmarkLabelOption[] {
  return Object.entries(data.bookmarks)
    .filter(([name]) => name !== unlabelledBookmarkGroup)
    .map(([name, passages]) => ({ name, isSelected: passages.includes(bookmark) }));
}

function updateUnlabelledBookmarks(data: BookmarkData) {
  const labelled = new Set(
    Object.entries(data.bookmarks)
      .filter(([label]) => label !== unlabelledBookmarkGroup)
      .flatMap(([, passages]) => passages),
  );

  data.bookmarks[unlabelledBookmarkGroup] = (data.bookmarks[unlabelledBookmarkGroup] ?? []).filter(
    (passage) => !labelled.has(passage),
  );
}

function parseBookmarks(value: unknown): BookmarkData | undefined {
  if (!isRecord(value) || !isRecord(value.bookmarks)) return;

  const groups = Object.entries(value.bookmarks);
  if (
    groups.some(
      ([label, passages]) =>
        !label.trim() || !Array.isArray(passages) || !passages.every(isPassageBookmark),
    )
  ) {
    return;
  }

  const bookmarks = Object.fromEntries(
    groups.map(([label, passages]) => [label, [...new Set(passages as string[])]]),
  );
  if (!Object.hasOwn(bookmarks, unlabelledBookmarkGroup)) bookmarks[unlabelledBookmarkGroup] = [];

  const detailsState = isRecord(value.detailsState)
    ? Object.fromEntries(
        Object.entries(value.detailsState).filter(
          (entry): entry is [string, boolean] => typeof entry[1] === "boolean",
        ),
      )
    : {};
  const passageSlugs = isRecord(value.passageSlugs)
    ? Object.fromEntries(
        Object.entries(value.passageSlugs).filter(
          (entry): entry is [string, string] =>
            isPassageBookmark(entry[0]) &&
            typeof entry[1] === "string" &&
            suttaSlugPattern.test(entry[1]),
        ),
      )
    : {};

  const data = {
    bookmarks,
    detailsState,
    passageSlugs,
    ...(typeof value.updatedAt === "string" ? { updatedAt: value.updatedAt } : {}),
  };

  updateUnlabelledBookmarks(data);
  return data;
}

export async function readBookmarkFile(file: File): Promise<BookmarkData | undefined> {
  let value: unknown;
  try {
    value = JSON.parse(await file.text());
  } catch {
    return undefined;
  }

  return parseBookmarks(value);
}

export function readBookmarks(): BookmarkData {
  const stored = localStorage.getItem(bookmarksStorageKey);
  if (stored === null) return emptyBookmarks();

  const data = parseBookmarks(JSON.parse(stored));
  if (!data) throw new Error("The saved bookmarks have an invalid format.");

  return data;
}

export function writeBookmarks(data: BookmarkData, updateTimestamp = true) {
  updateUnlabelledBookmarks(data);
  if (updateTimestamp) data.updatedAt = new Date().toISOString();
  localStorage.setItem(bookmarksStorageKey, JSON.stringify(data));
}

export function saveSelectedBookmark(
  passage: string,
  slug: string,
): "added" | "duplicate" | "error" {
  if (!isPassageBookmark(passage) || !suttaSlugPattern.test(slug)) return "error";

  try {
    const data = readBookmarks();
    if (Object.values(data.bookmarks).some((passages) => passages.includes(passage))) {
      return "duplicate";
    }

    data.bookmarks[unlabelledBookmarkGroup].push(passage);
    data.passageSlugs = { ...data.passageSlugs, [passage]: slug };
    writeBookmarks(data);
    return "added";
  } catch (error) {
    console.warn("Could not save the bookmark.", error);
    return "error";
  }
}

export function setBookmarkLabel(
  data: BookmarkData,
  label: string,
  bookmark: string,
  checked: boolean,
) {
  if (label === unlabelledBookmarkGroup || !Object.hasOwn(data.bookmarks, label)) return;

  if (checked) {
    if (!data.bookmarks[label].includes(bookmark)) data.bookmarks[label].push(bookmark);
    data.bookmarks[unlabelledBookmarkGroup] = data.bookmarks[unlabelledBookmarkGroup].filter(
      (entry) => entry !== bookmark,
    );
    return;
  }

  data.bookmarks[label] = data.bookmarks[label].filter((entry) => entry !== bookmark);
  const hasLabel = Object.entries(data.bookmarks).some(
    ([name, entries]) => name !== unlabelledBookmarkGroup && entries.includes(bookmark),
  );
  if (!hasLabel && !data.bookmarks[unlabelledBookmarkGroup].includes(bookmark)) {
    data.bookmarks[unlabelledBookmarkGroup].push(bookmark);
  }
}

export function removeBookmarkFromLabel(data: BookmarkData, label: string, bookmark: string) {
  data.bookmarks[label] = data.bookmarks[label].filter((entry) => entry !== bookmark);
}

export function createBookmarkLabel(data: BookmarkData, name: string) {
  if (Object.hasOwn(data.bookmarks, name)) return "That label already exists.";

  data.bookmarks = { ...data.bookmarks, [name]: [] };
  data.detailsState = { ...data.detailsState, [name]: true };
}

export function deleteBookmarkLabel(data: BookmarkData, label: string) {
  const passages = data.bookmarks[label];
  delete data.bookmarks[label];
  if (data.detailsState) delete data.detailsState[label];

  for (const passage of passages) {
    if (Object.values(data.bookmarks).some((entries) => entries.includes(passage))) continue;
    data.bookmarks[unlabelledBookmarkGroup].push(passage);
  }
}

export function renameBookmarkLabel(data: BookmarkData, label: string, name: string) {
  if (label === name) return;
  if (Object.hasOwn(data.bookmarks, name)) return "That label already exists.";

  data.bookmarks = Object.fromEntries(
    Object.entries(data.bookmarks).map(([key, passages]) => [key === label ? name : key, passages]),
  );
  if (data.detailsState && Object.hasOwn(data.detailsState, label)) {
    data.detailsState = { ...data.detailsState, [name]: data.detailsState[label] };
    delete data.detailsState[label];
  }
}

export function mergeBookmarks(
  current: BookmarkData,
  incoming: BookmarkData,
): BookmarkImportResult {
  const bookmarks = new Map(Object.entries(current.bookmarks));
  const existing = new Set(Object.values(current.bookmarks).flat());
  const added = new Set<string>();
  const updated = new Set<string>();
  let addedLabels = 0;

  for (const [label, passages] of Object.entries(incoming.bookmarks)) {
    const previous = bookmarks.get(label);
    if (previous === undefined) addedLabels++;

    const members = new Set(previous);
    for (const passage of passages) {
      if (members.has(passage)) continue;

      members.add(passage);
      if (!existing.has(passage)) added.add(passage);
      else if (label !== unlabelledBookmarkGroup) updated.add(passage);
    }

    bookmarks.set(label, [...members]);
  }

  return {
    data: {
      ...current,
      bookmarks: Object.fromEntries(bookmarks),
      passageSlugs: { ...incoming.passageSlugs, ...current.passageSlugs },
    },
    hasChanges: added.size > 0 || addedLabels > 0 || updated.size > 0,
    addedBookmarks: added.size,
    addedLabels,
    updatedBookmarks: updated.size,
  };
}

export function removeUnusedPassageSlugs(data: BookmarkData) {
  const used = new Set(Object.values(data.bookmarks).flat());
  data.passageSlugs = Object.fromEntries(
    Object.entries(data.passageSlugs ?? {}).filter(([passage]) => used.has(passage)),
  );
}

export function indexBookmarkPassages(catalog: BookmarkCatalog) {
  const index = new Map<string, string>();

  for (const [slug, sutta] of Object.entries(catalog)) {
    for (const id of Object.keys(sutta.passages)) index.set(id.toLowerCase(), slug);
  }

  return index;
}

export function getBookmarkPassage(
  bookmark: string,
  catalog: BookmarkCatalog,
  index: Map<string, string>,
): BookmarkPassage | undefined {
  const [first, last] = bookmark.toLowerCase().split("_");
  const slug = index.get(first);
  if (!slug) return;

  const sutta = catalog[slug];
  const passages = Object.entries(sutta.passages);
  const start = passages.findIndex(([id]) => id.toLowerCase() === first);
  const end = last ? passages.findIndex(([id]) => id.toLowerCase() === last) : start;
  if (start < 0 || end < start) return;

  const selected = passages.slice(start, end + 1);
  const translation = selected
    .map(([, passage]) => passage.trim())
    .filter(Boolean)
    .join(" ");
  const text =
    translation ||
    selected
      .map(([id]) => sutta.rootFallbacks?.[id]?.trim())
      .filter(Boolean)
      .join(" ");

  return { slug, id: sutta.id, title: sutta.title, text };
}
