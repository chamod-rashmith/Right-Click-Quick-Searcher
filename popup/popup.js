/**
 * Right-Click Quick Searcher - Main Popup Coordinator
 * 
 * This file initializes the popup UI, handles tab navigation,
 * storage change listeners, and coordinates initial loading of all modules.
 * 
 * Module dependencies (loaded via <script> tags before this file):
 *   premium.js    → getPremiumStatus, setPremiumStatus, verifyLicenseFile
 *   constants.js  → DEFAULT_ENGINES, PRESET_ENGINES
 *   history.js    → loadHistory, filterAndRenderHistory, currentHistory
 *   engines.js    → loadEngines, renderEngines, renderPresets
 *   hotkeys.js    → loadHotkeys, renderHotkeys
 *   groups.js     → loadGroups, renderGroups
 *   preferences.js → checkAndRenderPremiumStatus, loadPreferencesSettings,
 *                     triggerPremiumGuidance, updateBubbleSizeSubpanelVisibility
 *   analytics.js  → loadAnalytics, activeRange (loaded after this file)
 */

document.addEventListener("DOMContentLoaded", () => {
  // --- Tab Navigation ---
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetTab = btn.getAttribute("data-tab");
      
      tabButtons.forEach((b) => b.classList.remove("active"));
      tabPanels.forEach((p) => p.classList.remove("active"));
      
      btn.classList.add("active");
      const activePanel = document.getElementById(`panel-${targetTab}`);
      if (activePanel) {
        activePanel.classList.add("active");
      }
      
      if (targetTab === "history") {
        const activeSubTabBtn = document.querySelector(".sub-tab-btn.active");
        const activeSubTab = activeSubTabBtn ? activeSubTabBtn.getAttribute("data-sub-tab") : "log";
        if (activeSubTab === "log") {
          loadHistory();
        } else {
          loadAnalytics(activeRange);
        }
      } else if (targetTab === "engines") {
        loadEngines();
      } else if (targetTab === "groups") {
        loadGroups();
      } else if (targetTab === "settings") {
        loadPreferencesSettings();
        loadHotkeys();
      }
    });
  });

  // --- Sub-Tab Navigation (Inside History) ---
  const subTabButtons = document.querySelectorAll(".sub-tab-btn");
  const subTabPanels = document.querySelectorAll(".sub-tab-panel");

  subTabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetSubTab = btn.getAttribute("data-sub-tab");
      
      subTabButtons.forEach((b) => b.classList.remove("active"));
      subTabPanels.forEach((p) => p.classList.remove("active"));
      
      btn.classList.add("active");
      const activeSubPanel = document.getElementById(`sub-panel-${targetSubTab}`);
      if (activeSubPanel) {
        activeSubPanel.classList.add("active");
      }
      
      if (targetSubTab === "log") {
        loadHistory();
      } else if (targetSubTab === "analytics") {
        loadAnalytics(activeRange);
      }
    });
  });

  // Listen for storage changes to keep UI synchronized
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "sync") {
      if (changes.bubbleSize) {
        const newSize = changes.bubbleSize.newValue || "medium";
        const bubbleSizeSelector = document.getElementById("bubble-size-selector");
        if (bubbleSizeSelector) {
          bubbleSizeSelector.querySelectorAll(".size-btn").forEach((btn) => {
            if (btn.getAttribute("data-size") === newSize) {
              btn.classList.add("active");
            } else {
              btn.classList.remove("active");
            }
          });
        }
      }
      if (changes.bubbleEnabled) {
        const isEnabled = changes.bubbleEnabled.newValue !== false;
        const bubbleToggle = document.getElementById("bubble-enabled-toggle");
        if (bubbleToggle) bubbleToggle.checked = isEnabled;
        getPremiumStatus().then((status) => {
          updateBubbleSizeSubpanelVisibility(status.active, isEnabled);
        });
      }
      if (changes.engines || changes.hotkeys || changes.premiumActive || changes.groups || changes.groupsEnabled) {
        loadHotkeys();
        loadGroups();
        const activeTabBtn = document.querySelector(".tab-btn.active");
        const activeTab = activeTabBtn ? activeTabBtn.getAttribute("data-tab") : "";
        if (activeTab === "engines") {
          loadEngines();
        } else if (activeTab === "history") {
          const activeSubTabBtn = document.querySelector(".sub-tab-btn.active");
          const activeSubTab = activeSubTabBtn ? activeSubTabBtn.getAttribute("data-sub-tab") : "log";
          if (activeSubTab === "analytics") {
            loadAnalytics(activeRange);
          }
        }
      }
    } else if (areaName === "local") {
      if (changes.history) {
        const activeTabBtn = document.querySelector(".tab-btn.active");
        const activeTab = activeTabBtn ? activeTabBtn.getAttribute("data-tab") : "";
        if (activeTab === "history") {
          const activeSubTabBtn = document.querySelector(".sub-tab-btn.active");
          const activeSubTab = activeSubTabBtn ? activeSubTabBtn.getAttribute("data-sub-tab") : "log";
          if (activeSubTab === "log") {
            loadHistory();
          } else {
            loadAnalytics(activeRange);
          }
        }
      }
    }
  });

  // --- Reset to Default ---
  const btnResetDefaults = document.getElementById("btn-reset-defaults");
  if (btnResetDefaults) {
    btnResetDefaults.addEventListener("click", () => {
      if (confirm("Are you sure you want to reset all configurations, custom engines, search groups, and hotkeys to default? (Activated Premium status will be kept)")) {
        chrome.storage.sync.remove([
          "engines",
          "hotkeys",
          "groups",
          "bubbleEnabled",
          "categoriesEnabled",
          "hotkeysEnabled",
          "groupsEnabled",
          "bubbleSize"
        ], () => {
          loadEngines();
          loadPreferencesSettings();
          loadHotkeys();
          loadGroups();
          checkAndRenderPremiumStatus();
          alert("All settings have been successfully reset to default!");
        });
      }
    });
  }

  // Initial load
  loadEngines();
  checkAndRenderPremiumStatus();
  loadPreferencesSettings();
  loadHotkeys();
  loadGroups();
});
