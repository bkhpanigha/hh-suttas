import videosData from "../../../../python/generated/available_videos.json";
import playlistsData from "../../../../python/generated/available_playlists.json";

import { getYouTubeVideoId } from "./url";

const youtubeLinkPattern = /https?:\/\/(?:(?:(?:www|m)\.)?youtube\.com|youtu\.be)\/[^\s"'<>)]*/gi;
const encodedAmpersandPattern = /&amp;/gi;
const trailingLinkPunctuationPattern = /[.,!?]+$/;

interface VideoInfo {
  title: string;
  duration: string;
  thumbnails: Record<string, string>;
}

interface PlaylistInfo {
  name: string;
  video_count: number;
}

export interface VideoPreview {
  title: string;
  channel: string;
  duration: string;
  thumbnail: string;
}

export interface PlaylistPreview {
  title: string;
  channel: string;
  videoCount: number;
}

export interface YoutubePreviews {
  videos: Record<string, VideoPreview>;
  playlists: Record<string, PlaylistPreview>;
}

const videoCatalog = (
  videosData as {
    available_videos: Record<string, Record<string, VideoInfo>>;
  }
).available_videos;

const playlistCatalog = (
  playlistsData as {
    available_playlists: Record<string, Record<string, PlaylistInfo>>;
  }
).available_playlists;

function collectLinkedIds(values: string[]) {
  const videoIds = new Set<string>();
  const playlistIds = new Set<string>();

  for (const value of values) {
    for (const match of value.matchAll(youtubeLinkPattern)) {
      const rawUrl = match[0]
        .replace(encodedAmpersandPattern, "&")
        .replace(trailingLinkPunctuationPattern, "");
      let url: URL;
      try {
        url = new URL(rawUrl);
      } catch {
        continue;
      }

      const playlistId = url.searchParams.get("list");
      if (playlistId) {
        playlistIds.add(playlistId);
        continue;
      }

      const videoId = getYouTubeVideoId(url);
      if (videoId) videoIds.add(videoId);
    }
  }

  return { videoIds, playlistIds };
}

export function getYoutubePreviews(values: string[]): YoutubePreviews {
  const { videoIds, playlistIds } = collectLinkedIds(values);
  const videos: YoutubePreviews["videos"] = {};
  const playlists: YoutubePreviews["playlists"] = {};

  for (const [channel, channelVideos] of Object.entries(videoCatalog)) {
    for (const [id, info] of Object.entries(channelVideos)) {
      if (!videoIds.has(id)) continue;

      const thumbnail = info.thumbnails.maxresdefault ?? info.thumbnails.hqdefault;
      if (!thumbnail) continue;

      videos[id] = {
        title: info.title,
        channel,
        duration: info.duration,
        thumbnail,
      };
    }
  }

  for (const [channel, channelPlaylists] of Object.entries(playlistCatalog)) {
    for (const [id, info] of Object.entries(channelPlaylists)) {
      if (!playlistIds.has(id)) continue;

      playlists[id] = {
        title: info.name,
        channel,
        videoCount: info.video_count,
      };
    }
  }

  return { videos, playlists };
}

export function getSuttaYoutubePreviews(content: {
  html: Record<string, string>;
  translation: Record<string, string>;
  comments: Record<string, string>;
}): YoutubePreviews {
  return getYoutubePreviews([
    ...Object.values(content.html),
    ...Object.values(content.translation),
    ...Object.values(content.comments),
  ]);
}
