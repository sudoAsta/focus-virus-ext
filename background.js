// background.js - service worker for Focus Virus Mode
// Minimal, lightweight, listens for runtime messages and handles simple commands.

self.addEventListener("install", (ev) => {
  console.log("Focus Virus Mode service worker installed");
});

self.addEventListener("activate", (ev) => {
  console.log("Focus Virus Mode service worker activated");
});

console.log("Focus Virus Mode service worker starting up...");

// Utility to send the focusModeChanged message to all tabs (filtered if needed)
function broadcastFocusMode(newState) {
  try {
    chrome.tabs.query({}, (tabs) => {
      if (!tabs) return;
      for (const t of tabs) {
        try {
          chrome.tabs.sendMessage(t.id, {
            type: "focusModeChanged",
            focusMode: newState,
          });
        } catch (e) {
          // ignore individual tab send errors
        }
      }
    });
  } catch (err) {
    console.error("[Focus Virus Mode SW] broadcast error", err);
  }
}

// Show a lightweight notification; note: manifest must include "notifications" permission
function showNotification(enabled) {
  try {
    const title = "Focus Virus Mode";
    const message = enabled ? "ON 🔥" : "OFF ✅";
    const options = {
      type: "basic",
      iconUrl: "icons/icon-128.png",
      title,
      message,
    };
    // Notifications API in MV3 is asynchronous; ignore failures gracefully
    chrome.notifications &&
      chrome.notifications.create &&
      chrome.notifications.create("", options, (id) => {
        // auto-clear after 2s
        setTimeout(() => {
          try {
            chrome.notifications.clear(id);
          } catch (e) {}
        }, 2000);
      });
  } catch (err) {
    console.error("[Focus Virus Mode SW] notification error", err);
  }
}

// Toggle focusMode in storage and broadcast change + notify
function toggleFocusModeFromShortcut() {
  try {
    chrome.storage.local.get({ focusMode: false }, (data) => {
      const newState = !Boolean(data.focusMode);
      chrome.storage.local.set({ focusMode: newState }, () => {
        console.log(
          "[Focus Virus Mode SW] Shortcut toggled focusMode ->",
          newState,
        );
        try {
          showNotification(newState);
        } catch (e) {}
        try {
          broadcastFocusMode(newState);
        } catch (e) {}
      });
    });
  } catch (err) {
    console.error("[Focus Virus Mode SW] toggle error", err);
  }
}

// Listen for keyboard commands defined in manifest.commands
chrome.commands &&
  chrome.commands.onCommand &&
  chrome.commands.onCommand.addListener((command) => {
    try {
      console.log("[Focus Virus Mode SW] command received:", command);
      if (command === "toggle-focus-mode") {
        toggleFocusModeFromShortcut();
      }
    } catch (err) {
      console.error("[Focus Virus Mode SW] command handler error", err);
    }
  });

// Handle incoming messages from popup/content/virus pages
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  try {
    console.log(
      "[Focus Virus SW] Received message:",
      message,
      "from",
      sender && sender.tab ? sender.tab.url : "extension",
    );

    if (message && message.type) {
      switch (message.type) {
        case "focusModeChanged":
          // message.focusMode expected
          console.log(
            "[Focus Virus Mode SW] focusModeChanged ->",
            message.focusMode,
          );
          // broadcast change to tabs
          broadcastFocusMode(message.focusMode);
          break;

        case "toggleFocusMode":
          // Toggle focus mode boolean in storage
          chrome.storage.local.get({ focusMode: false }, (data) => {
            const newState = !Boolean(data.focusMode);
            chrome.storage.local.set({ focusMode: newState }, () => {
              console.log(
                "[Focus Virus Mode SW] toggled focusMode ->",
                newState,
              );
              // reply
              sendResponse({ focusMode: newState });
              // inform tabs
              broadcastFocusMode(newState);
              try {
                showNotification(newState);
              } catch (e) {}
            });
          });
          // return true to indicate async sendResponse
          return true;

        default:
          console.log(
            "[Focus Virus Mode SW] Unknown message type:",
            message.type,
          );
      }
    }
  } catch (err) {
    console.error("[Focus Virus Mode SW] message handler error", err);
  }

  // No immediate response in most cases
});
