# Contributing to Right-Click Quick Searcher

Thank you for your interest in contributing! This project is open source under the [MIT License](LICENSE).

## Getting Started

1. **Fork & Clone** the repository:
   ```bash
   git clone https://github.com/chamod-rashmith/Right-Click-Quick-Searcher.git
   cd Right-Click-Quick-Searcher
   ```
2. **Run Tests** (requires Node.js 18+):
   ```bash
   npm test
   ```
3. **Load in Browser (Developer Mode)**:
   - **Chrome / Edge**: Open `chrome://extensions/`, enable **Developer mode**, click **Load unpacked**, and select the project root folder.
   - **Firefox**: Open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on**, and select `manifest.json`.

## Project Structure

- `background/background.js` — Service worker (context menus, storage initialization, history)
- `content/` — Content scripts (`bubble.js` for the floating search bubble, `content.js` for selection & hotkey listeners)
- `popup/` — Extension popup UI, tabs (`engines.js`, `groups.js`, `history.js`, `hotkeys.js`, `analytics.js`, `preferences.js`), and modular CSS under `popup/css/`
- `test/` — Unit tests (`unit.test.js`) and release checklist tests (`release.test.js`)

## Pull Request Guidelines

- Keep changes focused and modular.
- Run `npm test` before submitting a PR and ensure all tests pass.
- Do not commit `dist/` build artifacts or private keys.
