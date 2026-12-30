export const feedbackHref =
  "https://docs.google.com/forms/d/1Ng8Csf9xYJ7UaYUyl3sGEyZ3aa2FJE_0GRS6zI6oIBM/edit";
export const supportHref = "https://www.hillsidehermitage.org/support-us/";
export const translationsEpubHref = "/downloads/Sutta_Translations.epub";
export const hillsideHermitageHref = "https://hillsidehermitage.org";
export const youtubeHref = "https://www.youtube.com/channel/UCKejmWAt_kNpRMq5gQEGAqw";
export const telegramHref = "https://t.me/s/HillsideHermitage";
export const githubHref = "https://github.com/bkhpanigha/hh-suttas";

export const suttasDataUrl = "/data/suttas-data.json";
export const offlineManifestUrl = "/data/offline-manifest.json";
export const serviceWorkerUrl = "/sw.js";

export function getSitePath(path: string) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return base + path;
}
