# Focus Virus Mode 🦠

A playful Chrome extension that turns doom-scrolling into a fake virus emergency.

Focus Virus Mode is a Chrome extension for people who want a louder, funnier nudge away from distracting social media. When Focus Mode is enabled, visiting supported social sites triggers a dramatic full-screen "virus infection" overlay instead of a quiet block page.

It exists because normal blockers are easy to ignore. Focus Virus Mode adds friction with glitch effects, animated progress, sound, roast messages, keyboard shortcuts, and a fake **CURE VIRUS** sequence that makes the interruption memorable without taking itself too seriously.

## Features

- Chrome Extension Manifest V3
- Toggleable Focus Mode from the extension popup
- Global keyboard shortcut: `Ctrl + Shift + V` or `Command + Shift + V` on macOS
- Blocks Facebook, Instagram, X/Twitter, Reddit, TikTok, and YouTube
- Dramatic full-screen fake virus overlay
- Glitch animation and screen-shake effects
- Animated progress bar
- Rotating roast messages
- Sound effects powered by the Web Audio API
- Confetti-powered **CURE VIRUS** flow
- Overlay keyboard shortcuts, including `C` to cure and `Esc` to close
- Focus Mode persistence with Chrome Storage
- Lightweight and self-contained

## Demo

![Popup](screenshots/popup.png)

![Virus Overlay](screenshots/virus-overlay.png)

## Installation

1. Download or clone this repository.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the project folder.

## Usage

1. Click the extension icon and enable **Focus Mode**.
2. Or use the global shortcut: `Ctrl + Shift + V` on Windows/Linux, or `Command + Shift + V` on macOS.
3. Visit a blocked website such as YouTube, Reddit, TikTok, Instagram, Facebook, or X/Twitter.
4. When the fake virus overlay appears, use **CURE VIRUS** or press `C` to trigger the cure sequence.

## Project Structure

```text
focus-virus-ext/
├── manifest.json
├── popup.html
├── popup.js
├── background.js
├── content.js
└── icons/
```

- `manifest.json` defines the extension metadata, permissions, content script matches, and keyboard command.
- `popup.html` contains the extension popup interface.
- `popup.js` manages the popup toggle and Focus Mode state.
- `background.js` runs the service worker, handles commands, messaging, and notifications.
- `content.js` injects the fake virus overlay into blocked websites.
- `icons/` stores extension icon assets.

## Tech Stack

- JavaScript
- Chrome Extension Manifest V3
- Chrome Storage API
- Chrome Notifications API
- Web Audio API

## Future Ideas

- Custom block lists
- Scheduled focus sessions
- Productivity statistics
- More animations
- Chrome Web Store release

## Contributing

Pull requests and issues are welcome. If you have an idea for a better roast, a smoother interaction, or a useful focus feature, open an issue or send a PR.

## License

MIT License.
