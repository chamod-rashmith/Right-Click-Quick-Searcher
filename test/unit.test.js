const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const cryptoObj = require('node:crypto').webcrypto;

// Helper to create a fresh mock of the chrome extension APIs
function createChromeMock() {
  const mockStorageSync = {
    data: {},
    get(keys, callback) {
      const result = {};
      if (typeof keys === 'string') {
        result[keys] = this.data[keys] !== undefined ? this.data[keys] : undefined;
      } else if (Array.isArray(keys)) {
        keys.forEach(k => { result[k] = this.data[k] !== undefined ? this.data[k] : undefined; });
      } else if (typeof keys === 'object') {
        Object.assign(result, keys); // set defaults
        for (let k in keys) {
          if (this.data[k] !== undefined) result[k] = this.data[k];
        }
      }
      callback(result);
    },
    set(obj, callback) {
      Object.assign(this.data, obj);
      if (callback) callback();
    }
  };

  const mockStorageLocal = {
    data: {},
    get(keys, callback) {
      const result = {};
      if (typeof keys === 'string') {
        result[keys] = this.data[keys] !== undefined ? this.data[keys] : undefined;
      } else if (Array.isArray(keys)) {
        keys.forEach(k => { result[k] = this.data[k] !== undefined ? this.data[k] : undefined; });
      } else if (typeof keys === 'object') {
        Object.assign(result, keys); // set defaults
        for (let k in keys) {
          if (this.data[k] !== undefined) result[k] = this.data[k];
        }
      }
      callback(result);
    },
    set(obj, callback) {
      Object.assign(this.data, obj);
      if (callback) callback();
    }
  };

  const mockContextMenus = {
    createdItems: [],
    removeAll(callback) {
      this.createdItems = [];
      if (callback) callback();
    },
    create(obj, callback) {
      this.createdItems.push(obj);
      if (callback) callback();
    },
    onClicked: {
      listeners: [],
      addListener(callback) {
        this.listeners.push(callback);
      }
    }
  };

  const mockRuntime = {
    lastError: null,
    onInstalled: {
      listeners: [],
      addListener(callback) {
        this.listeners.push(callback);
      }
    },
    onStartup: {
      listeners: [],
      addListener(callback) {
        this.listeners.push(callback);
      }
    },
    onMessage: {
      listeners: [],
      addListener(callback) {
        this.listeners.push(callback);
      }
    }
  };

  const mockTabs = {
    createdTabs: [],
    create(obj, callback) {
      this.createdTabs.push(obj);
      if (callback) callback();
    }
  };

  return {
    storage: {
      sync: mockStorageSync,
      local: mockStorageLocal,
      onChanged: {
        listeners: [],
        addListener(callback) {
          this.listeners.push(callback);
        }
      }
    },
    contextMenus: mockContextMenus,
    runtime: mockRuntime,
    tabs: mockTabs
  };
}

// Create a helper function to run extension scripts in a mocked VM context
function runScriptInContext(filePath, extraGlobals = {}) {
  const code = fs.readFileSync(filePath, 'utf8');
  const chromeMock = createChromeMock();
  const sandbox = {
    chrome: chromeMock,
    console: console,
    TextEncoder: TextEncoder,
    Uint8Array: Uint8Array,
    JSON: JSON,
    Math: Math,
    Date: Date,
    Promise: Promise,
    encodeURIComponent: encodeURIComponent,
    atob: (str) => Buffer.from(str, 'base64').toString('binary'),
    crypto: cryptoObj,
    ...extraGlobals
  };
  const context = vm.createContext(sandbox);
  vm.runInContext(code, context);
  return { context, chrome: chromeMock };
}

// ----------------- TEST SUITE -----------------

test('Background - getEngineEmoji', async (t) => {
  const { context } = runScriptInContext(path.join(__dirname, '../background/background.js'));
  const getEngineEmoji = context.getEngineEmoji;

  // Test built-in specific emojis
  assert.strictEqual(getEngineEmoji({ id: "mathworks", name: "MathWorks" }), "📊");
  assert.strictEqual(getEngineEmoji({ id: "wikipedia", name: "Wikipedia" }), "📖");
  assert.strictEqual(getEngineEmoji({ id: "mdn", name: "MDN Web Docs" }), "🌐");
  assert.strictEqual(getEngineEmoji({ id: "stackoverflow", name: "Stack Overflow" }), "💬");
  assert.strictEqual(getEngineEmoji({ id: "google", name: "Google" }), "🔍");
  assert.strictEqual(getEngineEmoji({ id: "github", name: "GitHub" }), "💻");

  // Test generic keywords (avoid "search" in name since "search" maps to 🔍 first)
  assert.strictEqual(getEngineEmoji({ id: "custom", name: "My Wiki Reference", url: "http://example.com" }), "📚");
  assert.strictEqual(getEngineEmoji({ id: "custom", name: "My Dev Help", url: "http://example.com" }), "💻");

  // Test fallback
  assert.strictEqual(getEngineEmoji({ id: "custom", name: "Arbitrary", url: "http://example.com" }), "🚀");
});

test('Background - addToHistory', async (t) => {
  const { context, chrome } = runScriptInContext(path.join(__dirname, '../background/background.js'));
  const addToHistory = context.addToHistory;

  // Add an item to history
  addToHistory("test query", "Google", "https://google.com?q=test");

  // Check storage
  let historyData;
  chrome.storage.local.get("history", (data) => {
    historyData = data.history;
  });

  assert.ok(Array.isArray(historyData), "History should be an array");
  assert.strictEqual(historyData.length, 1);
  assert.strictEqual(historyData[0].query, "test query");
  assert.strictEqual(historyData[0].engineName, "Google");

  // Verify capping history to 500 items
  chrome.storage.local.data = { history: Array(500).fill({ query: "old" }) };
  
  addToHistory("new query", "Wikipedia", "https://wikipedia.org");
  
  chrome.storage.local.get("history", (data) => {
    historyData = data.history;
  });
  
  assert.strictEqual(historyData.length, 500, "History should be capped at 500 items");
  assert.strictEqual(historyData[0].query, "new query", "Newest item should be at the front");
});

test('Background - Context Menu click handlers', async (t) => {
  const { context, chrome } = runScriptInContext(path.join(__dirname, '../background/background.js'));
  
  // Verify listeners were added
  assert.strictEqual(chrome.contextMenus.onClicked.listeners.length, 1);
  const clickHandler = chrome.contextMenus.onClicked.listeners[0];

  // Mock a single custom engine in storage
  chrome.storage.sync.data = {
    engines: [
      { id: "custom-engine", name: "Custom Engine", url: "https://mysearch.com?query=%s", enabled: true }
    ]
  };

  // Simulate context menu click
  clickHandler({
    menuItemId: "custom-engine",
    selectionText: "Antigravity AI"
  }, {});

  assert.strictEqual(chrome.tabs.createdTabs.length, 1);
  assert.strictEqual(chrome.tabs.createdTabs[0].url, "https://mysearch.com?query=Antigravity%20AI");
});

test('Premium - verifyLicenseFile', async (t) => {
  const { context } = runScriptInContext(path.join(__dirname, '../popup/premium.js'));
  const verifyLicenseFile = context.verifyLicenseFile;

  let licenseContent;
  try {
    licenseContent = fs.readFileSync(path.join(__dirname, '../license.key'), 'utf8');
  } catch (err) {
    console.log("No license.key found, skipping actual signature test");
    return;
  }

  // Verify genuine license
  const verifyResult = await verifyLicenseFile(licenseContent);
  assert.ok(verifyResult.isValid, `Valid license should pass verification. Error: ${verifyResult.error}`);
  assert.ok(verifyResult.details.issuedTo, "License should contain purchaser details");

  // Verify tampered license (name changed)
  const licenseObj = JSON.parse(licenseContent);
  licenseObj.data.issuedTo = "Hacker User";
  const tamperedContent = JSON.stringify(licenseObj);

  const tamperedResult = await verifyLicenseFile(tamperedContent);
  assert.strictEqual(tamperedResult.isValid, false, "Tampered license must fail verification");
});

test('Engines - moveEngine reorders engines up and down', async (t) => {
  const constantsCode = fs.readFileSync(path.join(__dirname, '../popup/constants.js'), 'utf8');
  const enginesCode = fs.readFileSync(path.join(__dirname, '../popup/engines.js'), 'utf8');
  const chromeMock = createChromeMock();

  // Seed storage with 3 test engines
  chromeMock.storage.sync.data = {
    engines: [
      { id: "e1", name: "Engine 1" },
      { id: "e2", name: "Engine 2" },
      { id: "e3", name: "Engine 3" }
    ]
  };

  const sandbox = {
    chrome: chromeMock,
    console: console,
    document: {
      addEventListener: () => {},
      getElementById: () => null,
      createElement: () => ({ setAttribute: () => {}, appendChild: () => {}, addEventListener: () => {} }),
      querySelector: () => null,
      querySelectorAll: () => []
    },
    getPremiumStatus: async () => ({ active: true, code: "FREE_COMMUNITY" }),
    renderEngines: () => {},
    renderPresets: () => {}
  };
  const context = vm.createContext(sandbox);
  vm.runInContext(constantsCode, context);
  vm.runInContext(enginesCode, context);

  const moveEngine = context.moveEngine;

  const getIds = () => chromeMock.storage.sync.data.engines.map(e => String(e.id));

  // Move "e2" up (-1) -> should become [e2, e1, e3]
  moveEngine("e2", -1);
  assert.deepStrictEqual(
    JSON.parse(JSON.stringify(getIds())),
    ["e2", "e1", "e3"],
    "e2 should have swapped with e1 when moving up"
  );

  // Move "e2" up again (-1) -> it is now at index 0, so should not change
  moveEngine("e2", -1);
  assert.deepStrictEqual(
    JSON.parse(JSON.stringify(getIds())),
    ["e2", "e1", "e3"],
    "e2 at index 0 should not move further up"
  );

  // Move "e2" down (+1) -> should become [e1, e2, e3]
  moveEngine("e2", 1);
  assert.deepStrictEqual(
    JSON.parse(JSON.stringify(getIds())),
    ["e1", "e2", "e3"],
    "e2 should have moved down to index 1"
  );

  // Move "e3" down (+1) -> it is at the bottom, so should not change
  moveEngine("e3", 1);
  assert.deepStrictEqual(
    JSON.parse(JSON.stringify(getIds())),
    ["e1", "e2", "e3"],
    "e3 at the bottom should not move further down"
  );
});

test('Background - Multi-Search Group click handles all engines and avoids history race condition', async (t) => {
  const { context, chrome } = runScriptInContext(path.join(__dirname, '../background/background.js'));

  chrome.storage.sync.data = {
    engines: [
      { id: "e1", name: "Engine 1", url: "https://engine1.com?q=%s", enabled: true },
      { id: "e2", name: "Engine 2", url: "https://engine2.com?q=%s", enabled: true },
      { id: "e3", name: "Engine 3", url: "https://engine3.com?q=%s", enabled: true }
    ],
    groups: [
      { id: "grp_dev", name: "Dev Suite", engines: ["e1", "e2", "e3"], enabled: true }
    ]
  };

  const clickHandler = chrome.contextMenus.onClicked.listeners[0];
  clickHandler({
    menuItemId: "group_grp_dev",
    selectionText: "test query"
  }, {});

  // All 3 tabs created
  assert.strictEqual(chrome.tabs.createdTabs.length, 3);
  assert.strictEqual(chrome.tabs.createdTabs[0].url, "https://engine1.com?q=test%20query");
  assert.strictEqual(chrome.tabs.createdTabs[1].url, "https://engine2.com?q=test%20query");
  assert.strictEqual(chrome.tabs.createdTabs[2].url, "https://engine3.com?q=test%20query");

  // All 3 items saved to history
  let historyData;
  chrome.storage.local.get("history", (data) => {
    historyData = data.history;
  });
  assert.strictEqual(historyData.length, 3, "All 3 engines must be recorded in history");
  const engineNames = historyData.map(h => h.engineName);
  assert.ok(engineNames.includes("Engine 1"));
  assert.ok(engineNames.includes("Engine 2"));
  assert.ok(engineNames.includes("Engine 3"));
});

test('Background - initializeContextMenus creates Search Groups and Category menus', async (t) => {
  const { context, chrome } = runScriptInContext(path.join(__dirname, '../background/background.js'));

  chrome.storage.sync.data = {
    engines: [
      { id: "e1", name: "Google", url: "https://google.com?q=%s", enabled: true, category: "Search" },
      { id: "e2", name: "DuckDuckGo", url: "https://duckduckgo.com?q=%s", enabled: true, category: "Search" },
      { id: "e3", name: "Wikipedia", url: "https://wikipedia.org?q=%s", enabled: true }
    ],
    categoriesEnabled: true,
    groupsEnabled: true,
    groups: [
      { id: "grp1", name: "All Search", enabled: true, engines: ["e1", "e2"] }
    ]
  };

  context.initializeContextMenus();

  const items = chrome.contextMenus.createdItems;
  const parentGroups = items.find(i => i.id === "parent_groups");
  assert.ok(parentGroups, "parent_groups menu should be created");

  const childGroup = items.find(i => i.id === "group_grp1");
  assert.ok(childGroup, "nested group item should be created");
  assert.strictEqual(childGroup.parentId, "parent_groups");

  const catSearch = items.find(i => i.id === "cat_search");
  assert.ok(catSearch, "category parent item should be created");

  const childEngine1 = items.find(i => i.id === "e1");
  assert.ok(childEngine1, "e1 should be created under cat_search");
  assert.strictEqual(childEngine1.parentId, "cat_search");

  const flatEngine = items.find(i => i.id === "e3");
  assert.ok(flatEngine, "e3 should be created as flat item without parentId");
  assert.strictEqual(flatEngine.parentId, undefined);
});

test('Background - categoriesEnabled and groupsEnabled toggles control context menus', async (t) => {
  const { context, chrome } = runScriptInContext(path.join(__dirname, '../background/background.js'));

  chrome.storage.sync.data = {
    engines: [
      { id: "e1", name: "Google", url: "https://google.com?q=%s", enabled: true, category: "Search" }
    ],
    categoriesEnabled: false,
    groupsEnabled: false,
    groups: [
      { id: "grp1", name: "All Search", enabled: true, engines: ["e1"] }
    ]
  };

  context.initializeContextMenus();

  const items = chrome.contextMenus.createdItems;
  const parentGroups = items.find(i => i.id === "parent_groups");
  assert.strictEqual(parentGroups, undefined, "Search Groups should not be created when groupsEnabled is false");

  const catSearch = items.find(i => i.id === "cat_search");
  assert.strictEqual(catSearch, undefined, "Category sub-menu should not be created when categoriesEnabled is false");

  const engineItem = items.find(i => i.id === "e1");
  assert.ok(engineItem, "e1 should be created in root context menu");
  assert.strictEqual(engineItem.parentId, undefined);
});

test('Background - onInstalled initializes default settings and migration', async (t) => {
  const { context, chrome } = runScriptInContext(path.join(__dirname, '../background/background.js'));

  assert.strictEqual(chrome.runtime.onInstalled.listeners.length, 1);
  const installedHandler = chrome.runtime.onInstalled.listeners[0];

  // Test fresh install
  chrome.storage.sync.data = {};
  installedHandler({ reason: "install" });

  assert.ok(chrome.storage.sync.data.engines, "Default engines should be initialized");
  assert.strictEqual(chrome.storage.sync.data.bubbleEnabled, true);
  assert.strictEqual(chrome.storage.sync.data.categoriesEnabled, true);
  assert.strictEqual(chrome.storage.sync.data.groupsEnabled, true);
  assert.strictEqual(chrome.storage.sync.data.hotkeysEnabled, true);
  assert.strictEqual(chrome.storage.sync.data.v1_1_migrated, true);

  // Test v1.0 upgrade where toggles were false
  chrome.storage.sync.data = {
    engines: [{ id: "custom1", name: "Custom", url: "http://test/%s", enabled: true }],
    bubbleEnabled: false,
    categoriesEnabled: false,
    groupsEnabled: false,
    hotkeysEnabled: false
    // v1_1_migrated is undefined
  };

  installedHandler({ reason: "update" });
  assert.strictEqual(chrome.storage.sync.data.bubbleEnabled, true, "Upgrading v1.0 should enable bubble for v1.1");
  assert.strictEqual(chrome.storage.sync.data.categoriesEnabled, true, "Upgrading v1.0 should enable categories for v1.1");
  assert.strictEqual(chrome.storage.sync.data.groupsEnabled, true, "Upgrading v1.0 should enable groups for v1.1");
  assert.strictEqual(chrome.storage.sync.data.hotkeysEnabled, true, "Upgrading v1.0 should enable hotkeys for v1.1");
  assert.strictEqual(chrome.storage.sync.data.v1_1_migrated, true);
});

test('Background - openSearchTab message handler', async (t) => {
  const { context, chrome } = runScriptInContext(path.join(__dirname, '../background/background.js'));

  assert.strictEqual(chrome.runtime.onMessage.listeners.length, 1);
  const messageHandler = chrome.runtime.onMessage.listeners[0];

  let sendResponseData = null;
  const sendResponse = (res) => { sendResponseData = res; };

  const keepAlive = messageHandler({
    action: "openSearchTab",
    url: "https://duckduckgo.com/?q=antigravity",
    query: "antigravity",
    engineName: "DuckDuckGo"
  }, {}, sendResponse);

  assert.strictEqual(keepAlive, true, "openSearchTab should return true to keep message channel open");
  assert.strictEqual(chrome.tabs.createdTabs.length, 1);
  assert.strictEqual(chrome.tabs.createdTabs[0].url, "https://duckduckgo.com/?q=antigravity");

  let historyData;
  chrome.storage.local.get("history", (data) => {
    historyData = data.history;
  });
  assert.strictEqual(historyData.length, 1);
  assert.strictEqual(historyData[0].query, "antigravity");
  assert.strictEqual(historyData[0].engineName, "DuckDuckGo");
});

test('Premium - getPremiumStatus resolves active: true for free community edition', async (t) => {
  const { context, chrome } = runScriptInContext(path.join(__dirname, '../popup/premium.js'));
  const getPremiumStatus = context.getPremiumStatus;

  // With empty storage
  chrome.storage.sync.data = {};
  const status = await getPremiumStatus();
  assert.strictEqual(status.active, true, "Premium status must be active by default for all users");
  assert.strictEqual(status.code, "FREE_COMMUNITY");

  // With supporter license details in storage
  chrome.storage.sync.data = {
    premiumActive: true,
    premiumCode: "LICENSE_FILE",
    premiumIssuedTo: "Supporter User",
    premiumIssuedAt: "2026-09-18"
  };

  const supporterStatus = await getPremiumStatus();
  assert.strictEqual(supporterStatus.active, true);
  assert.strictEqual(supporterStatus.code, "LICENSE_FILE");
  assert.strictEqual(supporterStatus.issuedTo, "Supporter User");
});

test('Engines - updateEngineCategory updates engine category in storage', async (t) => {
  const constantsCode = fs.readFileSync(path.join(__dirname, '../popup/constants.js'), 'utf8');
  const enginesCode = fs.readFileSync(path.join(__dirname, '../popup/engines.js'), 'utf8');
  const chromeMock = createChromeMock();

  chromeMock.storage.sync.data = {
    engines: [
      { id: "e1", name: "Engine 1", url: "http://e1/%s", enabled: true }
    ]
  };

  const sandbox = {
    chrome: chromeMock,
    console: console,
    document: {
      addEventListener: () => {},
      getElementById: () => null
    },
    getPremiumStatus: async () => ({ active: true, code: "FREE_COMMUNITY" }),
    renderEngines: () => {},
    renderPresets: () => {}
  };
  const context = vm.createContext(sandbox);
  vm.runInContext(constantsCode, context);
  vm.runInContext(enginesCode, context);

  context.updateEngineCategory("e1", "Documentation");
  assert.strictEqual(chromeMock.storage.sync.data.engines[0].category, "Documentation");

  context.updateEngineCategory("e1", "");
  assert.strictEqual(chromeMock.storage.sync.data.engines[0].category, "");
});

test('Groups - toggleGroup and deleteGroup update storage', async (t) => {
  const groupsCode = fs.readFileSync(path.join(__dirname, '../popup/groups.js'), 'utf8');
  const chromeMock = createChromeMock();

  chromeMock.storage.sync.data = {
    groups: [
      { id: "g1", name: "Group 1", engines: ["e1"], enabled: true },
      { id: "g2", name: "Group 2", engines: ["e2"], enabled: true }
    ]
  };

  const sandbox = {
    chrome: chromeMock,
    console: console,
    document: {
      addEventListener: () => {},
      getElementById: () => null
    },
    confirm: () => true, // Auto-confirm delete
    getPremiumStatus: async () => ({ active: true }),
    renderGroups: () => {},
    DEFAULT_ENGINES: []
  };
  const context = vm.createContext(sandbox);
  vm.runInContext(groupsCode, context);

  // Toggle group 1 to false
  context.toggleGroup("g1", false);
  assert.strictEqual(chromeMock.storage.sync.data.groups[0].enabled, false);

  // Delete group 2
  context.deleteGroup("g2");
  assert.strictEqual(chromeMock.storage.sync.data.groups.length, 1);
  assert.strictEqual(chromeMock.storage.sync.data.groups[0].id, "g1");
});

test('Hotkeys - saveHotkey and clearHotkey update storage', async (t) => {
  const hotkeysCode = fs.readFileSync(path.join(__dirname, '../popup/hotkeys.js'), 'utf8');
  const chromeMock = createChromeMock();

  chromeMock.storage.sync.data = {
    hotkeys: {}
  };

  const sandbox = {
    chrome: chromeMock,
    console: console,
    document: {
      addEventListener: () => {},
      getElementById: () => null,
      querySelector: () => null
    },
    getPremiumStatus: async () => ({ active: true }),
    renderHotkeys: () => {},
    DEFAULT_ENGINES: []
  };
  const context = vm.createContext(sandbox);
  vm.runInContext(hotkeysCode, context);

  // Save hotkey
  context.saveHotkey("e1", { key: "g", altKey: true, display: "Alt + G" });
  assert.deepStrictEqual(chromeMock.storage.sync.data.hotkeys["e1"], { key: "g", altKey: true, display: "Alt + G" });

  // Clear hotkey
  context.clearHotkey("e1");
  assert.strictEqual(chromeMock.storage.sync.data.hotkeys["e1"], undefined);
});

