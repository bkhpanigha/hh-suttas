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
