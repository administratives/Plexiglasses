import axios, { AxiosInstance } from 'axios';
import { PlexLibrary, PlexMediaItem, Program } from '../types';
import { PLEX_CONFIG } from '../config/channels';

export class PlexService {
  private client: AxiosInstance;
  private serverUrl: string;
  private token: string;
  private cache: Map<string, { data: any; timestamp: number }>;

  constructor(serverUrl: string, token: string) {
    this.serverUrl = serverUrl;
    this.token = token;
    this.cache = new Map();

    this.client = axios.create({
      baseURL: serverUrl,
      headers: {
        'X-Plex-Token': token,
        'Accept': 'application/json',
      },
      timeout: PLEX_CONFIG.timeout,
    });
  }

  /**
   * Get all available libraries from Plex server
   */
  async getLibraries(): Promise<PlexLibrary[]> {
    const cacheKey = 'libraries';
    if (this.isCached(cacheKey)) {
      return this.getCache(cacheKey);
    }

    try {
      const response = await this.client.get('/library/sections');
      const libraries = response.data.MediaContainer.Directory.map(
        (lib: any) => ({
          key: lib.key,
          title: lib.title,
          type: lib.type,
          agent: lib.agent,
          scanner: lib.scanner,
          content: lib.content,
          enabled: lib.enabled,
          thumb: lib.thumb,
          art: lib.art,
        })
      );

      this.setCache(cacheKey, libraries);
      return libraries;
    } catch (error) {
      console.error('Failed to fetch libraries:', error);
      throw new Error('Unable to fetch Plex libraries');
    }
  }

  /**
   * Get all items from a specific library
   */
  async getLibraryItems(libraryKey: string): Promise<PlexMediaItem[]> {
    const cacheKey = `library:${libraryKey}`;
    if (this.isCached(cacheKey)) {
      return this.getCache(cacheKey);
    }

    try {
      const response = await this.client.get(
        `/library/sections/${libraryKey}/all`,
        {
          params: {
            sort: 'addedAt:desc',
            limit: 500,
          },
        }
      );

      const items = response.data.MediaContainer.Metadata.map((item: any) =>
        this.parseMediaItem(item)
      );

      this.setCache(cacheKey, items);
      return items;
    } catch (error) {
      console.error(`Failed to fetch library items for ${libraryKey}:`, error);
      throw new Error(`Unable to fetch library ${libraryKey}`);
    }
  }

  /**
   * Get detailed information about a specific item
   */
  async getMediaItem(itemKey: string): Promise<PlexMediaItem> {
    const cacheKey = `item:${itemKey}`;
    if (this.isCached(cacheKey)) {
      return this.getCache(cacheKey);
    }

    try {
      const response = await this.client.get(itemKey);
      const item = this.parseMediaItem(response.data.MediaContainer.Metadata[0]);
      this.setCache(cacheKey, item);
      return item;
    } catch (error) {
      console.error(`Failed to fetch media item ${itemKey}:`, error);
      throw new Error(`Unable to fetch media item`);
    }
  }

  /**
   * Get playback URL for a media item
   */
  async getPlaybackUrl(
    itemKey: string,
    options?: { quality?: 'original' | 'high' | 'medium' | 'low' }
  ): Promise<string> {
    try {
      const item = await this.getMediaItem(itemKey);
      if (!item.media || item.media.length === 0) {
        throw new Error('No playable media found');
      }

      const media = item.media[0];
      if (!media.part || media.part.length === 0) {
        throw new Error('No playable parts found');
      }

      const partKey = media.part[0].key;
      return `${this.serverUrl}${partKey}?X-Plex-Token=${this.token}`;
    } catch (error) {
      console.error(`Failed to get playback URL for ${itemKey}:`, error);
      throw error;
    }
  }

  /**
   * Search for content by title
   */
  async search(query: string): Promise<PlexMediaItem[]> {
    try {
      const response = await this.client.get('/search', {
        params: { query },
      });

      return response.data.MediaContainer.Metadata.map((item: any) =>
        this.parseMediaItem(item)
      );
    } catch (error) {
      console.error(`Search failed for "${query}":`, error);
      return [];
    }
  }

  /**
   * Get TV show seasons and episodes
   */
  async getShowEpisodes(showKey: string): Promise<PlexMediaItem[]> {
    const cacheKey = `show:${showKey}`;
    if (this.isCached(cacheKey)) {
      return this.getCache(cacheKey);
    }

    try {
      const response = await this.client.get(`${showKey}/children`);
      const episodes = response.data.MediaContainer.Metadata.map((item: any) =>
        this.parseMediaItem(item)
      );

      this.setCache(cacheKey, episodes);
      return episodes;
    } catch (error) {
      console.error(`Failed to fetch show episodes for ${showKey}:`, error);
      return [];
    }
  }

  /**
   * Parse Plex API response to PlexMediaItem
   */
  private parseMediaItem(item: any): PlexMediaItem {
    return {
      key: item.key,
      type: item.type,
      title: item.title,
      summary: item.summary,
      thumb: item.thumb,
      art: item.art,
      duration: item.duration,
      year: item.year,
      rating: item.contentRating || item.audienceRating,
      genres: item.Genre ? item.Genre.map((g: any) => ({ tag: g.tag })) : [],
      media: item.Media || [],
    };
  }

  /**
   * Cache management
   */
  private isCached(key: string): boolean {
    const cached = this.cache.get(key);
    if (!cached) return false;

    const age = Date.now() - cached.timestamp;
    if (age > PLEX_CONFIG.cacheExpirySeconds * 1000) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  private getCache(key: string): any {
    return this.cache.get(key)?.data;
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  clearCache(): void {
    this.cache.clear();
  }
}
