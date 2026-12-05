/**
 * Right-Click Quick Searcher - Inline Hover Search Bubble
 * Injected content script to display a floating search widget above selected text.
 */

const DEFAULT_ENGINES = [
  { id: "google", name: "Google", url: "https://www.google.com/search?q=%s", enabled: true, isDefault: true },
  { id: "wikipedia", name: "Wikipedia", url: "https://en.wikipedia.org/wiki/Special:Search?search=%s", enabled: true, isDefault: true },
  { id: "youtube", name: "YouTube", url: "https://www.youtube.com/results?search_query=%s", enabled: true, isDefault: true },
  { id: "duckduckgo", name: "DuckDuckGo", url: "https://duckduckgo.com/?q=%s", enabled: true, isDefault: true }
];

let isPremium = true; // All features unlocked for free in v1.1
let isBubbleEnabled = true;
let isHotkeysEnabled = true;
let hotkeys = {};
let engines = [];
let bubbleSize = "medium";
let currentSelectionRect = null;

// Emoji fallback mapper matching background worker
function getEngineEmoji(engine) {
  const id = (engine.id || "").toLowerCase();
  const name = (engine.name || "").toLowerCase();
  const url = (engine.url || "").toLowerCase();

  if (id.includes("mathworks") || name.includes("mathworks")) return "ðŸ“Š";
  if (id.includes("wikipedia") || name.includes("wikipedia")) return "ðŸ“–";
  if (id.includes("mdn") || name.includes("mdn")) return "ðŸŒ";
  if (id.includes("stackoverflow") || name.includes("stack overflow") || name.includes("stack-overflow")) return "ðŸ’¬";
  if (id.includes("google") || name.includes("google")) return "ðŸ”";
  if (id.includes("youtube") || name.includes("youtube") || name.includes("you tube")) return "ðŸŽ¥";
  if (id.includes("github") || name.includes("github")) return "ðŸ’»";
  if (id.includes("reddit") || name.includes("reddit")) return "ðŸ¤–";
  if (id.includes("twitter") || name.includes("twitter") || id === "x" || name === "x") return "ðŸ¦";
  if (id.includes("bing") || name.includes("bing")) return "ðŸ”Ž";
  if (id.includes("yahoo") || name.includes("yahoo")) return "ðŸŸ£";
  if (id.includes("amazon") || name.includes("amazon")) return "ðŸ›’";

  if (name.includes("search") || url.includes("search")) return "ðŸ”";
  if (name.includes("doc") || url.includes("doc") || name.includes("wiki") || url.includes("wiki")) return "ðŸ“š";
  if (name.includes("code") || name.includes("dev") || url.includes("developer")) return "ðŸ’»";
  if (name.includes("video") || name.includes("watch") || url.includes("video")) return "ðŸŽ¬";
  if (name.includes("social") || name.includes("chat") || name.includes("forum")) return "ðŸ’¬";
  
  return "ðŸš€";
}

// Helper to check if the extension context is still valid (not reloaded/invalidated)
function isContextValid() {
  return typeof chrome !== "undefined" && chrome.runtime && !!chrome.runtime.id;
}

// Remove event listeners when extension context is invalidated
function cleanupListeners() {
  document.removeEventListener("mouseup", handleMouseUp);
  document.removeEventListener("selectionchange", handleSelectionChange);
  window.removeEventListener("scroll", handleScroll);
  document.removeEventListener("keydown", handleKeyDown);
}

// Load configurations on initialization
function loadSettingsAndInitialize() {
  if (!isContextValid()) return;
  try {
    chrome.storage.sync.get(["premiumActive", "bubbleEnabled", "hotkeysEnabled", "hotkeys", "engines", "bubbleSize"], (data) => {
      if (chrome.runtime.lastError) return;
      isPremium = true; // All features unlocked for free in v1.1
      isBubbleEnabled = data.bubbleEnabled !== false;
      isHotkeysEnabled = data.hotkeysEnabled !== false;
      hotkeys = data.hotkeys || {};
      engines = data.engines || DEFAULT_ENGINES;
      bubbleSize = data.bubbleSize || "medium";
    });
  } catch (e) {
    cleanupListeners();
  }
}

// Listen for settings modifications
try {
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (!isContextValid()) {
      cleanupListeners();
      return;
    }
    if (areaName === "sync") {
      isPremium = true;
      if (changes.bubbleEnabled) {
        isBubbleEnabled = changes.bubbleEnabled.newValue !== false;
      }
      if (changes.hotkeysEnabled) {
        isHotkeysEnabled = changes.hotkeysEnabled.newValue !== false;
      }
      if (changes.hotkeys) {
        hotkeys = changes.hotkeys.newValue || {};
      }
      if (changes.engines) {
        engines = changes.engines.newValue || DEFAULT_ENGINES;
      }
      if (changes.bubbleSize) {
        bubbleSize = changes.bubbleSize.newValue || "medium";
        updateOpenBubbleSize(bubbleSize);
      }
    }
  });
} catch (e) {
  cleanupListeners();
}

// Setup event listeners
document.addEventListener("mouseup", handleMouseUp);
document.addEventListener("selectionchange", handleSelectionChange);
window.addEventListener("scroll", handleScroll, { passive: true });
document.addEventListener("keydown", handleKeyDown);

let selectionTimeout = null;

function handleScroll() {
  if (!isContextValid()) {
    cleanupListeners();
    return;
  }
  hideBubble();
}

function handleSelectionChange() {
  if (!isContextValid()) {
    cleanupListeners();
    return;
  }
  // Clear any existing timeout
  if (selectionTimeout) clearTimeout(selectionTimeout);
  
  // If the selection collapses/clears, dismiss the bubble smoothly after a short delay
  selectionTimeout = setTimeout(() => {
    const selection = window.getSelection();
    if (selection.isCollapsed || !selection.toString().trim()) {
      hideBubble();
    }
  }, 120);
}

function handleMouseUp(e) {
  if (!isContextValid()) {
    cleanupListeners();
    return;
  }
  // Check if bubble is enabled
  if (!isBubbleEnabled) {
    return;
  }
  
  // Guard click inside the bubble container itself so it doesn't trigger dismissal
  const container = document.getElementById("quick-search-bubble-container");
  if (container && container.contains(e.target)) {
    return;
  }
  
  // Wait a millisecond tick so text selection registers fully
  setTimeout(() => {
    if (!isContextValid()) {
      cleanupListeners();
      return;
    }
    const selection = window.getSelection();
    const text = selection.toString().trim();
    
    if (!text) {
      hideBubble();
      return;
    }
    
    if (selection.rangeCount === 0) return;
    
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    
    // Guard against empty selections (e.g. clicking but not selecting text)
    if (rect.width === 0 || rect.height === 0) {
      hideBubble();
      return;
    }
    
    // Query active search engines and size preference
    try {
      chrome.storage.sync.get(["engines", "bubbleSize"], (data) => {
        if (!isContextValid()) {
          cleanupListeners();
          return;
        }
        if (chrome.runtime.lastError) return;

        const activeEngines = (data.engines || DEFAULT_ENGINES).filter(engine => engine.enabled);
        
        if (activeEngines.length === 0) {
          hideBubble();
          return;
        }
        
        bubbleSize = data.bubbleSize || "medium";
        renderBubbleUI(activeEngines, text, rect, bubbleSize);
      });
    } catch (err) {
      cleanupListeners();
    }
  }, 0);
}


function handleKeyDown(e) {
  if (!isContextValid()) {
    cleanupListeners();
    return;
  }
  if (!isHotkeysEnabled) return;

  // Verify that text selection exists and is not empty
  const selection = window.getSelection();
  const text = selection.toString().trim();
  if (!text) return;

  // Ignore keyboard shortcut if user is focusing an input, textarea or contenteditable element
  const activeEl = document.activeElement;
  if (activeEl && (
    activeEl.tagName === "INPUT" ||
    activeEl.tagName === "TEXTAREA" ||
    activeEl.isContentEditable
  )) {
    return;
  }

  // Iterate over registered hotkeys
  const activeEngines = engines.length > 0 ? engines : DEFAULT_ENGINES;

  for (const [engineId, hotkey] of Object.entries(hotkeys)) {
    if (!hotkey) continue;

    // Check key match (case-insensitive)
    const keyMatch = e.key.toLowerCase() === hotkey.key.toLowerCase();
    const ctrlMatch = !!e.ctrlKey === !!hotkey.ctrlKey;
    const altMatch = !!e.altKey === !!hotkey.altKey;
    const shiftMatch = !!e.shiftKey === !!hotkey.shiftKey;
    const metaMatch = !!e.metaKey === !!hotkey.metaKey;

    if (keyMatch && ctrlMatch && altMatch && shiftMatch && metaMatch) {
      // Find the engine and ensure it is enabled
      const engine = activeEngines.find(eng => eng.id === engineId);
      if (engine && engine.enabled) {
        e.preventDefault();
        e.stopPropagation();

        const encodedText = encodeURIComponent(text);
        const targetUrl = engine.url.replace("%s", encodedText);

        try {
          chrome.runtime.sendMessage({
            action: "openSearchTab",
            url: targetUrl,
            query: text,
            engineName: engine.name
          });
        } catch (err) {
          cleanupListeners();
        }
        break;
      }
    }
  }
}

// Self-Initialize
loadSettingsAndInitialize();
