/**
 * Right-Click Quick Searcher - Inline Hover Search Bubble
 * Injected content script to display a floating search widget above selected text.
 */

const DEFAULT_ENGINES = [
  { id: "mathworks", name: "MathWorks", url: "https://www.mathworks.com/search/site_search.html?q=%s", enabled: true, isDefault: true },
  { id: "wikipedia", name: "Wikipedia", url: "https://en.wikipedia.org/wiki/Special:Search?search=%s", enabled: true, isDefault: true },
  { id: "mdn", name: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/search?q=%s", enabled: true, isDefault: true },
  { id: "stackoverflow", name: "Stack Overflow", url: "https://stackoverflow.com/search?q=%s", enabled: true, isDefault: true },
  { id: "google", name: "Google", url: "https://www.google.com/search?q=%s", enabled: true, isDefault: true }
];

let isPremium = false;
let isBubbleEnabled = false;
let isHotkeysEnabled = false;
let hotkeys = {};
let engines = [];

// Emoji fallback mapper matching background worker
function getEngineEmoji(engine) {
  const id = (engine.id || "").toLowerCase();
  const name = (engine.name || "").toLowerCase();
  const url = (engine.url || "").toLowerCase();

  if (id.includes("mathworks") || name.includes("mathworks")) return "📊";
  if (id.includes("wikipedia") || name.includes("wikipedia")) return "📖";
  if (id.includes("mdn") || name.includes("mdn")) return "🌐";
  if (id.includes("stackoverflow") || name.includes("stack overflow") || name.includes("stack-overflow")) return "💬";
  if (id.includes("google") || name.includes("google")) return "🔍";
  if (id.includes("youtube") || name.includes("youtube") || name.includes("you tube")) return "🎥";
  if (id.includes("github") || name.includes("github")) return "💻";
  if (id.includes("reddit") || name.includes("reddit")) return "🤖";
  if (id.includes("twitter") || name.includes("twitter") || id === "x" || name === "x") return "🐦";
  if (id.includes("bing") || name.includes("bing")) return "🔎";
  if (id.includes("yahoo") || name.includes("yahoo")) return "🟣";
  if (id.includes("amazon") || name.includes("amazon")) return "🛒";

  if (name.includes("search") || url.includes("search")) return "🔍";
  if (name.includes("doc") || url.includes("doc") || name.includes("wiki") || url.includes("wiki")) return "📚";
  if (name.includes("code") || name.includes("dev") || url.includes("developer")) return "💻";
  if (name.includes("video") || name.includes("watch") || url.includes("video")) return "🎬";
  if (name.includes("social") || name.includes("chat") || name.includes("forum")) return "💬";
  
  return "🚀";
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
    chrome.storage.sync.get(["premiumActive", "bubbleEnabled", "hotkeysEnabled", "hotkeys", "engines"], (data) => {
      if (chrome.runtime.lastError) return;
      isPremium = !!data.premiumActive;
      isBubbleEnabled = data.bubbleEnabled !== false;
      isHotkeysEnabled = data.hotkeysEnabled !== false;
      hotkeys = data.hotkeys || {};
      engines = data.engines || DEFAULT_ENGINES;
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
      if (changes.premiumActive) {
        isPremium = !!changes.premiumActive.newValue;
      }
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
  // Gatekeep feature for Premium Users only
  if (!isPremium || !isBubbleEnabled) {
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
    
    // Query active search engines
    try {
      chrome.storage.sync.get("engines", (data) => {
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
        
        renderBubbleUI(activeEngines, text, rect);
      });
    } catch (err) {
      cleanupListeners();
    }
  }, 0);
}

function renderBubbleUI(engines, text, rect) {
  let container = document.getElementById("quick-search-bubble-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "quick-search-bubble-container";
    container.style.position = "absolute";
    container.style.zIndex = "2147483647";
    container.style.pointerEvents = "none";
    document.body.appendChild(container);
  }
  
  // Attach Shadow DOM to prevent host page CSS styling leaks
  const shadow = container.shadowRoot || container.attachShadow({ mode: "open" });
  shadow.innerHTML = "";
  
  // Inject Scoped Stylesheet
  const styleBlock = document.createElement("style");
  styleBlock.textContent = `
    .bubble-wrapper {
      opacity: 0;
      transform: scale(0.85) translate(-50%, 8px);
      transform-origin: top center;
      transition: opacity 0.18s cubic-bezier(0.34, 1.56, 0.64, 1), transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1);
      position: absolute;
      left: 0;
      top: 0;
      pointer-events: none;
    }
    .bubble-wrapper.visible {
      opacity: 1;
      transform: scale(1) translate(-50%, 0);
      pointer-events: auto;
    }
    .bubble-wrapper.visible.below {
      transform-origin: bottom center;
    }
    .bubble {
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(15, 23, 42, 0.94);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 9999px;
      padding: 8px 12px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.35), 0 8px 16px -6px rgba(0, 0, 0, 0.3);
      height: 44px;
      box-sizing: border-box;
    }
    .btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: none;
      background: rgba(255, 255, 255, 0.08);
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      padding: 0;
      color: white;
    }
    .btn:hover {
      background: rgba(255, 255, 255, 0.24);
      transform: translateY(-2px);
      box-shadow: 0 4px 10px rgba(245, 158, 11, 0.35);
    }
    .btn:active {
      transform: scale(0.92) translateY(-1px);
    }
    .btn img {
      width: 18px;
      height: 18px;
      border-radius: 3px;
      object-fit: contain;
    }
    .btn .emoji {
      font-size: 15px;
      line-height: 1;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    /* Sleek Scoped Tooltips */
    .btn::after {
      content: attr(data-tooltip);
      position: absolute;
      bottom: 100%;
      left: 50%;
      transform: translateX(-50%) translateY(-6px) scale(0.95);
      background: rgba(15, 23, 42, 0.98);
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.15);
      padding: 5px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
      font-weight: 600;
      white-space: nowrap;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.12s, transform 0.12s;
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
      letter-spacing: 0.02em;
    }
    .btn:hover::after {
      opacity: 1;
      transform: translateX(-50%) translateY(-6px) scale(1);
    }
    
    /* Flip tooltip when bubble is rendering below selection */
    .below .btn::after {
      bottom: auto;
      top: 100%;
      transform: translateX(-50%) translateY(6px) scale(0.95);
    }
    .below .btn:hover::after {
      opacity: 1;
      transform: translateX(-50%) translateY(6px) scale(1);
    }
  `;
  shadow.appendChild(styleBlock);
  
  const wrapper = document.createElement("div");
  wrapper.className = "bubble-wrapper";
  
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  
  engines.forEach((engine) => {
    const btn = document.createElement("button");
    btn.className = "btn";
    btn.setAttribute("data-tooltip", `${engine.name}`);
    
    let domain = "google.com";
    try {
      domain = new URL(engine.url).hostname;
    } catch(e) {}
    
    // Attempt to load favicon image
    const img = document.createElement("img");
    img.src = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
    img.alt = engine.name;
    
    const emoji = getEngineEmoji(engine);
    
    // Failover: if image fails, remove and draw emoji
    img.onerror = () => {
      img.remove();
      const emojiSpan = document.createElement("span");
      emojiSpan.className = "emoji";
      emojiSpan.textContent = emoji;
      btn.appendChild(emojiSpan);
    };
    
    btn.appendChild(img);
    
    // Prevent selection clear on click hold
    btn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      if (!isContextValid()) {
        cleanupListeners();
        hideBubble();
        return;
      }
      
      const encodedText = encodeURIComponent(text);
      const targetUrl = engine.url.replace("%s", encodedText);
      
      try {
        chrome.runtime.sendMessage({ 
          action: "openSearchTab", 
          url: targetUrl,
          query: text,
          engineName: engine.name
        }, () => {
          if (chrome.runtime.lastError) {
            // Context might have been invalidated between click and callback
          }
          hideBubble();
        });
      } catch (err) {
        cleanupListeners();
        hideBubble();
      }
    });
    
    bubble.appendChild(btn);
  });
  
  wrapper.appendChild(bubble);
  shadow.appendChild(wrapper);
  
  // Calculate horizontal boundary margins
  const screenPad = 15;
  const viewportWidth = window.innerWidth;
  
  // Estimate bubble width (items length * 38px + 24px padding)
  const approxWidth = 24 + (engines.length * 38);
  const halfWidth = approxWidth / 2;
  
  let viewX = rect.left + (rect.width / 2);
  if (viewX - halfWidth < screenPad) {
    viewX = halfWidth + screenPad;
  } else if (viewX + halfWidth > viewportWidth - screenPad) {
    viewX = viewportWidth - halfWidth - screenPad;
  }
  
  const absLeft = viewX + window.scrollX;
  
  // Vertical spacing calculations
  const spaceAbove = rect.top;
  const showBelow = spaceAbove < 62; // Show below if space above is too tight (bubble height is 44px + 10px spacing + 8px scale offset)
  
  let absTop = rect.top + window.scrollY - 54; // Position 10px above (bubble height is 44px)
  if (showBelow) {
    absTop = rect.bottom + window.scrollY + 10;
    wrapper.classList.add("below");
  }
  
  container.style.left = absLeft + "px";
  container.style.top = absTop + "px";
  
  // Trigger animations
  setTimeout(() => {
    wrapper.classList.add("visible");
  }, 20);
}

function hideBubble() {
  const container = document.getElementById("quick-search-bubble-container");
  if (!container) return;
  
  const shadow = container.shadowRoot;
  if (!shadow) return;
  
  const wrapper = shadow.querySelector(".bubble-wrapper");
  if (wrapper && wrapper.classList.contains("visible")) {
    wrapper.classList.remove("visible");
    // Tear down inner content after fadeout transition ends
    setTimeout(() => {
      if (wrapper && !wrapper.classList.contains("visible")) {
        shadow.innerHTML = "";
      }
    }, 200);
  }
}

function handleKeyDown(e) {
  if (!isContextValid()) {
    cleanupListeners();
    return;
  }
  if (!isPremium || !isHotkeysEnabled) return;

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
