const DEFAULT_ENGINES = [
  { id: "google", name: "Google", url: "https://www.google.com/search?q=%s", enabled: true, isDefault: true },
  { id: "wikipedia", name: "Wikipedia", url: "https://en.wikipedia.org/wiki/Special:Search?search=%s", enabled: true, isDefault: true },
  { id: "youtube", name: "YouTube", url: "https://www.youtube.com/results?search_query=%s", enabled: true, isDefault: true },
  { id: "duckduckgo", name: "DuckDuckGo", url: "https://duckduckgo.com/?q=%s", enabled: true, isDefault: true }
];

// Helper to get an emoji icon for the engine based on its ID, name, or URL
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

  // Generic fallback emojis based on keywords
  if (name.includes("search") || url.includes("search")) return "🔍";
  if (name.includes("doc") || url.includes("doc") || name.includes("wiki") || url.includes("wiki")) return "📚";
  if (name.includes("code") || name.includes("dev") || url.includes("developer")) return "💻";
  if (name.includes("video") || name.includes("watch") || url.includes("video")) return "🎬";
  if (name.includes("social") || name.includes("chat") || name.includes("forum")) return "💬";
  
  return "🚀"; // Default fallback emoji
}

// Add multiple entries to the search history in local storage (capped at 500 items)
function addMultipleToHistory(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return;
  const validEntries = entries.filter(e => e && e.query && e.engineName && e.url);
  if (validEntries.length === 0) return;

  chrome.storage.local.get({ history: [] }, (data) => {
    let history = data.history || [];
    const now = Date.now();
    const newItems = validEntries.map((item, idx) => ({
      id: "hist_" + (now + idx) + "_" + Math.random().toString(36).substr(2, 5),
      query: item.query.trim(),
      engineName: item.engineName,
      url: item.url,
      timestamp: now
    }));
    history.unshift(...newItems);
    if (history.length > 500) {
      history = history.slice(0, 500);
    }
    chrome.storage.local.set({ history });
  });
}

// Add an entry to the search history in local storage (capped at 500 items)
function addToHistory(query, engineName, url) {
  addMultipleToHistory([{ query, engineName, url }]);
}

// Rebuild context menus from stored settings
function initializeContextMenus() {
  chrome.contextMenus.removeAll(() => {
    if (chrome.runtime.lastError) {
      console.warn("Error clearing context menus:", chrome.runtime.lastError.message);
    }
    chrome.storage.sync.get(["engines", "premiumActive", "categoriesEnabled", "groups", "groupsEnabled"], (data) => {
      const engines = data.engines || DEFAULT_ENGINES;
      const isPremium = true; // All features unlocked for free in v1.1
      const categoriesEnabled = data.categoriesEnabled !== false;
      const groupsEnabled = data.groupsEnabled !== false;
      const groups = data.groups || [];
      const createdCategories = new Set();

      // Create Groups Context Menus
      if (groupsEnabled && groups.length > 0) {
        const enabledGroups = groups.filter(g => g.enabled && Array.isArray(g.engines) && g.engines.length > 0);
        if (enabledGroups.length > 0) {
          chrome.contextMenus.create({
            id: "parent_groups",
            title: "⚡ Search Groups",
            contexts: ["selection"]
          }, () => {
            if (chrome.runtime.lastError) {
              console.warn("Error creating parent menu item for Search Groups:", chrome.runtime.lastError.message);
            }
          });

          enabledGroups.forEach((group) => {
            chrome.contextMenus.create({
              id: "group_" + group.id,
              parentId: "parent_groups",
              title: `🚀 ${group.name}`,
              contexts: ["selection"]
            }, () => {
              if (chrome.runtime.lastError) {
                console.warn(`Error creating nested menu item for group ${group.name}:`, chrome.runtime.lastError.message);
              }
            });
          });
        }
      }

      engines.forEach((engine) => {
        if (engine.enabled) {
          const emoji = getEngineEmoji(engine);
          const category = (categoriesEnabled && engine.category) ? engine.category.trim() : "";

          if (category) {
            // Generate a unique ID for the category sub-menu parent item
            const parentId = "cat_" + category.toLowerCase().replace(/[^a-z0-9]/g, "_");
            if (!createdCategories.has(parentId)) {
              chrome.contextMenus.create({
                id: parentId,
                title: category,
                contexts: ["selection"]
              }, () => {
                if (chrome.runtime.lastError) {
                  console.warn(`Error creating parent menu item for category ${category}:`, chrome.runtime.lastError.message);
                }
              });
              createdCategories.add(parentId);
            }

            // Create child item under parent category menu
            chrome.contextMenus.create({
              id: engine.id,
              parentId: parentId,
              title: `${emoji} ${engine.name}`,
              contexts: ["selection"]
            }, () => {
              if (chrome.runtime.lastError) {
                console.warn(`Error creating nested menu item for ${engine.name}:`, chrome.runtime.lastError.message);
              }
            });
          } else {
            // Create flat item in main root menu
            chrome.contextMenus.create({
              id: engine.id,
              title: `${emoji} Search ${engine.name} for "%s"`,
              contexts: ["selection"]
            }, () => {
              if (chrome.runtime.lastError) {
                console.warn(`Error creating flat menu item for ${engine.name}:`, chrome.runtime.lastError.message);
              }
            });
          }
        }
      });
    });
  });
}

// Setup listeners
chrome.runtime.onInstalled.addListener((details) => {
  chrome.storage.sync.get([
    "engines",
    "bubbleEnabled",
    "categoriesEnabled",
    "groupsEnabled",
    "hotkeysEnabled",
    "v1_1_migrated"
  ], (data) => {
    const toSet = {};
    if (!data.engines) {
      toSet.engines = DEFAULT_ENGINES;
    }

    // Ensure all features are enabled by default for fresh installs and v1.0 upgrades
    if (!data.v1_1_migrated) {
      toSet.v1_1_migrated = true;
      if (data.bubbleEnabled === undefined || details?.reason === "update") {
        toSet.bubbleEnabled = true;
      }
      if (data.categoriesEnabled === undefined || details?.reason === "update") {
        toSet.categoriesEnabled = true;
      }
      if (data.groupsEnabled === undefined || details?.reason === "update") {
        toSet.groupsEnabled = true;
      }
      if (data.hotkeysEnabled === undefined || details?.reason === "update") {
        toSet.hotkeysEnabled = true;
      }
    } else {
      if (data.bubbleEnabled === undefined) toSet.bubbleEnabled = true;
      if (data.categoriesEnabled === undefined) toSet.categoriesEnabled = true;
      if (data.groupsEnabled === undefined) toSet.groupsEnabled = true;
      if (data.hotkeysEnabled === undefined) toSet.hotkeysEnabled = true;
    }

    if (Object.keys(toSet).length > 0) {
      chrome.storage.sync.set(toSet, () => {
        initializeContextMenus();
      });
    } else {
      initializeContextMenus();
    }
  });
});

chrome.runtime.onStartup.addListener(() => {
  initializeContextMenus();
});

// Watch for modifications in user settings to dynamically update menus
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "sync" && (
    changes.engines || 
    changes.premiumActive || 
    changes.categoriesEnabled ||
    changes.groups ||
    changes.groupsEnabled
  )) {
    initializeContextMenus();
  }
});

// Handle clicking of menu item
chrome.contextMenus.onClicked.addListener((info, tab) => {
  const menuItemId = info.menuItemId;
  
  if (typeof menuItemId === "string" && menuItemId.startsWith("group_")) {
    const groupId = menuItemId.substring(6);
    chrome.storage.sync.get(["groups", "engines"], (data) => {
      const groups = data.groups || [];
      const engines = data.engines || DEFAULT_ENGINES;
      const group = groups.find(g => g.id === groupId);
      if (group && info.selectionText) {
        const queryText = info.selectionText.trim();
        const encodedText = encodeURIComponent(queryText);
        const historyEntries = [];
        
        group.engines.forEach((engineId) => {
          const engine = engines.find(e => e.id === engineId);
          if (engine) {
            const targetUrl = engine.url.replace("%s", encodedText);
            historyEntries.push({ query: queryText, engineName: engine.name, url: targetUrl });
            chrome.tabs.create({ url: targetUrl });
          }
        });

        if (historyEntries.length > 0) {
          addMultipleToHistory(historyEntries);
        }
      }
    });
    return;
  }

  chrome.storage.sync.get("engines", (data) => {
    const engines = data.engines || DEFAULT_ENGINES;
    const engine = engines.find((e) => e.id === menuItemId);
    if (engine && info.selectionText) {
      const queryText = info.selectionText.trim();
      const encodedText = encodeURIComponent(queryText);
      const targetUrl = engine.url.replace("%s", encodedText);
      
      // Save search to history
      addToHistory(queryText, engine.name, targetUrl);
      
      chrome.tabs.create({ url: targetUrl });
    }
  });
});

// Handle messages from the content script (e.g. Inline Hover Search Bubble)
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "openSearchTab" && message.url) {
    // Save search to history if details are provided
    if (message.query && message.engineName) {
      addToHistory(message.query, message.engineName, message.url);
    }
    chrome.tabs.create({ url: message.url }, () => {
      if (chrome.runtime.lastError) {
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
      } else {
        sendResponse({ success: true });
      }
    });
    return true; // Keep channel open for async callback
  }
});
