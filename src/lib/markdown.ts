import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { normalizePassageRange } from "./features/passage";

const absoluteLegacySuttaLinkPattern =
  /https?:\/\/suttas\.hillsidehermitage\.org\/\?q=([a-z0-9.-]+)(#[^\s)"']*)?/gi;
const relativeLegacySuttaLinkPattern = /(?<![^\s(\x22\x27<])\/?\?q=([a-z0-9.-]+)(#[^\s)"']*)?/gi;
export const centeredVersePattern = /-:-([\s\S]*?)-:-/g;

const processor = await createMarkdownProcessor({ syntaxHighlight: false });

export function rewriteLegacySuttaLinks(markdown: string) {
  return markdown
    .replace(
      absoluteLegacySuttaLinkPattern,
      (_match, slug: string, hash = "") =>
        `/suttas/${slug.toLowerCase()}${normalizePassageRange(hash)}`,
    )
    .replace(
      relativeLegacySuttaLinkPattern,
      (_match, slug: string, hash = "") =>
        `/suttas/${slug.toLowerCase()}${normalizePassageRange(hash)}`,
    );
}

export async function renderMarkdown(markdown: string) {
  const { code } = await processor.render(rewriteLegacySuttaLinks(markdown));
  return code;
}
