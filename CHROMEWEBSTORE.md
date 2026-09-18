# Chrome Web Store Listing — Right-Click Quick Searcher

> **Single Source of Truth** for the Chrome Developer Dashboard submission, permissions justifications, store description copy, privacy disclosures, and pre-publish verification.

---

## 1. Store Metadata & Details

| Field | Value | Notes |
| :--- | :--- | :--- |
| **Extension Name** | `Right-Click Quick Searcher` | Max 45 characters. |
| **Short Description** | `Highlight text and right-click to search across your favorite or custom search engines instantly.` | Max 132 characters (Current: 89 chars). |
| **Current Version** | `1.1` | Matches `manifest.json`. |
| **Category** | `Productivity` / `Search Tools` | Chrome Web Store Category. |
| **Default Language** | `English` | |
| **Privacy Policy Live URL** | `https://chamod-rashmith.github.io/Right-Click-Quick-Searcher/privacy-policy.html` *(or your hosted GitHub Pages URL)* | Required by Chrome Web Store. |
| **Support / Repository URL** | `https://github.com/chamod-rashmith/Right-Click-Quick-Searcher` | |

---

## 2. Store Listing Copy (Detailed Description)

```markdown
⚡ Supercharge your browsing workflow with Right-Click Quick Searcher!

Highlight any text on any webpage and instantly search across your favorite search engines via the context menu, customizable hotkeys, or an ultra-sleek floating hover bubble.

━━━━━━━━━━━━━━━━━━━━━
🌟 KEY FEATURES (100% FREE)
━━━━━━━━━━━━━━━━━━━━━
🔍 Instant Context Menu Searches:
• Pre-configured with popular search engines ready out of the box.
• Right-click any highlighted word or sentence to search immediately in a new tab.

⚙️ Unlimited Custom Search Engines:
• Add your own search providers, documentation hubs, or internal tools using %s URL templates.
• Enable, disable, or delete search engines at any time.

✨ Floating Quick-Search Bubble:
• A sleek, glassmorphic search widget that appears directly above your highlighted text.
• One-click search without opening the context menu.
• Dynamic size switcher (Small / Medium / Large).

⌨️ Customizable Selection Hotkeys:
• Assign custom keyboard shortcuts (e.g., Alt + G, Ctrl + Shift + Y) to instantly trigger specific search engines on selected text.

📂 Category & Search Group Organization:
• Organize search engines into tidy sub-menus.
• Multi-Search Groups: Launch searches across multiple engines simultaneously in one click.

📊 Search History & Quick Analytics:
• View recent searches, copy queries, or re-run searches instantly with local timestamp tracking.

🛡️ Privacy First & 100% Offline Capable:
• Zero tracking, zero telemetry, and zero third-party analytics.
• All custom configurations and search history remain strictly on your local machine / Chrome Sync.

━━━━━━━━━━━━━━━━━━━━━
🔒 PERMISSIONS & PRIVACY
━━━━━━━━━━━━━━━━━━━━━
• contextMenus: Required to create the right-click search options.
• storage: Required to safely save your custom engines, hotkeys, and preferences locally.
• content_scripts: Required to display the optional floating search bubble above selected text.

No personal data is collected or transmitted. Period.
```

---

## 3. Permissions Justifications (CWS Submission Form)

When filling out the **Privacy & Practices** tab in the Chrome Developer Dashboard, provide these exact plain-English explanations:

| Permission | Purpose & Reviewer Justification |
| :--- | :--- |
| **`contextMenus`** | Used exclusively to add right-click search items (and organized categories/groups) for highlighted text, enabling users to query selected engines directly from the context menu. |
| **`storage`** | Used to store user configuration data (enabled search engines, custom search URLs, hotkey mappings, search history, and bubble size preferences) via `chrome.storage.sync` and `chrome.storage.local`. No personal identification data is stored. |
| **`content_scripts` (`<all_urls>`)** | Used to detect text selection on web pages and display the optional floating quick-search bubble directly above selected text, as well as handle in-page selection hotkeys. |

---

## 4. Privacy & Data Handling Disclosures

In the **Developer Dashboard > Data Usage**:
* **Do you collect user data?** `No`
* **Single Purpose Description**: 
  > *"Right-Click Quick Searcher allows users to quickly search selected webpage text on custom or pre-configured search engines through context menus, shortcuts, and a floating UI bubble."*
* **Compliance Checks**:
  - [x] Does not sell user data.
  - [x] Does not use or transfer user data for purposes unrelated to the extension's core functionality.
  - [x] Does not use or transfer user data to determine creditworthiness or for lending purposes.

---

## 5. Promotional & Screenshot Assets Checklist

| Asset | Required Dimensions | Purpose | Status |
| :--- | :--- | :--- | :--- |
| **Small Store Icon** | `128×128 px` | Provided in `icons/icon128.png` | ✅ Ready |
| **Screenshot 1 (Context Menu)** | `1280×800 px` or `640×400 px` | Main context menu searching in action | ⏳ To capture |
| **Screenshot 2 (Popup Settings)** | `1280×800 px` or `640×400 px` | Custom search engine manager & options | ⏳ To capture |
| **Screenshot 3 (Floating Bubble)** | `1280×800 px` or `640×400 px` | Floating quick search bubble on webpage | ⏳ To capture |
| **Promo Tile (Small - Optional)**| `440×280 px` | Chrome Web Store recommendation cards | ⏳ Optional |
| **Marquee Tile (Large - Optional)**| `1400×560 px`| Featured banner on Chrome Web Store | ⏳ Optional |

---

## 6. Release Build & Packaging

Build command:
```bash
npm run package
```
* **Output Archive**: `dist/right-click-quick-searcher-v1.1.zip`
* **Verified Exclusions**: Developer scripts (`scripts/`), private keys (`scripts/private.pem`), digital product files (`license.key`), tests (`test/`), `.git/`, and `.gitignore` are excluded from the final ZIP archive.

---

## 7. Version History

| Version | Date | Changes Summary |
| :--- | :--- | :--- |
| `1.1` | September 2026 | Unlocked all Pro features for free (Multi-Search Groups, Inline Hover Search Bubble, Hotkeys, Categories). Upgraded UI, streamlined options, and updated packaging. |
| `1.0` | August 2026 | Initial public release with search engine manager, context menus, and offline license verification. |

