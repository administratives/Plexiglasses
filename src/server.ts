import express, { Express, Request, Response } from 'express';
import dotenv from 'dotenv';
import { PlexService } from './services/plex';
import { ChannelService } from './services/channel';
import { SchedulerService } from './services/scheduler';
import { Channel } from './types';
import { APP_CONFIG } from './config/channels';

dotenv.config();

const app: Express = express();
app.use(express.json());

let plexService: PlexService;
let channels: Channel[] = [];

// Initialize Plex Service
function initializePlexService() {
  const serverUrl = process.env.PLEX_SERVER_URL || '';
  const token = process.env.PLEX_API_TOKEN || '';

  if (!serverUrl || !token) {
    throw new Error('Missing PLEX_SERVER_URL or PLEX_API_TOKEN in environment');
  }

  plexService = new PlexService(serverUrl, token);
}

/**
 * Load libraries and generate channels
 */
app.post('/api/sync', async (req: Request, res: Response) => {
  try {
    const libraries = await plexService.getLibraries();
    const libraryIds = (process.env.PLEX_LIBRARIES || '').split(',').map(Number);

    const filteredLibs = libraries.filter((lib) =>
      libraryIds.includes(Number(lib.key))
    );

    channels = [];

    for (const lib of filteredLibs) {
      const items = await plexService.getLibraryItems(lib.key);
      const generatedChannels = ChannelService.generateChannels(
        items,
        Number(lib.key)
      );

      // Convert items to programs and schedule them
      const programs = items
        .slice(0, 50) // Limit to first 50 items
        .map((item) => ChannelService.mediaItemToProgram(item));

      const scheduledChannels = generatedChannels.map((channel) =>
        ChannelService.schedulePrograms(channel, programs)
      );

      channels.push(...scheduledChannels);
    }

    res.json({
      success: true,
      channelsCount: channels.length,
      channels: channels.slice(0, APP_CONFIG.maxChannels),
    });
  } catch (error) {
    console.error('Sync failed:', error);
    res.status(500).json({ error: 'Failed to sync channels' });
  }
});

/**
 * Get all channels
 */
app.get('/api/channels', (req: Request, res: Response) => {
  res.json({
    channels: channels.slice(0, APP_CONFIG.maxChannels),
    count: channels.length,
  });
});

/**
 * Get channel details
 */
app.get('/api/channels/:channelId', (req: Request, res: Response) => {
  const channel = channels.find((c) => c.id === req.params.channelId);

  if (!channel) {
    return res.status(404).json({ error: 'Channel not found' });
  }

  res.json(channel);
});

/**
 * Get program guide
 */
app.get('/api/guide', (req: Request, res: Response) => {
  const hourOffset = parseInt(req.query.offset as string) || 0;
  const guide = SchedulerService.generateGuide(channels, hourOffset);

  res.json({ guide, hourOffset });
});

/**
 * Get current program on channel
 */
app.get('/api/channels/:channelId/current', (req: Request, res: Response) => {
  const channel = channels.find((c) => c.id === req.params.channelId);

  if (!channel) {
    return res.status(404).json({ error: 'Channel not found' });
  }

  const current = SchedulerService.getCurrentProgram(channel);
  const upcoming = SchedulerService.getUpcomingPrograms(channel, 5);

  res.json({ current, upcoming });
});

/**
 * Get playback URL for program
 */
app.get('/api/playback/:plexKey', async (req: Request, res: Response) => {
  try {
    const url = await plexService.getPlaybackUrl(req.params.plexKey);
    res.json({ url });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get playback URL' });
  }
});

/**
 * Health check
 */
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date(),
    channelsLoaded: channels.length,
  });
});

// Initialize and start
const startServer = async () => {
  try {
    initializePlexService();
    console.log('✓ Plex service initialized');

    app.listen(APP_CONFIG.apiPort, APP_CONFIG.apiHost, () => {
      console.log(
        `✓ Server running on ${APP_CONFIG.apiHost}:${APP_CONFIG.apiPort}`
      );
      console.log(`Environment: ${APP_CONFIG.nodeEnv}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;
