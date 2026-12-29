import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { APIRoute } from "astro";
import { suttaCatalog } from "@lib/features/suttas";
import type { BookmarkCatalog } from "@lib/shared-types/bookmarks";
import type { SegmentMap } from "@lib/shared-types/suttas";

export const GET: APIRoute = () => {
  const catalog: BookmarkCatalog = Object.fromEntries(
    Object.entries(suttaCatalog).map(([slug, meta]) => {
      const translation = JSON.parse(
        readFileSync(resolve(meta.translation_path), "utf8"),
      ) as SegmentMap;
      const html = JSON.parse(readFileSync(resolve(meta.html_path), "utf8")) as SegmentMap;
      const root = JSON.parse(readFileSync(resolve(meta.root_path), "utf8")) as SegmentMap;
      const passages = Object.fromEntries(
        Object.keys(html).map((id) => [id, translation[id] ?? ""]),
      );
      const rootFallbacks = Object.fromEntries(
        Object.keys(html)
          .filter((id) => !translation[id]?.trim() && root[id])
          .map((id) => [id, root[id]]),
      );
      return [slug, { id: meta.id, title: meta.title, passages, rootFallbacks }];
    }),
  );

  return new Response(JSON.stringify(catalog), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
