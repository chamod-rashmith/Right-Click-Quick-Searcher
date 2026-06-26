# 🚀 Web Store Release Guide

This guide describes how to run verification tests, build a production bundle, and submit the **Right-Click Quick Searcher** extension to the Chrome Web Store and Firefox Add-ons repository.

---

## 🛠️ 1. Developer Commands

Before submitting the extension to any web store, you must run the verification checks and package the build.

### Running Tests
To run all unit tests and automated release checks:
```bash
npm test
```
*This command runs `test/unit.test.js` (business logic) and `test/release.test.js` (manifest, icons, resource links, and security leak check).*

### Creating the Release Bundle
To generate a clean production-ready `.zip` archive:
```bash
npm run package
```
*This command runs `scripts/package.js` which automatically copies only the distribution files into a temporary folder, compresses them into `dist/right-click-quick-searcher-v1.0.zip`, and cleans up. Files like `scripts/`, `test/`, `license.key`, `private.pem`, and `.git/` are excluded for security and compliance.*

---

## 🔒 2. Security & Licensing Checklist

- **Private Key (`scripts/private.pem`)**: This key is used to sign offline licenses for the Premium tier. **Never** include this key in the zip bundle submitted to the web stores. The packaging script handles this automatically.
- **Embedded Public Key**: The public key is safely embedded in `popup/premium.js` to cryptographically verify license keys offline. No secret details are leaked in the client-side code.

---

## 🌐 3. Chrome Web Store Submission

When uploading the ZIP to the [Chrome Developer Dashboard](https://developer.chrome.com/docs/webstore/publish/):

### A. Host Permissions Justification
Chrome Web Store reviewers require a clear reason for requesting `<all_urls>` permission. Use this justification:
> *"The extension requires access to all URLs to inject a lightweight content script that displays a floating search bubble helper above selected text on any webpage. This allows premium users to instantly search their highlighted queries without relying on the context menu."*

### B. User Data Privacy
- Under **Privacy Practices**, declare that the extension does not collect or transmit user data to external servers. All search history and configuration data remain strictly inside the user's local browser storage (`chrome.storage.local` and `chrome.storage.sync`).

### C. Visual Assets Checklist
- **Store Icon**: 128x128 PNG (from `icons/icon128.png`).
- **Promotional Tile**: 440x280 PNG.
- **Screenshots**: At least one 1280x800 or 640x400 PNG showing the options popup, and one showing the floating search bubble in action.

---

## 🦊 4. Firefox Add-ons (AMO) Submission

When submitting to the [Firefox Add-on Developer Hub](https://addons.mozilla.org/developers/):

- **Source Code Upload**: Firefox will ask: *"Does your add-on use bundled, minified or generated code?"*
- **Response**: Answer **No**. The extension is written in standard (Vanilla) HTML, CSS, and JavaScript. The zip archive contains readable, unminified code that Firefox reviewers can inspect directly.
