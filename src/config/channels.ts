import { ChannelTheme, ScheduleConfig } from '../types';

export const CHANNEL_THEMES: Record<string, ChannelTheme> = {
  sitcoms: {
    name: 'Sitcoms',
    color: '#FF6B6B',
    icon: 'sitcom',
    genres: ['comedy', 'sitcom', 'family comedy'],
    description: 'Classic and modern sitcoms',
  },
  drama: {
    name: 'Drama',
    color: '#4ECDC4',
    icon: 'drama',
    genres: ['drama', 'thriller', 'mystery'],
    description: 'Gripping dramas and thrillers',
  },
  comedy: {
    name: 'Comedy',
    color: '#FFE66D',
    icon: 'comedy',
    genres: ['stand-up', 'comedy', 'humor'],
    description: 'Comedy specials and stand-up',
  },
  horror: {
    name: 'Horror',
    color: '#95E1D3',
    icon: 'horror',
    genres: ['horror', 'scary'],
    description: 'Spine-tingling horror content',
  },
  action: {
    name: 'Action',
    color: '#FF9FF3',
    icon: 'action',
    genres: ['action', 'adventure', 'sci-fi'],
    description: 'Action-packed adventures',
  },
  family: {
    name: 'Family',
    color: '#A8E6CF',
    icon: 'family',
    genres: ['family', 'kids', 'animation'],
    description: 'Family-friendly entertainment',
  },
  documentary: {
    name: 'Documentary',
    color: '#FFD3B6',
    icon: 'documentary',
    genres: ['documentary', 'educational'],
    description: 'Educational documentaries',
  },
  romance: {
    name: 'Romance',
    color: '#FFAAA5',
    icon: 'romance',
    genres: ['romance', 'romantic comedy'],
    description: 'Romantic films and shows',
  },
};

export const SCHEDULE_CONFIG: ScheduleConfig = {
  hoursPerChannel: 24,
  shuffleAlgorithm: 'smart',
  minEpisodeLength: 20, // minutes
  maxConsecutiveEpisodes: 3,
  primetime: {
    start: 20, // 8 PM
    end: 23, // 11 PM
  },
};

export const PLEX_CONFIG = {
  maxRetries: 3,
  retryDelay: 1000,
  timeout: 30000,
  cacheExpirySeconds: 3600,
};

export const APP_CONFIG = {
  maxChannels: parseInt(process.env.MAX_CHANNELS || '50'),
  scheduleHours: parseInt(process.env.SCHEDULE_HOURS || '24'),
  cacheDuration: parseInt(process.env.CACHE_DURATION || '3600'),
  apiPort: parseInt(process.env.PORT || '3000'),
  apiHost: process.env.HOST || '0.0.0.0',
  nodeEnv: process.env.NODE_ENV || 'development',
};
