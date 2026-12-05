# 🔍 Right-Click Quick Searcher

[![Tests](https://github.com/chamod-rashmith/Right-Click-Quick-Searcher/actions/workflows/test.yml/badge.svg)](https://github.com/chamod-rashmith/Right-Click-Quick-Searcher/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-Install-4285F4?logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/right-click-quick-searche/cgahhmankgihlhfccgmaceehjofoelle)

A fast, modern browser extension that lets you highlight text on any webpage, right-click, and instantly search for it across default and custom search engines.

Featuring a sleek glassmorphic settings dashboard, floating hover search bubbles, custom selection hotkeys, multi-search groups, and category organization — **all 100% free and unlocked in v1.1**!

---

## ✨ Features (All 100% Free)

- **Instant Context Menu Search**: Highlight any word or phrase, right-click, and search immediately across your favorite or custom search engines.
- **Floating Hover Search Bubble**: A sleek, glassmorphic floating search bar appearing directly above highlighted text for one-click searching without opening the context menu.
- **Custom Keyboard Shortcuts (Hotkeys)**: Assign custom shortcuts (e.g. `Alt + G`, `Ctrl + Shift + Y`) to search selected text on any engine in a millisecond.
- **Multi-Search Groups**: Group multiple search engines together to trigger multi-tab searches simultaneously with a single click.
- **Custom Categories & Sub-menus**: Organize search engines into tidy sub-menus (e.g. "Dev Tools", "Reference") to declutter your browser context menu.
- **Custom Engines & URL Templates**: Add any custom search provider, documentation hub, or internal tool using `%s` query placeholders.
- **Auto-Favicon Fetching**: Automatically loads high-res site favicons with fallback emoji icons for rapid visual identification.
- **Local Search History & Analytics**: View your recent search history, search trends, daily averages, and engine usage distributions with zero external tracking.
- **Stunning UI**: Designed with **Plus Jakarta Sans** typography, subtle micro-interactions, dark-mode styling, and smooth iOS-style controls.

---

## 🗺️ Product Roadmap

Stay updated with our feature release schedule and milestones! Check out our detailed **[Product Roadmap](ROADMAP.md)** to explore:
- 🟢 **Phase 1 & 3**: Core features and Power-User Suite (Sub-menus, Multi-Search Groups, Hover Bubble, Shortcuts) — **100% Free & Completed in v1.1**.
- 🟡 **Phase 2**: UI/UX enhancements and local settings backup/analytics — **80% In Progress**.
- 🔵 **Phase 4 & 5**: AI Integration, side-panel tools, cloud sync, and enterprise collaboration — **Planned**.

---


## 🚀 Installation

Follow these quick steps to load the extension in Developer Mode:

1. **Download/Clone** this repository to your local machine:
   ```bash
   git clone https://github.com/your-username/right-click-quick-searcher.git
   ```
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** by toggling the switch in the top-right corner.
4. Click the **Load unpacked** button in the top-left corner.
5. Select the project directory (`Right-Click Quick Searcher`) that contains the `manifest.json` file.
6. The extension is now active! Click the extension puzzle icon in the toolbar and pin **Right-Click Quick Searcher** for easy access.

---

## 📖 How to Use

### 1. Instant Searching
- Select/highlight any text on any webpage.
- Right-click the highlighted text.
- Choose your desired engine (e.g. `🔍 Search Google for "Content"`).
- The search results will open instantly in a new tab.

### 2. Managing Engines
- Click the extension icon in the Chrome toolbar to open the settings popup.
- Use the **toggles** to show/hide specific search engines in your right-click menu.
- **Add custom engines** by specifying a Name and Search URL.
  - *Example Search URL (YouTube)*: `https://www.youtube.com/results?search_query=%s`
  - *Note*: Ensure your URL includes `%s` where the search query should be inserted.
- **Delete custom engines** instantly by clicking the trash icon next to them.

---

## 🛠️ Technology Stack

- **Core API**: Manifest V3, Chrome Context Menus API, Chrome Storage Sync API
- **Logic**: Vanilla Javascript (ES6)
- **Styling**: Vanilla CSS (Variables, Flexbox, Keyframes, Custom Scrollbars)
- **Typography**: Google Fonts (Plus Jakarta Sans)
- **Favicons**: Google Favicon Service API

---

## 📂 Directory Structure

The project has been organized into modular folders to keep the code neat, maintainable, and scalable:

- `background/` - Contains the extension's background service worker (`background.js`).
- `content/` - Contains the content scripts (`bubble.js` for the floating hover search bubble, and `content.js` for selection/hotkey listeners).
- `popup/` - Contains the extension popup UI pages, scripts, and modular stylesheets (`popup.html`, `popup.css`, `css/`, `popup.js`, etc.).
- `manifest.json` - Configuration and metadata of the extension at the root.

---

## 🚀 Release & Deployment

For instructions on running tests, packaging the extension for production, and web store submission guidelines, please refer to the [Web Store Release Guide](RELEASE.md).

---

## 💖 Support

If you find this extension useful and want to support its active development, consider buying me a coffee:

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/chamodrashmith)

---

## 📄 License

This project is open source under the **MIT License**. Copyright (c) 2026 **Rashmith C. Pramuditha**.

For complete terms, please refer to the [MIT License](LICENSE).
