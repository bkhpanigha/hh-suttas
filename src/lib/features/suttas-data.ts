import { getSitePath, offlineManifestUrl, suttasDataUrl } from "@lib/links";
import type { SuttasData } from "@lib/shared-types/suttas";

const suttasDataPath = getSitePath(suttasDataUrl);
const hashHeader = "X-Suttas-SHA256";
let suttasDataPromise: Promise<SuttasData> | undefined;

async function openSuttasDataCache() {
  if (!import.meta.env.PROD || !("caches" in globalThis)) return;

  try {
    return await caches.open("hh-suttas-data");
  } catch {
    return;
  }
}

async function getPublishedHash() {
  const response = await fetch(getSitePath(offlineManifestUrl), { cache: "no-cache" });
  if (!response.ok) return;

  const { assets }: { assets: { url: string; sha256: string }[] } = await response.json();
  return assets.find(({ url }) => url === suttasDataPath)?.sha256;
}

async function calculateHash(bytes: ArrayBuffer) {
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function downloadSuttasData(cache?: Cache, expectedHash?: string): Promise<SuttasData> {
  const response = await fetch(suttasDataPath, { cache: "no-cache" });
  if (!response.ok) throw new Error("Could not load sutta data.");
  if (!cache) return response.json();

  const bytes = await response.arrayBuffer();
  const hash = await calculateHash(bytes);
  if (expectedHash && hash !== expectedHash) {
    throw new Error("Downloaded sutta data does not match the manifest.");
  }

  const data: SuttasData = JSON.parse(new TextDecoder().decode(bytes));
  const entry = new Response(bytes, {
    headers: { "Content-Type": "application/json", [hashHeader]: hash },
  });

  await cache.put(suttasDataPath, entry).catch((error) => {
    console.warn("Could not cache sutta data.", error);
  });

  return data;
}

async function readSuttasData(): Promise<SuttasData> {
  const cache = await openSuttasDataCache();
  const cached = await cache?.match(suttasDataPath).catch(() => undefined);
  if (!cached) return downloadSuttasData(cache);

  const hash = await getPublishedHash().catch(() => undefined);
  if (!hash || hash === cached.headers.get(hashHeader)) return cached.json();

  try {
    return await downloadSuttasData(cache, hash);
  } catch {
    return cached.json();
  }
}

export function loadSuttasData() {
  suttasDataPromise ??= readSuttasData().catch((error: unknown) => {
    suttasDataPromise = undefined;
    throw error;
  });

  return suttasDataPromise;
}
