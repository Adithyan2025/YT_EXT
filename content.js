(() => {
  const PANEL_ID = "youtube-lecture-notes-panel";
  const storageKeyPrefix = "notes:";
  let currentVideoId = "";
  let panel = null;
  let notes = [];

  function getVideoId() {
    return new URL(window.location.href).searchParams.get("v") || "";
  }

  function getVideoTitle() {
    return (
      document.querySelector("#title h1")?.textContent?.trim() ||
      document.querySelector("meta[name='title']")?.getAttribute("content") ||
      document.title.replace(/\s*- YouTube\s*$/, "").trim() ||
      "YouTube video"
    );
  }

  function getVideoElement() {
    return document.querySelector("video");
  }

  function getPanelHost() {
    return (
      document.querySelector("#secondary-inner") ||
      document.querySelector("#secondary") ||
      document.querySelector("#primary") ||
      document.querySelector("#columns")
    );
  }

  function formatTimestamp(seconds) {
    const total = Math.max(0, Math.floor(seconds || 0));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const secs = total % 60;

    if (hours > 0) {
      return `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }

    return `${minutes}:${String(secs).padStart(2, "0")}`;
  }

  function escapeHtml(value) {
    const element = document.createElement("span");
    element.textContent = value;
    return element.innerHTML;
  }

  async function loadNotes() {
    const videoId = currentVideoId;
    const key = `${storageKeyPrefix}${videoId}`;
    const result = await chrome.storage.local.get([key]);
    if (videoId !== currentVideoId) return;

    notes = Array.isArray(result[key]) ? result[key] : [];
    renderNotes();
  }

  async function saveNotes() {
    const key = `${storageKeyPrefix}${currentVideoId}`;
    await chrome.storage.local.set({ [key]: notes });
  }

  function seekTo(timestamp) {
    const video = getVideoElement();
    if (!video) return;

    video.currentTime = timestamp;
    video.play().catch(() => {});
  }

  function showShareStatus(message) {
    const status = panel?.querySelector("#yln-share-status");
    if (status) status.textContent = message;
  }

  function getTimestampedVideoUrl(timestamp) {
    const videoUrl = new URL("https://www.youtube.com/watch");
    videoUrl.searchParams.set("v", currentVideoId);
    videoUrl.searchParams.set("t", `${Math.floor(timestamp)}s`);
    return videoUrl.href;
  }

  async function shareContent(title, text, copiedMessage) {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      showShareStatus(copiedMessage);
    } catch (error) {
      console.error("Could not share or copy the notes.", error);
      showShareStatus("Could not share or copy. Check clipboard access and try again.");
    }
  }

  async function shareNote(note) {
    const timestamp = Math.floor(note.timestamp);
    const title = note.videoTitle || getVideoTitle();
    const text = `${title}\n${formatTimestamp(timestamp)} — ${note.text}\n${getTimestampedVideoUrl(timestamp)}`;
    await shareContent(`Lecture note: ${title}`, text, "Note and timestamp link copied to clipboard.");
  }

  async function shareAllNotes() {
    if (notes.length === 0) return;

    const title = getVideoTitle();
    const allNotes = notes
      .slice()
      .sort((a, b) => a.timestamp - b.timestamp)
      .map((note) => {
        const timestamp = Math.floor(note.timestamp);
        return `${formatTimestamp(timestamp)} — ${note.text}\n${getTimestampedVideoUrl(timestamp)}`;
      })
      .join("\n\n");

    await shareContent(
      `Lecture notes: ${title}`,
      `${title}\n\n${allNotes}`,
      "All notes and timestamp links copied to clipboard."
    );
  }

  function renderNotes() {
    if (!panel) return;

    const list = panel.querySelector("#yln-note-list");
    const count = panel.querySelector("#yln-note-count");
    const shareAllButton = panel.querySelector("#yln-share-all");
    count.textContent = `${notes.length} ${notes.length === 1 ? "note" : "notes"}`;
    shareAllButton.disabled = notes.length === 0;

    if (notes.length === 0) {
      list.innerHTML = '<p class="yln-empty">No notes for this video yet.</p>';
      return;
    }

    list.innerHTML = notes
      .slice()
      .sort((a, b) => a.timestamp - b.timestamp)
      .map((note) => `
        <article class="yln-note" data-note-id="${escapeHtml(note.id)}">
          <button class="yln-time" type="button" data-action="seek" title="Jump to this timestamp">
            ${escapeHtml(formatTimestamp(note.timestamp))}
          </button>
          <p class="yln-text">${escapeHtml(note.text)}</p>
          <button class="yln-share" type="button" data-action="share" title="Share note" aria-label="Share note">
            Share
          </button>
          <button class="yln-delete" type="button" data-action="delete" title="Delete note" aria-label="Delete note">
            &times;
          </button>
        </article>
      `)
      .join("");
  }

  function createPanel() {
    if (panel?.isConnected) return;
    if (panel) removePanel();

    const host = getPanelHost();
    if (!host) return;

    panel = document.createElement("section");
    panel.id = PANEL_ID;
    panel.className = "yln-panel";
    panel.innerHTML = `
      <div class="yln-header">
        <h2>Lecture Notes</h2>
        <div class="yln-header-actions">
          <span id="yln-note-count">0 notes</span>
          <button id="yln-share-all" type="button" disabled>Share all</button>
        </div>
      </div>
      <div class="yln-input-row">
        <textarea id="yln-note-text" rows="3" placeholder="Write a note..."></textarea>
        <button id="yln-save-note" type="button">Save at <span id="yln-current-time">0:00</span></button>
      </div>
      <div id="yln-note-list"></div>
      <p id="yln-share-status" class="yln-status" role="status" aria-live="polite"></p>
    `;

    host.prepend(panel);

    const textarea = panel.querySelector("#yln-note-text");
    const saveButton = panel.querySelector("#yln-save-note");
    const timeLabel = panel.querySelector("#yln-current-time");

    panel.querySelector("#yln-share-all").addEventListener("click", shareAllNotes);

    const updateTime = () => {
      const video = getVideoElement();
      timeLabel.textContent = formatTimestamp(video?.currentTime);
    };

    const timeInterval = window.setInterval(updateTime, 500);
    panel._ylnTimeInterval = timeInterval;

    saveButton.addEventListener("click", async () => {
      const text = textarea.value.trim();
      const video = getVideoElement();
      if (!text) {
        textarea.focus();
        return;
      }

      notes.push({
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        text,
        timestamp: video?.currentTime || 0,
        videoTitle: getVideoTitle(),
        createdAt: new Date().toISOString()
      });

      await saveNotes();
      textarea.value = "";
      renderNotes();
      textarea.focus();
    });

    textarea.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        saveButton.click();
      }
    });

    panel.querySelector("#yln-note-list").addEventListener("click", async (event) => {
      const button = event.target.closest("button[data-action]");
      if (!button) return;

      const noteElement = button.closest(".yln-note");
      const note = notes.find((item) => item.id === noteElement?.dataset.noteId);
      if (!note) return;

      if (button.dataset.action === "seek") {
        seekTo(note.timestamp);
      } else if (button.dataset.action === "share") {
        await shareNote(note);
      } else if (button.dataset.action === "delete") {
        notes = notes.filter((item) => item.id !== note.id);
        await saveNotes();
        renderNotes();
      }
    });

    updateTime();
  }

  function removePanel() {
    if (!panel) return;

    window.clearInterval(panel._ylnTimeInterval);
    panel.remove();
    panel = null;
  }

  async function syncVideo() {
    const nextVideoId = getVideoId();
    if (!nextVideoId) {
      removePanel();
      currentVideoId = "";
      return;
    }

    if (nextVideoId !== currentVideoId) {
      removePanel();
      currentVideoId = nextVideoId;
      createPanel();
      if (panel) await loadNotes();
    } else if (!panel?.isConnected) {
      createPanel();
      if (panel) await loadNotes();
    }
  }

  function start() {
    syncVideo();

    let lastUrl = window.location.href;
    const observer = new MutationObserver(() => {
      if (window.location.href !== lastUrl) {
        lastUrl = window.location.href;
        syncVideo();
      }

      if (window.location.pathname === "/watch" && !panel?.isConnected) {
        syncVideo();
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
