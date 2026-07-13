import { Program, Channel } from '../types';

export interface PlaybackSession {
  id: string;
  channelId: string;
  programId: string;
  startTime: Date;
  pausedAt?: number; // seconds
  resumedAt?: Date;
  completed: boolean;
}

export class PlaybackService {
  private sessions: Map<string, PlaybackSession>;

  constructor() {
    this.sessions = new Map();
  }

  /**
   * Create new playback session
   */
  createSession(
    sessionId: string,
    channelId: string,
    programId: string
  ): PlaybackSession {
    const session: PlaybackSession = {
      id: sessionId,
      channelId,
      programId,
      startTime: new Date(),
      completed: false,
    };

    this.sessions.set(sessionId, session);
    return session;
  }

  /**
   * Get playback session
   */
  getSession(sessionId: string): PlaybackSession | undefined {
    return this.sessions.get(sessionId);
  }

  /**
   * Update playback position
   */
  updatePosition(sessionId: string, position: number): PlaybackSession | null {
    const session = this.sessions.get(sessionId);
    if (!session) return null;

    session.pausedAt = position;
    session.resumedAt = new Date();
    return session;
  }

  /**
   * Mark program as completed
   */
  markComplete(sessionId: string): PlaybackSession | null {
    const session = this.sessions.get(sessionId);
    if (!session) return null;

    session.completed = true;
    return session;
  }

  /**
   * Get resume position for program
   */
  getResumePosition(sessionId: string): number | null {
    const session = this.sessions.get(sessionId);
    return session?.pausedAt || null;
  }

  /**
   * Clear session
   */
  clearSession(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }

  /**
   * Get all active sessions
   */
  getActiveSessions(): PlaybackSession[] {
    return Array.from(this.sessions.values()).filter((s) => !s.completed);
  }
}
