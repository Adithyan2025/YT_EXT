# YouTube Lecture Notes

A Chrome/Chromium extension for taking timestamped notes while watching YouTube lectures. Notes are stored locally in the browser and are not uploaded anywhere.

## Features

- User-written notes in any language
- Automatic video timestamp on save
- Separate notes for each YouTube video
- Click a timestamp to seek the video
- Share one note or all notes for a video, with timestamped YouTube links
- Delete notes
- Local storage with `chrome.storage.local`
- Ctrl/Cmd + Enter to save

The extension does not download videos, scrape transcripts, bypass access controls, or upload note data automatically. Sharing is an explicit action and sends the selected note(s) and timestamped video link(s) to the destination you choose.

## Download the project as a ZIP

1. Open this repository's page on GitHub.
2. Click the green **Code** button above the file list.
3. Choose **Download ZIP**.
4. When the download finishes, open the ZIP file and extract it. On Windows, right-click the ZIP and choose **Extract All**. On macOS, double-click it. On Linux, use your archive manager's **Extract** option.
5. Remember where the extracted folder is. Open that folder and locate the `manifest.json` file inside it.

## Install in Chrome

1. Open `chrome://extensions` in Chrome or a compatible Chromium browser.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the extracted project folder that directly contains `manifest.json` (not the ZIP file and not a parent folder).
5. Open or reload a YouTube video at `youtube.com/watch`.

Updates must be installed manually because the extension is not published in the Chrome Web Store.

### If the notes panel does not appear

1. Make sure you are on a YouTube video page in the desktop browser.
2. Open `chrome://extensions` and confirm **YouTube Lecture Notes** is enabled.
3. Click the extension's **Reload** button on that page.
4. Return to YouTube and refresh the video page.
5. If you used **Load unpacked**, confirm you selected the extracted project folder that contains `manifest.json`.

## Development

- `manifest.json` - extension metadata and permissions
- `content.js` - YouTube page integration and note logic
- `styles.css` - panel appearance

Reload the extension from `chrome://extensions` after editing the files, then refresh the YouTube page.

## Privacy

Notes remain in browser local extension storage. Clearing extension/browser data removes the notes. This project does not include analytics, accounts, cloud sync, or server-side storage.
