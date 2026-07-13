export interface Channel {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  genre: string;
  schedule: Program[];
  isCustom: boolean;
  createdAt: Date;
  updatedAt: Date;
  libraryId: number;
}

export interface Program {
  id: string;
  title: string;
  description: string;
  duration: number; // minutes
  startTime: Date;
  endTime: Date;
  rating: string;
  thumbnail: string;
  plexKey: string; // Plex file key for playback
  plexFile: string; // Full Plex file ID
  genres: string[];
  year?: number;
  summary?: string;
}

export interface PlexLibrary {
  key: string;
  title: string;
  type: 'movie' | 'show' | 'music';
  agent: string;
  scanner: string;
  content: string;
  enabled: number;
  thumb?: string;
  art?: string;
}

export interface PlexMediaItem {
  key: string;
  type: string;
  title: string;
  summary?: string;
  thumb?: string;
  art?: string;
  duration?: number;
  year?: number;
  rating?: string;
  genres?: PlexGenre[];
  media?: PlexMedia[];
}

export interface PlexGenre {
  tag: string;
}

export interface PlexMedia {
  id: string;
  videoResolution: string;
  videoCodec: string;
  audioCodec: string;
  bitrate: string;
  duration: number;
  part: Array<{
    id: string;
    key: string;
    size: string;
    duration: number;
    container: string;
  }>;
}

export interface ChannelTheme {
  name: string;
  color: string;
  icon: string;
  genres: string[];
  description: string;
}

export interface ScheduleConfig {
  hoursPerChannel: number;
  shuffleAlgorithm: 'weighted' | 'random' | 'newest-first' | 'smart';
  minEpisodeLength: number;
  maxConsecutiveEpisodes: number;
  primetime: { start: number; end: number };
}

export interface RokuDevice {
  ip: string;
  name: string;
  serialNumber: string;
  modelNumber: string;
  osVersion: string;
}
