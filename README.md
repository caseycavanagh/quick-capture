# Quick Capture

A minimal web app for capturing voice memos with focus on speed and simplicity.

## Features

### Walkie-Talkie Mode (Current)
- Press and hold anywhere on the screen to record
- Release to automatically save
- Visual feedback during recording (gradient background, pulsing indicator, timer)
- Haptic feedback on save (mobile devices)
- Minimal drawer showing all recordings
- Play, download, and delete recordings

### Session Mode (Coming Soon)
- More intentional recording interface
- Musical ideas and vibes focused
- Less file-manager feel

## Tech Stack

- Vanilla HTML/CSS/JavaScript
- Web Audio API (MediaRecorder)
- IndexedDB for local storage
- Progressive Web App (PWA)

## Getting Started

1. Open `index.html` in a modern web browser
2. Grant microphone permissions when prompted
3. Press and hold anywhere to start recording
4. Release to save

## PWA Installation

On mobile:
- Safari: Tap Share → Add to Home Screen
- Chrome: Tap Menu → Install App

On desktop:
- Chrome: Click install icon in address bar
- Edge: Click Menu → Apps → Install

## Development

The app is structured as:
- `index.html` - Walkie-talkie mode interface
- `css/style.css` - All styles
- `js/app.js` - Main application logic
- `js/audio-recorder.js` - Web Audio API wrapper
- `js/storage.js` - IndexedDB wrapper
- `manifest.json` - PWA configuration
- `sw.js` - Service worker for offline support

## Browser Support

- Chrome/Edge 85+
- Safari 14.1+
- Firefox 88+

Requires:
- MediaRecorder API
- IndexedDB
- Service Workers (for PWA features)

## Future Enhancements

- Session mode interface
- Visual waveforms during recording
- Export to cloud storage
- Voice-to-text transcription
- Tag and organize recordings
- Custom app icons
