# YouTube Lecture Notes

A Chrome/Chromium extension for taking timestamped notes while watching YouTube lectures. Notes are stored locally in the browser and are not uploaded anywhere.

## Features

- User-written notes in any language
- Automatic video timestamp on save
- Separate notes for each YouTube video
- Click a timestamp to seek the video
- Delete notes
- Local storage with `chrome.storage.local`
- Ctrl/Cmd + Enter to save

The extension does not download videos, scrape transcripts, bypass access controls, or upload note data.

## Install on GitHub

1. Download this repository as a ZIP or clone it.
2. Extract the ZIP if downloaded.
3. Open `chrome://extensions` in Chrome or a compatible Chromium browser.
4. Enable **Developer mode**.
5. Click **Load unpacked**.
6. Select this project folder (the folder containing `manifest.json`).
7. Open or reload a YouTube video at `youtube.com/watch`.

Updates must be installed manually because the extension is not published in the Chrome Web Store.

## Development

- `manifest.json` - extension metadata and permissions
- `content.js` - YouTube page integration and note logic
- `styles.css` - panel appearance

Reload the extension from `chrome://extensions` after editing the files, then refresh the YouTube page.

## Privacy

Notes remain in browser local extension storage. Clearing extension/browser data removes the notes. This project does not include analytics, accounts, cloud sync, or server-side storage.
