import { Channel, Program, PlexMediaItem, ChannelTheme } from '../types';
import { CHANNEL_THEMES, SCHEDULE_CONFIG } from '../config/channels';
import { v4 as uuidv4 } from 'uuid';

export class ChannelService {
  /**
   * Generate channels from Plex library items
   */
  static generateChannels(
    items: PlexMediaItem[],
    libraryId: number
  ): Channel[] {
    const channels: Map<string, Channel> = new Map();

    // Group items by genre and theme
    items.forEach((item) => {
      const themes = this.matchThemes(item);
      themes.forEach((theme) => {
        if (!channels.has(theme)) {
          channels.set(theme, this.createChannel(theme, libraryId));
        }
      });
    });

    return Array.from(channels.values());
  }

  /**
   * Match item to channel themes based on genres
   */
  private static matchThemes(item: PlexMediaItem): string[] {
    const itemGenres = (item.genres || []).map((g) => g.tag.toLowerCase());
    const matches: string[] = [];

    Object.entries(CHANNEL_THEMES).forEach(([themeKey, theme]) => {
      const hasMatch = theme.genres.some((genre) =>
        itemGenres.some((itemGenre) => itemGenre.includes(genre))
      );

      if (hasMatch) {
        matches.push(themeKey);
      }
    });

    // Fallback to first theme if no matches
    if (matches.length === 0) {
      matches.push(Object.keys(CHANNEL_THEMES)[0]);
    }

    return matches;
  }

  /**
   * Create a new channel from theme
   */
  private static createChannel(themeKey: string, libraryId: number): Channel {
    const theme = CHANNEL_THEMES[themeKey];

    return {
      id: uuidv4(),
      name: theme.name,
      description: theme.description,
      color: theme.color,
      icon: theme.icon,
      genre: themeKey,
      schedule: [],
      isCustom: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      libraryId,
    };
  }

  /**
   * Add programs to channel and generate schedule
   */
  static schedulePrograms(
    channel: Channel,
    programs: Program[]
  ): Channel {
    if (programs.length === 0) {
      return channel;
    }

    // Shuffle programs based on algorithm
    const shuffled = this.shufflePrograms(programs);

    // Generate schedule for specified hours
    const schedule = this.generateSchedule(shuffled);

    return {
      ...channel,
      schedule,
      updatedAt: new Date(),
    };
  }

  /**
   * Shuffle programs based on configured algorithm
   */
  private static shufflePrograms(programs: Program[]): Program[] {
    const algo = SCHEDULE_CONFIG.shuffleAlgorithm;

    switch (algo) {
      case 'random':
        return this.shuffleRandom(programs);
      case 'newest-first':
        return programs.sort(
          (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
        );
      case 'weighted':
        return this.shuffleWeighted(programs);
      case 'smart':
      default:
        return this.shuffleSmart(programs);
    }
  }

  /**
   * Fisher-Yates shuffle
   */
  private static shuffleRandom(array: Program[]): Program[] {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /**
   * Weighted shuffle (newer content weighted higher)
   */
  private static shuffleWeighted(programs: Program[]): Program[] {
    const weighted = programs.map((p, idx) => ({
      program: p,
      weight: (idx + 1) * (Math.random() + 0.5),
    }));

    return weighted
      .sort((a, b) => b.weight - a.weight)
      .map((w) => w.program);
  }

  /**
   * Smart shuffle with variety and avoiding consecutive duplicates
   */
  private static shuffleSmart(programs: Program[]): Program[] {
    if (programs.length <= 1) return programs;

    const result: Program[] = [];
    const remaining = [...programs];
    const maxConsecutive = SCHEDULE_CONFIG.maxConsecutiveEpisodes;
    let lastTitle = '';
    let consecutiveCount = 0;

    while (remaining.length > 0) {
      let selectedIdx = 0;

      if (lastTitle && consecutiveCount >= maxConsecutive) {
        // Force different show
        selectedIdx = remaining.findIndex((p) => p.title !== lastTitle);
        if (selectedIdx === -1) selectedIdx = 0;
      } else {
        // Random selection with slight bias towards newer
        selectedIdx = Math.floor(Math.random() * Math.min(remaining.length, 5));
      }

      const selected = remaining.splice(selectedIdx, 1)[0];
      result.push(selected);

      if (selected.title === lastTitle) {
        consecutiveCount++;
      } else {
        lastTitle = selected.title;
        consecutiveCount = 1;
      }
    }

    return result;
  }

  /**
   * Generate 24/7 schedule for channel
   */
  private static generateSchedule(programs: Program[]): Program[] {
    if (programs.length === 0) return [];

    const schedule: Program[] = [];
    const hoursToSchedule = SCHEDULE_CONFIG.hoursPerChannel;
    const minutesToSchedule = hoursToSchedule * 60;
    let currentTime = new Date();
    let programIndex = 0;
    let totalMinutes = 0;

    while (totalMinutes < minutesToSchedule) {
      const program = programs[programIndex % programs.length];
      const scheduledProgram = {
        ...program,
        startTime: new Date(currentTime),
        endTime: new Date(
          currentTime.getTime() + program.duration * 60 * 1000
        ),
      };

      schedule.push(scheduledProgram);
      currentTime = new Date(
        currentTime.getTime() + program.duration * 60 * 1000
      );
      totalMinutes += program.duration;
      programIndex++;
    }

    return schedule;
  }

  /**
   * Convert PlexMediaItem to Program
   */
  static mediaItemToProgram(item: PlexMediaItem): Program {
    return {
      id: uuidv4(),
      title: item.title,
      description: item.summary || '',
      duration: Math.ceil((item.duration || 0) / 60 / 1000), // Convert ms to minutes
      startTime: new Date(),
      endTime: new Date(),
      rating: item.rating || 'NR',
      thumbnail: item.thumb || '',
      plexKey: item.key,
      plexFile: item.key,
      genres: (item.genres || []).map((g) => g.tag),
      year: item.year,
      summary: item.summary,
    };
  }
}
