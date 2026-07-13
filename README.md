# Bunny Ears Roku

A Roku TV application that transforms your Plex Media Server library into curated live streaming channels with a classic cable TV guide experience.

## Features

- 🎬 **Personalized Channels** - Auto-generated from Plex library metadata
- 📺 **Retro Program Guide** - Classic grid-based TV guide for browsing
- 🎮 **Channel Surfing** - Smooth up/down navigation with live playback
- ⏯️ **DVR Controls** - Pause, rewind, fast-forward with vintage UI
- 🎵 **Music Stations** - Convert music collections into themed radio channels
- 📅 **24/7 Scheduling** - Realistic TV schedules generated from your content
- ❌ **No Ads** - Pure ad-free experience with your own library

## Quick Start

### Prerequisites
- Roku TV or streaming device (Roku OS 9.0+)
- Plex Media Server with libraries
- Node.js 18+ and npm
- Plex API token

### Installation

```bash
git clone https://github.com/administratives/Plexiglasses.git
cd Plexiglasses
npm install
```

### Configuration

Create `.env` file:

```env
PLEX_SERVER_URL=http://your-plex-server:32400
PLEX_API_TOKEN=your_plex_token
PLEX_LIBRARIES=1,2,3
```

### Development

```bash
npm run dev
```

Server runs on `http://localhost:3000`

### API Endpoints

- `POST /api/sync` - Sync Plex libraries and generate channels
- `GET /api/channels` - List all channels
- `GET /api/channels/:id` - Get channel details
- `GET /api/channels/:id/current` - Get current program
- `GET /api/guide` - Get TV guide
- `GET /api/health` - Health check

## Roku App Files

Roku UI components are in `/roku` directory.

## License

MIT

## Contributing

Contributions welcome!
