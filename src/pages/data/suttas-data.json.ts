import { fromHtml } from "hast-util-from-html";
import { toText } from "hast-util-to-text";
import { getCommentEntries, getSuttaBookCode, loadSutta, suttaCatalog } from "@lib/features/suttas";
import { renderMarkdown } from "@lib/markdown";
import type { SuttaContent, SuttaDataEntry, SuttasData } from "@lib/shared-types/suttas";

function plainText(html: string) {
  if (!html.includes("<") && !html.includes("&")) return html.trim();

  return toText(fromHtml(html, { fragment: true })).trim();
}

async function createSuttaDataEntry(content: SuttaContent): Promise<SuttaDataEntry> {
  const { slug, meta, html, translation, root } = content;

  const passages = Object.keys(html).map((id) => ({
    id,
    english: plainText(translation[id] ?? ""),
    pali: root[id]?.trim() ?? "",
  }));

  const comments = await Promise.all(
    getCommentEntries(content.comments).map(async ([segment, markdown]) => ({
      segment,
      text: plainText(await renderMarkdown(markdown)),
    })),
  );

  return {
    id: meta.id,
    title: meta.title,
    paliTitle: meta.pali_title,
    heading: meta.heading ?? "",
    book: getSuttaBookCode(slug),
    passages,
    comments,
  };
}

export async function GET() {
  const suttasData: SuttasData = {};

  for (const slug of Object.keys(suttaCatalog)) {
    const content = loadSutta(slug);
    if (!content) throw new Error(`Unknown sutta: ${slug}`);

    suttasData[slug] = await createSuttaDataEntry(content);
  }

  return Response.json(suttasData);
}
