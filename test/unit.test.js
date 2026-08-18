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
    getPremiumStatus: async () => ({ active: false }),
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
