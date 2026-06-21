# 🗺️ Right-Click Quick Searcher - Product Roadmap

Welcome to the official roadmap for **Right-Click Quick Searcher**. This document outlines our past achievements, current work, and future vision. We are committed to building the ultimate search efficiency tool for developers, researchers, and power users.

> [!NOTE]
> The current status of development is tracked in real-time. We categorise our roadmap into distinct phases targeting core features, productivity enhancements, premium power-tools, AI integrations, and team sync ecosystems.

---

## 📊 Roadmap Overview

```mermaid
flowchart TD
    classDef done fill:#22c55e,stroke:#15803d,stroke-width:2px,color:#fff;
    classDef inprogress fill:#eab308,stroke:#a16207,stroke-width:2px,color:#000;
    classDef planned fill:#3b82f6,stroke:#1d4ed8,stroke-width:2px,color:#fff;

    P1["Phase 1: Core Stable Release<br/>(Q3 - Q4 2025)<br/>🟢 100% Completed"]:::done
    P2["Phase 2: Enhanced UI & Presets (Free)<br/>(Q1 - Q3 2026)<br/>🟡 75% Completed"]:::inprogress
    P3["Phase 3: Premium Pro Activation (Paid)<br/>(Q1 - Q2 2026)<br/>🟢 100% Completed"]:::done
    P4["Phase 4: AI & Cloud Sync (Pro)<br/>(Q4 2026 - Q1 2027)<br/>🔵 Planned"]:::planned
    P5["Phase 5: Power-User & Enterprise (Pro)<br/>(Q2 - Q4 2027)<br/>🔵 Planned"]:::planned

    P1 --> P2
    P1 --> P3
    P2 --> P4
    P3 --> P4
    P4 --> P5
```

---

## 📈 Current Progress Dashboard

- **Phase 1: Core Stable Release** — `██████████` **100% Completed**
- **Phase 2: Enhanced UI & Presets (Free)** — `████████░░` **80% In Progress**
- **Phase 3: Premium Pro Activation (Paid)** — `██████████` **100% Completed**
- **Phase 4: AI & Cloud Sync (Pro)** — `░░░░░░░░░░` **0% Planned**
- **Phase 5: Power-User & Enterprise (Pro)** — `░░░░░░░░░░` **0% Planned**

---

## 🟢 Phase 1: Core Stable Release (Q3 - Q4 2025)
*Focus: Foundation of the extension, context menu builder, and modern popup settings dashboard.*

- [x] **Manifest V3 Core** `[DONE 🟢]` — Lightweight, secure execution using a modern background service worker.
- [x] **Dynamic Context Menus** `[DONE 🟢]` — Menus rebuild instantly in real-time when toggles or custom engines are changed.
- [x] **Search Engine Management** `[DONE 🟢]` — Easily enable, disable, add, and delete search engines.
- [x] **Emoji Visual Indicators** `[DONE 🟢]` — Unicode emojis prepended to search engines in the context menu for easy visual scanning (e.g. 📊, 📖, 💬).
- [x] **Automatic Favicon Fetcher** `[DONE 🟢]` — Retrieves high-res site favicons using the Google Favicon Service API.
- [x] **Fluent UI Dashboard** `[DONE 🟢]` — Stunning glassmorphic settings page using Plus Jakarta Sans typography, micro-interactions, and iOS-style smooth toggles.

---

## 🟡 Phase 2: Enhanced UI & Presets (Free Tier) (Q1 - Q3 2026)
*Focus: Streamlining configuration and making setup effortless for all users.*

- [x] **Drag & Drop Reordering** `[DONE 🟢 - Q1 2026]` — Reorder engines in the settings dashboard to control context menu appearance order.
- [x] **Preset Library Catalog** `[DONE 🟢 - Q1 2026]` — Quick-add catalog with popular presets (GitHub, DuckDuckGo, Reddit, YouTube, MDN, StackOverflow) in one click.
- [x] **Local Search History Dashboard** `[DONE 🟢 - Q1 2026]` — A local log of search terms with export, search, and clear functions.
- [ ] **Standard Theme Support** `[IN PROGRESS 🟡 - Target Q3 2026]` — Toggling between Light, Dark, and System theme preferences with automatic style matching.
- [ ] **Custom Emoji & Icon Selector** `[IN PROGRESS 🟡 - Target Q3 2026]` — Choose from a built-in emoji list or upload custom icons when creating/editing custom search engines.
- [ ] **Quick Settings Backup (Import/Export)** `[PLANNED 🔵 - Target Q3 2026]` — Export and import settings (engines, active toggles) to a local JSON file to backup or share config easily. *(NEW SUGGESTION)*
- [x] **Local Search Analytics** `[DONE 🟢 - Q2 2026]` — A private, interactive statistics panel showing search trends and engine usage frequency. *(NEW SUGGESTION)*

---

## 💎 Phase 3: Premium Pro Activation (Paid Tier) (Q1 - Q2 2026)
*Focus: Premium productivity, deep browser integrations, and advanced workflow utilities.*

- [x] **Premium Activation & Verification** `[DONE 🟢 - Q2 2026]` — A secure offline cryptographic verification system using `.key` files generated from Ko-fi purchases.
- [x] **Custom Sub-menus & Grouping** `[DONE 🟢 - Q2 2026]` — Nest search engines into custom categories (e.g., "Dev Tools", "Reference") to clean up the main context menu.
- [x] **Multi-Search (Concurrent Tabs)** `[DONE 🟢 - Q2 2026]` — Create custom "Search Groups" to open searches in multiple tabs/engines simultaneously with one click.
- [x] **Inline Hover Search Bubble** `[DONE 🟢 - Q2 2026]` — A sleek, floating highlight widget that appears above text selection, allowing instant searches without right-clicking.
- [x] **Custom Keyboard Shortcuts (Hotkeys)** `[DONE 🟢 - Q2 2026]` — Configure keyboard shortcuts (e.g., `Alt + 1` to search selected text on Google) for ultimate speed.

---

## 🚀 Phase 4: AI Integration & Cloud Sync (Q4 2026 - Q1 2027)
*Focus: Deep AI capabilities and multi-device coordination.*

- [ ] **AI Summarization & Side-panel** `[PLANNED 🔵 - Target Q4 2026]` — Select text or code, right-click to "Explain/Summarize", and view response in a custom Chrome side-panel (Gemini, Claude, GPT integration).
- [ ] **Smart Clipboard Searcher** `[PLANNED 🔵 - Target Q4 2026]` — Trigger a quick search on whatever text is currently inside the system clipboard using a hotkey, bypassing text selection. *(NEW SUGGESTION)*
- [ ] **Cross-Device Cloud Sync** `[PLANNED 🔵 - Target Q1 2027]` — Encrypted syncing of custom engines, hotkeys, and groups across multiple browser installations via Supabase auth.
- [ ] **Custom CSS Hover Bubble Styling** `[PLANNED 🔵 - Target Q1 2027]` — Fully style the inline hover bubble (transparency, border radius, backgrounds) to match any desktop theme. *(NEW SUGGESTION)*

---

## ⚡ Phase 5: Power-User Automation & Enterprise (Q2 - Q4 2027)
*Focus: Advanced scripting, proxy capabilities, and collaborative workspaces.*

- [ ] **Search Query Scripting (JS)** `[PLANNED 🔵 - Target Q2 2027]` — Define custom JS helper functions to transform, clean, or enrich selected queries before routing them to the search engine. *(NEW SUGGESTION)*
- [ ] **PDF Bubble Search (PDF.js)** `[PLANNED 🔵 - Target Q2 2027]` — Integrate a custom PDF viewer using PDF.js to support the floating hover search bubble inside PDF files (bypassing Chrome's built-in PDF viewer limitations). *(NEW SUGGESTION)*
- [ ] **Private / Incognito Routing** `[PLANNED 🔵 - Target Q3 2027]` — Configure certain engines or search actions to open in Incognito/Private tabs automatically for privacy. *(NEW SUGGESTION)*
- [ ] **Enterprise Shared Repositories** `[PLANNED 🔵 - Target Q4 2027]` — Enable organizations to host and sync internal custom search engines (Jira, Wiki, Internal Directory) from a central team repository. *(NEW SUGGESTION)*

---

## 🔒 Pro vs Free Feature Matrix

| Feature | Free Version | Premium Pro ($1.99/mo or $12 Lifetime) | Status |
| :--- | :---: | :---: | :---: |
| **Max Custom Engines** | Up to 5 custom | Unlimited | Completed 🟢 |
| **Default Presets Catalog** | Yes | Yes | Completed 🟢 |
| **Menu Reordering (Drag & Drop)**| Yes | Yes | Completed 🟢 |
| **Standard Themes (Light/Dark)** | Yes | Yes | In Progress 🟡 |
| **Custom Emoji / Icons Selector**| Yes | Yes | In Progress 🟡 |
| **Import / Export Settings** | Yes (Local JSON) | Yes | Planned 🔵 |
| **Local Search Analytics** | Yes | Yes (Detailed Graphs) | Completed 🟢 |
| **Custom Subfolders / Sub-menus**| ❌ (Flat menu only) | Yes | Completed 🟢 |
| **Multi-Search (Concurrent tabs)**| ❌ | Yes | Completed 🟢 |
| **Floating Hover Bubble** | ❌ | Yes | Completed 🟢 |
| **PDF Bubble Search (PDF.js)** | ❌ | Yes | Planned 🔵 |
| **Custom Hotkeys / Shortcuts** | ❌ | Yes | Completed 🟢 |
| **Smart Clipboard Searcher** | ❌ | Yes | Planned 🔵 |
| **Custom CSS Hover Bubble** | ❌ | Yes | Planned 🔵 |
| **AI Explain & Side-panel** | ❌ | Yes (Bring Your Own API Key) | Planned 🔵 |
| **Cross-Device Cloud Sync** | ❌ (Local storage only) | Yes | Planned 🔵 |
| **Search Query Scripting (JS)** | ❌ | Yes | Planned 🔵 |
| **Private / Incognito Routing** | ❌ | Yes | Planned 🔵 |
| **Enterprise Team Sync** | ❌ | Yes | Planned 🔵 |

---

> [!TIP]
> **To activate Premium Pro:** Go to the extension settings, head to the "Premium" tab, and upload your Ko-fi transaction `license.key` file. Thank you for supporting the project!
