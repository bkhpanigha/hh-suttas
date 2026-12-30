import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, posix, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
// Astro loads integrations before the project's import aliases are available.
import { offlineManifestUrl, suttasDataUrl } from "../lib/links";

function sha256(content: string | Buffer) {
  return createHash("sha256").update(content).digest("hex");
}

function getOfflinePath(path: string) {
  if (path === "/404.html") return;
  if (path === "/index.html") return "/";
  if (path.endsWith(".html")) return path.slice(0, -".html".length);

  if (path.startsWith("/_astro/")) return path;
  if (path === suttasDataUrl || path === "/assets/images/favicon.jpg") return path;
}

async function getOfflineAssets(root: string, base: string) {
  const entries = await readdir(root, { recursive: true, withFileTypes: true });
  const paths = entries
    .filter((entry) => entry.isFile())
    .map((entry) => relative(root, join(entry.parentPath, entry.name)).split(sep).join("/"))
    .sort();

  const assets = [];
  for (const path of paths) {
    const offlinePath = getOfflinePath("/" + path);
    if (!offlinePath) continue;

    const content = await readFile(join(root, path));
    assets.push({
      url: posix.join(base, offlinePath),
      sha256: sha256(content),
      size: content.length,
    });
  }

  return assets;
}

export default function offlineManifest(): AstroIntegration {
  let base = "/";

  return {
    name: "offline-manifest",
    hooks: {
      "astro:config:done"({ config }) {
        base = config.base;
      },
      async "astro:build:done"({ dir, logger }) {
        const root = fileURLToPath(dir);
        const assets = await getOfflineAssets(root, base);
        const version = sha256(JSON.stringify(assets)).slice(0, 20);

        await writeFile(join(root, offlineManifestUrl), JSON.stringify({ version, assets }));
        logger.info(`Generated ${offlineManifestUrl} with ${assets.length} files.`);
      },
    },
  };
}
