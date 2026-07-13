import { Channel, Program } from '../types';
import { SCHEDULE_CONFIG } from '../config/channels';

export class SchedulerService {
  /**
   * Get current program on channel
   */
  static getCurrentProgram(channel: Channel): Program | null {
    const now = new Date();

    for (const program of channel.schedule) {
      if (program.startTime <= now && now < program.endTime) {
        return program;
      }
    }

    return null;
  }

  /**
   * Get upcoming programs on channel
   */
  static getUpcomingPrograms(
    channel: Channel,
    count: number = 5
  ): Program[] {
    const now = new Date();

    return channel.schedule
      .filter((p) => p.startTime > now)
      .slice(0, count);
  }

  /**
   * Get programs in time range
   */
  static getProgramsInRange(
    channel: Channel,
    startTime: Date,
    endTime: Date
  ): Program[] {
    return channel.schedule.filter(
      (p) => p.startTime >= startTime && p.endTime <= endTime
    );
  }

  /**
   * Calculate current playback position for program
   */
  static getCurrentPlaybackPosition(program: Program): {
    elapsed: number;
    total: number;
    percent: number;
  } {
    const now = new Date();
    const elapsed = now.getTime() - program.startTime.getTime();
    const total = program.duration * 60 * 1000; // Convert to ms
    const percent = Math.min(100, (elapsed / total) * 100);

    return {
      elapsed: Math.max(0, Math.floor(elapsed / 1000)),
      total: Math.floor(total / 1000),
      percent: Math.max(0, Math.min(100, percent)),
    };
  }

  /**
   * Get primetime programs on channel
   */
  static getPrimetimePrograms(channel: Channel): Program[] {
    const now = new Date();
    const primetimeStart = new Date(now);
    primetimeStart.setHours(SCHEDULE_CONFIG.primetime.start, 0, 0, 0);

    const primetimeEnd = new Date(now);
    primetimeEnd.setHours(SCHEDULE_CONFIG.primetime.end, 59, 59, 999);

    return channel.schedule.filter(
      (p) => p.startTime >= primetimeStart && p.endTime <= primetimeEnd
    );
  }

  /**
   * Generate program guide for all channels
   */
  static generateGuide(
    channels: Channel[],
    hourOffset: number = 0
  ): Record<string, Program[]> {
    const guide: Record<string, Program[]> = {};
    const startTime = new Date();
    startTime.setHours(startTime.getHours() + hourOffset);
    startTime.setMinutes(0, 0, 0);

    const endTime = new Date(startTime);
    endTime.setHours(endTime.getHours() + 2);

    channels.forEach((channel) => {
      guide[channel.id] = this.getProgramsInRange(channel, startTime, endTime);
    });

    return guide;
  }

  /**
   * Find program by ID across all channels
   */
  static findProgram(channels: Channel[], programId: string): {
    channel: Channel;
    program: Program;
  } | null {
    for (const channel of channels) {
      const program = channel.schedule.find((p) => p.id === programId);
      if (program) {
        return { channel, program };
      }
    }
    return null;
  }

  /**
   * Get next program to play (for continuous playback)
   */
  static getNextProgram(channel: Channel, afterProgram: Program): Program | null {
    const index = channel.schedule.indexOf(afterProgram);
    if (index !== -1 && index < channel.schedule.length - 1) {
      return channel.schedule[index + 1];
    }
    return null;
  }
}
