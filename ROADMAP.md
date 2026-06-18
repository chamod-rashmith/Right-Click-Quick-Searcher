# 🗺️ Right-Click Quick Searcher - Product Roadmap

This roadmap outlines the plan for the development phases of **Right-Click Quick Searcher**, detailing upcoming free enhancements and premium (Pro) version features.

---

## 📅 Roadmap Overview

```mermaid
graph TD
    A[Phase 1: Stable Release - Current] --> B[Phase 2: Enhanced UI & Presets - Free]
    B --> C[Phase 3: Premium Pro Features - Paid]
    C --> D[Phase 4: AI & Sync Ecosystem]
```

---

## 🟢 Phase 1: Stable Release (Current Version)
*Focus: Core functionality, settings synchronization, and modern look.*

- [x] **Manifest V3 Core**: Lightweight execution using a modern background service worker.
- [x] **Manage Engines**: Enable, disable, add, and delete search engines.
- [x] **Dynamic Updates**: Context menus rebuild instantly when settings change.
- [x] **Emoji Visual Indicators**: Unicode emojis automatically prepended to menu items (e.g. 📊, 📖, 💬).
- [x] **Fluent UI Settings**: Modern settings popup using Plus Jakarta Sans typography, micro-animations, and iOS-style toggles.
- [x] **Automatic Favicons**: Resolves and renders site logos using the Google Favicon Service.

---

## 🟡 Phase 2: Enhanced Productivity (Upcoming Free Updates)
*Focus: Improving user efficiency and ease of customization.*

### 📋 Custom Ordering & Presets Library
- [x] **Drag & Drop Reordering**: Let users drag search engines in the settings popup to reorder how they appear in the right-click menu.
- [x] **Preset Library**: Add a "Recommended Engines" catalog where users can add engines (e.g., GitHub, DuckDuckGo, Reddit, YouTube, Amazon) with a single click instead of typing URLs manually.
- [x] **Search History Dashboard**: A local log of search terms with simple export and clear functions.

### 🎨 Visual & UX Improvements
- **Theme Support**: Standard dark theme toggling for the popup to match system preferences.
- **Icon Selector**: Allow users to choose custom emojis or upload an icon when adding/editing custom search engines.

---

## 💎 Phase 3: Premium (Pro) Tier Plan
*Focus: Advanced power-user utilities and premium customization options.*

### 🛠️ Key Premium Features

#### 1. [x] 📂 Custom Sub-Menus & Nested Groups
- Group search engines into custom categories (e.g., "Documentation", "Dev Tools", "Entertainment").
- In the right-click menu, these show up as sub-menus, keeping the main context menu clean.
- *Example*: Right-click ➔ `Search Docs...` ➔ `MDN`, `StackOverflow`, `W3Schools`.

#### 2. [x] ⚡ Multi-Search (Concurrent Tabs)
- [x] Perform a search across multiple engines simultaneously.
- [x] Users can create "Search Groups" (e.g., a "Code Dev" group comprising StackOverflow & MDN). Clicking the group opens search results in separate tabs with one click.

#### 3. [x] 🫧 Inline Hover Search Bubble
- [x] A sleek, floating selection tooltip (popup widget) that appears directly above highlighted text (similar to Google Translate or Medium's highlight widget).
- [x] Click any search engine icon in the tooltip instantly without right-clicking.

#### 4. [x] ⌨️ Custom Keyboard Shortcuts (Hotkeys)
- [x] Highlight text and press a custom combination (e.g., `Alt + G` for Google, `Alt + W` for Wikipedia) to search instantly.

---

## 🚀 Phase 4: AI Integration & Sync (Pro Tier Ecosystem)
*Focus: Cloud-based and AI-powered intelligence.*

### 🤖 AI Search & Summarization
- **AI Search Engines**: Add a prompt engine connected to Gemini, Claude, or ChatGPT.
- **Right-Click & Explain**: Send highlighted code or text directly to an AI API. The explanation shows up inside a beautiful custom side-panel in Chrome.

### ☁️ Cloud Sync & Sync Groups
- Save custom search engines, presets, and history to the cloud.
- Automatically sync settings across multiple computers (e.g., work and home laptops) using a premium account login.

---

## 🔒 Proposed Premium Monetization Model

To balance user adoption with sustainable development:

| Feature Tier | Free Version | Premium Version ($1.99/mo or $12 Lifetime) |
| :--- | :---: | :---: |
| **Max Custom Engines** | Up to 5 custom | Unlimited |
| **Default Presets** | Yes | Yes |
| **Menu Reordering** | Yes | Yes |
| **Custom Subfolders/Grouping** | ❌ (Flat menu only) | Yes |
| **Multi-Search (One click, multi-tab)**| ❌ | Yes |
| **Floating Hover Bubble** | ❌ | Yes |
| **Custom Hotkeys** | ❌ | Yes |
| **AI Side-panel Search** | ❌ | Yes (Bring Your Own API Key or Premium Credits) |
| **Cross-Device Cloud Sync** | ❌ (Local storage only) | Yes |
