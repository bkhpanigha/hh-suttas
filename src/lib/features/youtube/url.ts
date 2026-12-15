const youtubeHostPattern = /(^|\.)youtube\.com$|(^|\.)youtu\.be$/i;
const channelHandlePattern = /^\/(@[^/]+)/;
const channelPathPattern = /^\/(?:channel|c|user)\/([^/]+)/;
const embeddedVideoIdPattern = /\/(?:embed|shorts)\/([^/]+)/;

export function isYouTubeUrl(url: URL) {
  return youtubeHostPattern.test(url.hostname);
}

export function getYouTubeVideoId(url: URL) {
  if (url.hostname.endsWith("youtu.be")) return url.pathname.slice(1);
  return url.searchParams.get("v") ?? url.pathname.match(embeddedVideoIdPattern)?.[1];
}

export function getYouTubeChannelTitle(url: URL) {
  const handle = url.pathname.match(channelHandlePattern)?.[1];
  return handle ?? url.pathname.match(channelPathPattern)?.[1] ?? null;
}
