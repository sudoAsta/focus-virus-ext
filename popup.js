"use strict";

const toggleBtn = document.getElementById("toggleBtn");
const statusText = document.getElementById("statusText");
const statusDot = document.getElementById("statusDot");

// Utility to update UI based on state
function render(isOn) {
  if (isOn) {
    toggleBtn.classList.remove("btn-off");
    toggleBtn.classList.add("btn-on");
    toggleBtn.textContent = "DEACTIVATE VIRUS MODE";
    toggleBtn.setAttribute("aria-pressed", "true");
    statusText.textContent = "Focus Mode: ON";
    statusDot.style.background = "var(--accent-green)";
    statusText.classList.remove("status-off");
    statusText.classList.add("status-on");
  } else {
    toggleBtn.classList.remove("btn-on");
    toggleBtn.classList.add("btn-off");
    toggleBtn.textContent = "ACTIVATE VIRUS MODE";
    toggleBtn.setAttribute("aria-pressed", "false");
    statusText.textContent = "Focus Mode: OFF";
    statusDot.style.background = "var(--accent-red)";
    statusText.classList.remove("status-on");
    statusText.classList.add("status-off");
  }
}

// Read current state from storage and render
async function init() {
  try {
    const data = await chrome.storage.local.get({ focusMode: false });
    render(Boolean(data.focusMode));
  } catch (err) {
    // Fallback to false on error
    console.error("Failed to read focusMode:", err);
    render(false);
  }
}

// Toggle state, save and optionally refresh active tab
async function toggle() {
  try {
    const data = await chrome.storage.local.get({ focusMode: false });
    const newState = !Boolean(data.focusMode);
    // Optimistically update UI
    render(newState);
    // Save new state
    await chrome.storage.local.set({ focusMode: newState });

    // Optional: refresh the active tab so content scripts re-run or apply changes
    try {
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      if (tab && tab.id) {
        chrome.tabs.reload(tab.id);
      }
    } catch (tabErr) {
      // Non-critical: ignore tab reload errors
      console.warn("Could not reload active tab:", tabErr);
    }
  } catch (err) {
    console.error("Failed to toggle focusMode:", err);
  }
}

// Attach listener
toggleBtn.addEventListener("click", () => {
  toggle();
});

// Initialize UI on load
init();
