import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { getLegacySuttaHref } from "@lib/features/sutta-links";
import { suttaPaths } from "@lib/features/suttas";

const legacySuttaLinkPattern =
  /(?<=^|[\s("'<])(?:https?:\/\/suttas\.hillsidehermitage\.org)?\/?\?(?:[^\s)"'<>]|[ \t]+(?=\d))+/gi;

export const centeredVersePattern = /-:-([\s\S]*?)-:-/g;

const processor = await createMarkdownProcessor({ syntaxHighlight: false });

export function rewriteLegacySuttaLinks(markdown: string) {
  return markdown.replace(legacySuttaLinkPattern, (href) => {
    const url = new URL(href.replaceAll("&amp;", "&"), import.meta.env.SITE);
    return getLegacySuttaHref(url, suttaPaths) ?? href;
  });
}

export async function renderMarkdown(markdown: string) {
  const { code } = await processor.render(rewriteLegacySuttaLinks(markdown));
  return code;
}
