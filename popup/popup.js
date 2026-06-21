const DEFAULT_ENGINES = [
  { id: "mathworks", name: "MathWorks", url: "https://www.mathworks.com/search/site_search.html?q=%s", enabled: true, isDefault: true },
  { id: "wikipedia", name: "Wikipedia", url: "https://en.wikipedia.org/wiki/Special:Search?search=%s", enabled: true, isDefault: true },
  { id: "mdn", name: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/search?q=%s", enabled: true, isDefault: true },
  { id: "stackoverflow", name: "Stack Overflow", url: "https://stackoverflow.com/search?q=%s", enabled: true, isDefault: true },
  { id: "google", name: "Google", url: "https://www.google.com/search?q=%s", enabled: true, isDefault: true }
];

const PRESET_ENGINES = [
  { name: "GitHub", url: "https://github.com/search?q=%s" },
  { name: "DuckDuckGo", url: "https://duckduckgo.com/?q=%s" },
  { name: "Reddit", url: "https://www.reddit.com/search/?q=%s" },
  { name: "YouTube", url: "https://www.youtube.com/results?search_query=%s" },
  { name: "Amazon", url: "https://www.amazon.com/s?k=%s" }
];

document.addEventListener("DOMContentLoaded", () => {
  const enginesList = document.getElementById("engines-list");
  const addForm = document.getElementById("add-engine-form");
  const engineNameInput = document.getElementById("engine-name");
  const engineUrlInput = document.getElementById("engine-url");
  const engineCategoryInput = document.getElementById("engine-category");
  const categoryInputGroup = document.getElementById("category-input-group");

  // Tab Elements
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");

  // History UI Elements
  const historyList = document.getElementById("history-list");
  const historySearchInput = document.getElementById("history-search-input");
  const btnClearHistory = document.getElementById("btn-clear-history");
  const btnExportHistory = document.getElementById("btn-export-history");

  // Premium & Preferences UI Elements
  const appBadge = document.getElementById("app-badge");
  const premiumCard = document.getElementById("premium-card-body");
  const bubbleSwitchContainer = document.getElementById("bubble-switch-container");
  const bubbleToggle = document.getElementById("bubble-enabled-toggle");
  const bubbleSizeSubpanel = document.getElementById("bubble-size-subpanel");
  const bubbleSizeSelector = document.getElementById("bubble-size-selector");
  const categoriesSwitchContainer = document.getElementById("categories-switch-container");
  const categoriesToggle = document.getElementById("categories-enabled-toggle");
  const hotkeysSwitchContainer = document.getElementById("hotkeys-switch-container");
  const hotkeysToggle = document.getElementById("hotkeys-enabled-toggle");
  
  // Groups UI Elements
  const groupsList = document.getElementById("groups-list");
  const createGroupForm = document.getElementById("create-group-form");
  const groupNameInput = document.getElementById("group-name");
  const groupEnginesCheckboxes = document.getElementById("group-engines-checkboxes");
  const groupsLockedState = document.getElementById("groups-locked-state");
  const groupsActiveState = document.getElementById("groups-active-state");
  const btnUnlockGroupsAction = document.getElementById("btn-unlock-groups-action");

  // Groups Option elements
  const groupsSwitchContainer = document.getElementById("groups-switch-container");
  const groupsToggle = document.getElementById("groups-enabled-toggle");

  let currentHistory = [];

  // --- Tab Navigation ---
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

  // Helper to guide users to the premium card
  function triggerPremiumGuidance() {
    const activationCard = document.getElementById("premium-activation-card");
    if (activationCard) {
      activationCard.scrollIntoView({ behavior: "smooth" });
    }
    
    const cardBody = document.getElementById("premium-card-body").parentElement;
    if (cardBody) {
      cardBody.classList.add("glow-highlight");
      setTimeout(() => {
        cardBody.classList.remove("glow-highlight");
      }, 3000);
    }
    
    setTimeout(() => {
      const codeInput = document.getElementById("premium-code-input");
      if (codeInput) codeInput.focus();
    }, 500);
  }

  // Update a single engine's category
  function updateEngineCategory(id, categoryName) {
    chrome.storage.sync.get("engines", (data) => {
      const engines = data.engines || DEFAULT_ENGINES;
      const updated = engines.map((engine) => {
        if (engine.id === id) {
          return { ...engine, category: categoryName };
        }
        return engine;
      });
      chrome.storage.sync.set({ engines: updated }, () => {
        getPremiumStatus().then((status) => {
          renderEngines(updated, status.active);
        });
      });
    });
  }

  // Load and render engines
  function loadEngines() {
    chrome.storage.sync.get("engines", (data) => {
      const engines = data.engines || DEFAULT_ENGINES;
      getPremiumStatus().then((status) => {
        renderEngines(engines, status.active);
      });
    });
  }

  // Render the list of engines in the UI
  function renderEngines(engines, isPremiumActive) {
    if (isPremiumActive === undefined) {
      getPremiumStatus().then((status) => {
        renderEngines(engines, status.active);
      });
      return;
    }

    enginesList.innerHTML = "";

    if (engines.length === 0) {
      enginesList.innerHTML = `<div class="empty-state">No engines configured. Add one below!</div>`;
      renderPresets([]);
      return;
    }

    engines.forEach((engine) => {
      const item = document.createElement("div");
      item.className = "engine-item animate-fade-in";
      item.setAttribute("draggable", "true");
      item.setAttribute("data-id", engine.id);

      item.addEventListener("dragstart", handleDragStart);
      item.addEventListener("dragend", handleDragEnd);

      // Build HTML structure
      const mainDiv = document.createElement("div");
      mainDiv.className = "engine-main";

      // Drag Handle (⋮⋮ grid)
      const dragHandle = document.createElement("div");
      dragHandle.className = "drag-handle";
      dragHandle.title = "Drag to reorder";
      dragHandle.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="9" cy="12" r="1.5"></circle>
          <circle cx="9" cy="5" r="1.5"></circle>
          <circle cx="9" cy="19" r="1.5"></circle>
          <circle cx="15" cy="12" r="1.5"></circle>
          <circle cx="15" cy="5" r="1.5"></circle>
          <circle cx="15" cy="19" r="1.5"></circle>
        </svg>
      `;
      mainDiv.appendChild(dragHandle);

      // Extract domain for favicon fetching
      let faviconUrl = "https://www.google.com/s2/favicons?domain=google.com&sz=32";
      try {
        const parsedUrl = new URL(engine.url);
        faviconUrl = `https://www.google.com/s2/favicons?domain=${parsedUrl.hostname}&sz=32`;
      } catch (e) {
        console.warn("Could not parse URL for favicon:", engine.url);
      }

      const logoImg = document.createElement("img");
      logoImg.className = "engine-logo";
      logoImg.src = faviconUrl;
      logoImg.alt = `${engine.name} logo`;
      logoImg.onerror = () => {
        logoImg.src = "https://www.google.com/s2/favicons?domain=google.com&sz=32"; // generic fallback
      };

      const infoDiv = document.createElement("div");
      infoDiv.className = "engine-info";

      const nameSpan = document.createElement("span");
      nameSpan.className = "engine-name";
      nameSpan.textContent = engine.name;

      const urlSpan = document.createElement("span");
      urlSpan.className = "engine-url";
      urlSpan.textContent = engine.url;

      infoDiv.appendChild(nameSpan);
      infoDiv.appendChild(urlSpan);

      // --- Category Selector & Setup ---
      const categoryContainer = document.createElement("div");
      categoryContainer.className = "engine-category-container";

      const categoryLabel = document.createElement("span");
      categoryLabel.className = "category-label";
      categoryLabel.textContent = "Category:";
      categoryContainer.appendChild(categoryLabel);

      if (!isPremiumActive) {
        const lockedBadge = document.createElement("div");
        lockedBadge.className = "category-locked-badge";
        lockedBadge.innerHTML = `🔒 <span>Group</span>`;
        lockedBadge.title = "Activate Premium to group search engines into sub-menus";
        lockedBadge.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          triggerPremiumGuidance();
        });
        categoryContainer.appendChild(lockedBadge);
      } else {
        const select = document.createElement("select");
        select.className = "engine-category-select";
        select.setAttribute("data-id", engine.id);

        const optNone = document.createElement("option");
        optNone.value = "";
        optNone.textContent = "None (Main Menu)";
        if (!engine.category) {
          optNone.selected = true;
        }
        select.appendChild(optNone);

        const categories = [...new Set(engines.map(e => e.category).filter(Boolean))];
        categories.forEach((cat) => {
          const opt = document.createElement("option");
          opt.value = cat;
          opt.textContent = cat;
          if (engine.category === cat) {
            opt.selected = true;
          }
          select.appendChild(opt);
        });

        const optNew = document.createElement("option");
        optNew.value = "__new__";
        optNew.textContent = "+ New Category...";
        select.appendChild(optNew);

        categoryContainer.appendChild(select);

        select.addEventListener("mousedown", (e) => {
          e.stopPropagation();
        });

        select.addEventListener("change", () => {
          const val = select.value;
          if (val === "__new__") {
            select.style.display = "none";

            const inputWrapper = document.createElement("div");
            inputWrapper.className = "new-category-input-wrapper";

            const textInput = document.createElement("input");
            textInput.type = "text";
            textInput.className = "new-category-input";
            textInput.placeholder = "New category...";
            textInput.autocomplete = "off";

            const saveBtn = document.createElement("button");
            saveBtn.className = "btn-save-category";
            saveBtn.title = "Save Category";
            saveBtn.innerHTML = "✓";

            const cancelBtn = document.createElement("button");
            cancelBtn.className = "btn-cancel-category";
            cancelBtn.title = "Cancel";
            cancelBtn.innerHTML = "✗";

            inputWrapper.appendChild(textInput);
            inputWrapper.appendChild(saveBtn);
            inputWrapper.appendChild(cancelBtn);
            categoryContainer.appendChild(inputWrapper);

            textInput.focus();

            inputWrapper.addEventListener("mousedown", (ev) => {
              ev.stopPropagation();
            });

            saveBtn.addEventListener("click", (ev) => {
              ev.preventDefault();
              ev.stopPropagation();
              const newCat = textInput.value.trim();
              if (newCat) {
                updateEngineCategory(engine.id, newCat);
              } else {
                updateEngineCategory(engine.id, "");
              }
            });

            textInput.addEventListener("keydown", (ev) => {
              ev.stopPropagation();
              if (ev.key === "Enter") {
                ev.preventDefault();
                saveBtn.click();
              } else if (ev.key === "Escape") {
                ev.preventDefault();
                cancelBtn.click();
              }
            });

            cancelBtn.addEventListener("click", (ev) => {
              ev.preventDefault();
              ev.stopPropagation();
              inputWrapper.remove();
              select.style.display = "";
              select.value = engine.category || "";
            });
          } else {
            updateEngineCategory(engine.id, val);
          }
        });
      }

      infoDiv.appendChild(categoryContainer);
      // -----------------------

      mainDiv.appendChild(logoImg);
      mainDiv.appendChild(infoDiv);

      const actionsDiv = document.createElement("div");
      actionsDiv.className = "engine-actions";

      // Toggle Switch
      const labelSwitch = document.createElement("label");
      labelSwitch.className = "switch";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = engine.enabled;
      checkbox.addEventListener("change", () => {
        toggleEngine(engine.id, checkbox.checked);
      });

      const slider = document.createElement("span");
      slider.className = "slider";

      labelSwitch.appendChild(checkbox);
      labelSwitch.appendChild(slider);
      actionsDiv.appendChild(labelSwitch);

      // Delete button (only for custom engines)
      if (!engine.isDefault) {
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "btn-delete";
        deleteBtn.title = "Delete this engine";
        deleteBtn.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        `;
        deleteBtn.addEventListener("click", () => {
          deleteEngine(engine.id);
        });
        actionsDiv.appendChild(deleteBtn);
      }

      item.appendChild(mainDiv);
      item.appendChild(actionsDiv);
      enginesList.appendChild(item);
    });

    renderPresets(engines);
  }

  // --- HTML5 Drag & Drop Reordering ---
  let dragSourceEl = null;

  function handleDragStart(e) {
    this.classList.add("dragging");
    dragSourceEl = this;
    e.dataTransfer.effectAllowed = "move";
  }

  function handleDragEnd() {
    this.classList.remove("dragging");
    saveNewOrder();
  }

  function saveNewOrder() {
    const items = [...enginesList.querySelectorAll(".engine-item")];
    const newOrderIds = items.map((item) => item.getAttribute("data-id"));

    chrome.storage.sync.get("engines", (data) => {
      const engines = data.engines || DEFAULT_ENGINES;
      
      const reorderedEngines = [];
      newOrderIds.forEach((id) => {
        const found = engines.find((e) => e.id === id);
        if (found) {
          reorderedEngines.push(found);
        }
      });
      
      engines.forEach((e) => {
        if (!reorderedEngines.some((re) => re.id === e.id)) {
          reorderedEngines.push(e);
        }
      });

      chrome.storage.sync.set({ engines: reorderedEngines }, () => {
        renderPresets(reorderedEngines);
      });
    });
  }

  function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll(".engine-item:not(.dragging)")];

    return draggableElements.reduce((closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      if (offset < 0 && offset > closest.offset) {
        return { offset: offset, element: child };
      } else {
        return closest;
      }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
  }

  enginesList.addEventListener("dragover", (e) => {
    e.preventDefault();
    const draggingItem = document.querySelector(".engine-item.dragging");
    if (!draggingItem) return;
    
    const afterElement = getDragAfterElement(enginesList, e.clientY);
    if (afterElement == null) {
      enginesList.appendChild(draggingItem);
    } else {
      enginesList.insertBefore(draggingItem, afterElement);
    }
  });

  // --- Preset Library Catalog ---
  function renderPresets(engines) {
    const presetsGrid = document.getElementById("presets-grid");
    if (!presetsGrid) return;
    presetsGrid.innerHTML = "";

    PRESET_ENGINES.forEach((preset) => {
      const card = document.createElement("div");
      card.className = "preset-card animate-fade-in";

      const infoDiv = document.createElement("div");
      infoDiv.className = "preset-info";

      // Favicon
      let domain = "google.com";
      try {
        domain = new URL(preset.url).hostname;
      } catch (e) {}
      const logoImg = document.createElement("img");
      logoImg.className = "preset-logo";
      logoImg.src = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
      logoImg.alt = `${preset.name} logo`;
      logoImg.onerror = () => {
        logoImg.src = "https://www.google.com/s2/favicons?domain=google.com&sz=32";
      };

      const nameSpan = document.createElement("span");
      nameSpan.className = "preset-name";
      nameSpan.textContent = preset.name;

      infoDiv.appendChild(logoImg);
      infoDiv.appendChild(nameSpan);

      // Check if already added (match by name or exact search URL)
      const isAdded = engines.some(
        (e) => e.name.toLowerCase() === preset.name.toLowerCase() || e.url === preset.url
      );

      const addBtn = document.createElement("button");
      addBtn.className = "btn-add-preset";
      if (isAdded) {
        addBtn.classList.add("added");
        addBtn.textContent = "Added";
        addBtn.disabled = true;
      } else {
        addBtn.textContent = "+ Add";
        addBtn.addEventListener("click", () => {
          addPresetEngine(preset);
        });
      }

      card.appendChild(infoDiv);
      card.appendChild(addBtn);
      presetsGrid.appendChild(card);
    });
  }

  function addPresetEngine(preset) {
    chrome.storage.sync.get("engines", (data) => {
      const engines = data.engines || DEFAULT_ENGINES;
      
      const newEngine = {
        id: "custom_" + preset.name.toLowerCase() + "_" + Date.now(),
        name: preset.name,
        url: preset.url,
        enabled: true,
        isDefault: false
      };

      const updated = [...engines, newEngine];
      chrome.storage.sync.set({ engines: updated }, () => {
        renderEngines(updated);
      });
    });
  }

  // --- Search History Dashboard ---
  function loadHistory() {
    chrome.storage.local.get({ history: [] }, (data) => {
      currentHistory = data.history || [];
      filterAndRenderHistory();
    });
  }

  function filterAndRenderHistory() {
    if (!historyList) return;
    const filterText = (historySearchInput ? historySearchInput.value : "").trim().toLowerCase();
    
    const filtered = currentHistory.filter(
      (item) =>
        item.query.toLowerCase().includes(filterText) ||
        item.engineName.toLowerCase().includes(filterText)
    );

    historyList.innerHTML = "";

    if (filtered.length === 0) {
      const emptyMsg = currentHistory.length === 0 
        ? "No search history yet. Start searching!" 
        : "No matching history entries found.";
      
      historyList.innerHTML = `
        <div class="empty-state animate-fade-in">
          <span class="empty-state-icon">📖</span>
          <span>${emptyMsg}</span>
        </div>
      `;
      return;
    }

    filtered.forEach((item) => {
      const div = document.createElement("div");
      div.className = "history-item animate-fade-in";

      const mainDiv = document.createElement("div");
      mainDiv.className = "history-main";

      const emojiSpan = document.createElement("span");
      emojiSpan.className = "history-emoji";
      emojiSpan.textContent = getEmojiForEngineName(item.engineName);

      const infoDiv = document.createElement("div");
      infoDiv.className = "history-info";

      const querySpan = document.createElement("span");
      querySpan.className = "history-query";
      querySpan.textContent = item.query;
      querySpan.title = item.query;

      const metaSpan = document.createElement("span");
      metaSpan.className = "history-meta";
      metaSpan.textContent = `on ${item.engineName} • ${getRelativeTime(item.timestamp)}`;

      infoDiv.appendChild(querySpan);
      infoDiv.appendChild(metaSpan);
      mainDiv.appendChild(emojiSpan);
      mainDiv.appendChild(infoDiv);

      const actionsDiv = document.createElement("div");
      actionsDiv.className = "history-actions";

      // Re-run search
      const runBtn = document.createElement("a");
      runBtn.className = "btn-history-action";
      runBtn.href = item.url;
      runBtn.target = "_blank";
      runBtn.title = "Re-run search";
      runBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
          <polyline points="15 3 21 3 21 9"></polyline>
          <line x1="10" y1="14" x2="21" y2="3"></line>
        </svg>
      `;
      runBtn.addEventListener("click", (e) => {
        e.preventDefault();
        chrome.runtime.sendMessage({ 
          action: "openSearchTab", 
          url: item.url,
          query: item.query,
          engineName: item.engineName
        }, () => {
          loadHistory(); // Reload to show new search entry in history
        });
      });

      // Delete entry
      const deleteBtn = document.createElement("button");
      deleteBtn.className = "btn-history-action btn-delete-history";
      deleteBtn.title = "Delete this entry";
      deleteBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        </svg>
      `;
      deleteBtn.addEventListener("click", () => {
        deleteHistoryItem(item.id);
      });

      actionsDiv.appendChild(runBtn);
      actionsDiv.appendChild(deleteBtn);

      div.appendChild(mainDiv);
      div.appendChild(actionsDiv);
      historyList.appendChild(div);
    });
  }

  function deleteHistoryItem(id) {
    chrome.storage.local.get({ history: [] }, (data) => {
      const updated = (data.history || []).filter((item) => item.id !== id);
      chrome.storage.local.set({ history: updated }, () => {
        currentHistory = updated;
        filterAndRenderHistory();
      });
    });
  }

  function clearHistoryLog() {
    if (confirm("Are you sure you want to clear your search log?")) {
      chrome.storage.local.set({ history: [] }, () => {
        currentHistory = [];
        filterAndRenderHistory();
      });
    }
  }

  function exportHistoryLog() {
    if (currentHistory.length === 0) {
      alert("No search history to export.");
      return;
    }

    const csvHeaders = ["Date", "Search Query", "Search Engine", "URL"];
    const csvRows = [csvHeaders.join(",")];

    currentHistory.forEach((item) => {
      // Format date nicely
      const date = new Date(item.timestamp).toISOString().replace(/T/, " ").replace(/\..+/, "");
      const escapedQuery = `"${item.query.replace(/"/g, '""')}"`;
      const escapedEngine = `"${item.engineName.replace(/"/g, '""')}"`;
      const escapedUrl = `"${item.url.replace(/"/g, '""')}"`;

      csvRows.push([date, escapedQuery, escapedEngine, escapedUrl].join(","));
    });

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `quick_search_history_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function getEmojiForEngineName(name) {
    const lower = name.toLowerCase();
    if (lower.includes("mathworks")) return "📊";
    if (lower.includes("wikipedia")) return "📖";
    if (lower.includes("mdn")) return "🌐";
    if (lower.includes("stackoverflow") || lower.includes("stack overflow")) return "💬";
    if (lower.includes("google")) return "🔍";
    if (lower.includes("youtube")) return "🎥";
    if (lower.includes("github")) return "💻";
    if (lower.includes("reddit")) return "🤖";
    if (lower.includes("amazon")) return "🛒";
    if (lower.includes("bing")) return "🔎";
    if (lower.includes("yahoo")) return "🟣";
    return "🚀";
  }

  function getRelativeTime(timestamp) {
    const now = Date.now();
    const diff = now - timestamp;

    const sec = 1000;
    const min = 60 * sec;
    const hr = 60 * min;
    const day = 24 * hr;

    if (diff < min) {
      return "just now";
    } else if (diff < hr) {
      const mins = Math.floor(diff / min);
      return `${mins}m ago`;
    } else if (diff < day) {
      const hrs = Math.floor(diff / hr);
      return `${hrs}h ago`;
    } else {
      const days = Math.floor(diff / day);
      if (days === 1) return "yesterday";
      return `${days}d ago`;
    }
  }

  // Register history event listeners
  if (historySearchInput) {
    historySearchInput.addEventListener("input", filterAndRenderHistory);
  }
  if (btnClearHistory) {
    btnClearHistory.addEventListener("click", clearHistoryLog);
  }
  if (btnExportHistory) {
    btnExportHistory.addEventListener("click", exportHistoryLog);
  }

  // Toggle engine status (enable/disable)
  function toggleEngine(id, isEnabled) {
    chrome.storage.sync.get("engines", (data) => {
      const engines = data.engines || DEFAULT_ENGINES;
      const updated = engines.map((engine) => {
        if (engine.id === id) {
          return { ...engine, enabled: isEnabled };
        }
        return engine;
      });
      chrome.storage.sync.set({ engines: updated }, () => {
        renderPresets(updated);
      });
    });
  }

  // Delete custom engine
  function deleteEngine(id) {
    chrome.storage.sync.get("engines", (data) => {
      const engines = data.engines || DEFAULT_ENGINES;
      const updated = engines.filter((engine) => engine.id !== id);
      chrome.storage.sync.set({ engines: updated }, () => {
        renderEngines(updated);
      });
    });
  }

  // Bind click on custom category input group to guide free tier users to premium unlock
  if (categoryInputGroup && engineCategoryInput) {
    categoryInputGroup.addEventListener("click", (e) => {
      if (engineCategoryInput.disabled) {
        e.preventDefault();
        triggerPremiumGuidance();
      }
    });
  }

  // Handle adding custom engine
  addForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = engineNameInput.value.trim();
    const url = engineUrlInput.value.trim();

    // Basic Validation: URL must contain %s
    if (!url.includes("%s")) {
      alert("Error: The Search URL must contain '%s' where your search query will be inserted.");
      return;
    }

    getPremiumStatus().then((status) => {
      const category = (status.active && engineCategoryInput) ? engineCategoryInput.value.trim() : "";

      chrome.storage.sync.get("engines", (data) => {
        const engines = data.engines || DEFAULT_ENGINES;

        const newEngine = {
          id: "custom_" + Date.now(),
          name: name,
          url: url,
          category: category || undefined,
          enabled: true,
          isDefault: false
        };

        const updated = [...engines, newEngine];
        chrome.storage.sync.set({ engines: updated }, () => {
          renderEngines(updated, status.active);
          // Reset form
          addForm.reset();
        });
      });
    });
  });

  // Open Ko-fi link in a new tab
  const kofiLink = document.getElementById("kofi-link");
  if (kofiLink) {
    kofiLink.addEventListener("click", (e) => {
      e.preventDefault();
      chrome.tabs.create({ url: "https://ko-fi.com/s/b5dc092d86" });
    });
  }

  // --- Premium Activation & Bubble Logic ---

  function checkAndRenderPremiumStatus() {
    getPremiumStatus().then((status) => {
      if (status.active) {
        // UI is Premium Active
        appBadge.textContent = "Premium ✨";
        appBadge.classList.add("premium-active");
        
        // Configure Bubble Toggle
        bubbleToggle.removeAttribute("disabled");
        bubbleSwitchContainer.removeAttribute("title");
        bubbleSwitchContainer.style.cursor = "pointer";

        // Configure Categories Toggle
        if (categoriesToggle) {
          categoriesToggle.removeAttribute("disabled");
        }
        if (categoriesSwitchContainer) {
          categoriesSwitchContainer.removeAttribute("title");
          categoriesSwitchContainer.style.cursor = "pointer";
        }

        // Configure Hotkeys Toggle
        if (hotkeysToggle) {
          hotkeysToggle.removeAttribute("disabled");
        }
        if (hotkeysSwitchContainer) {
          hotkeysSwitchContainer.removeAttribute("title");
          hotkeysSwitchContainer.style.cursor = "pointer";
        }

        // Configure Groups Toggle
        if (groupsToggle) {
          groupsToggle.removeAttribute("disabled");
        }
        if (groupsSwitchContainer) {
          groupsSwitchContainer.removeAttribute("title");
          groupsSwitchContainer.style.cursor = "pointer";
        }

        // Configure Category Add Input
        if (engineCategoryInput) {
          engineCategoryInput.removeAttribute("disabled");
          engineCategoryInput.placeholder = "e.g. Documentation";
        }
        if (categoryInputGroup) {
          categoryInputGroup.removeAttribute("title");
          categoryInputGroup.style.cursor = "default";
        }

        // Configure Groups Tab View
        if (groupsLockedState) groupsLockedState.style.display = "none";
        if (groupsActiveState) groupsActiveState.style.display = "flex";
        
        // Render Premium Card in active state
        renderPremiumActiveCard(status);
      } else {
        // UI is Lite (non-premium)
        appBadge.textContent = "Lite V1.0";
        appBadge.classList.remove("premium-active");
        
        // Disable Bubble Toggle
        bubbleToggle.setAttribute("disabled", "true");
        bubbleToggle.checked = false;
        bubbleSwitchContainer.setAttribute("title", "Activate Premium to enable this feature");
        bubbleSwitchContainer.style.cursor = "not-allowed";

        // Disable Categories Toggle
        if (categoriesToggle) {
          categoriesToggle.setAttribute("disabled", "true");
          categoriesToggle.checked = false;
        }
        if (categoriesSwitchContainer) {
          categoriesSwitchContainer.setAttribute("title", "Activate Premium to enable this feature");
          categoriesSwitchContainer.style.cursor = "not-allowed";
        }

        // Disable Hotkeys Toggle
        if (hotkeysToggle) {
          hotkeysToggle.setAttribute("disabled", "true");
          hotkeysToggle.checked = false;
        }
        if (hotkeysSwitchContainer) {
          hotkeysSwitchContainer.setAttribute("title", "Activate Premium to enable this feature");
          hotkeysSwitchContainer.style.cursor = "not-allowed";
        }

        // Disable Groups Toggle
        if (groupsToggle) {
          groupsToggle.setAttribute("disabled", "true");
          groupsToggle.checked = false;
        }
        if (groupsSwitchContainer) {
          groupsSwitchContainer.setAttribute("title", "Activate Premium to enable this feature");
          groupsSwitchContainer.style.cursor = "not-allowed";
        }

        // Disable Category Add Input
        if (engineCategoryInput) {
          engineCategoryInput.setAttribute("disabled", "true");
          engineCategoryInput.placeholder = "Upgrade to unlock categories";
          engineCategoryInput.value = "";
        }
        if (categoryInputGroup) {
          categoryInputGroup.setAttribute("title", "Activate Premium to group search engines");
          categoryInputGroup.style.cursor = "not-allowed";
        }

        // Configure Groups Tab View
        if (groupsLockedState) groupsLockedState.style.display = "flex";
        if (groupsActiveState) groupsActiveState.style.display = "none";
        
        // Render Premium Form
        renderPremiumFormCard();
      }

      // Also reload engines, hotkeys, and groups to reflect the updated premium lock status
      chrome.storage.sync.get(["engines", "hotkeys", "groups"], (data) => {
        const engines = data.engines || DEFAULT_ENGINES;
        const hotkeys = data.hotkeys || {};
        const groups = data.groups || [];
        renderEngines(engines, status.active);
        renderHotkeys(engines, hotkeys, status.active);
        renderGroups(groups, engines, status.active);
        loadPreferencesSettings();
      });
    });
  }

  function renderPremiumActiveCard(status) {
    premiumCard.parentElement.classList.add("active-state");
    const issuedText = status.issuedTo ? `<p class="premium-description" style="margin-top: 4px; font-weight: 600; color: #b45309;">Supporter License: ${status.issuedTo}</p>` : '';
    premiumCard.innerHTML = `
      <div class="premium-header animate-fade-in">
        <span class="premium-title">💎 Premium Status: Active</span>
        <p class="premium-description">You have unlocked all Pro features! Thank you for supporting the development.</p>
        ${issuedText}
      </div>
      <div class="premium-active-row animate-fade-in">
        <span class="premium-active-label">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color: #d97706;">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
          License Active
        </span>
        <button class="btn-deactivate" id="deactivate-btn">Deactivate</button>
      </div>
    `;
    
    document.getElementById("deactivate-btn").addEventListener("click", () => {
      setPremiumStatus(false).then(() => {
        chrome.storage.sync.set({ bubbleEnabled: false, categoriesEnabled: false, hotkeysEnabled: false, groupsEnabled: false }, () => {
          checkAndRenderPremiumStatus();
        });
      });
    });
  }

  function renderPremiumFormCard() {
    premiumCard.parentElement.classList.remove("active-state");
    premiumCard.innerHTML = `
      <div class="premium-header">
        <span class="premium-title">Unlock Premium Mode</span>
        <p class="premium-description">Upload your <code>license.key</code> file received after supporting on Ko-fi to unlock all Pro features.</p>
      </div>
      
      <!-- Drag & Drop Zone -->
      <div class="license-drop-zone" id="license-drop-zone">
        <span class="license-drop-zone-icon">🔑</span>
        <span class="license-drop-zone-text">Drag & drop your license.key file here</span>
        <span class="license-drop-zone-subtext">or click to browse files</span>
        <input type="file" id="license-file-input" class="license-file-input" accept=".key,.json">
      </div>
      
      <div class="premium-message" id="premium-message" style="margin-top: 8px;"></div>
    `;

    // Bind Drag and Drop events
    const dropZone = document.getElementById("license-drop-zone");
    const fileInput = document.getElementById("license-file-input");

    if (dropZone && fileInput) {
      // Click on drop zone triggers file input click
      dropZone.addEventListener("click", () => {
        fileInput.click();
      });

      // Drag events
      dropZone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropZone.classList.add("dragover");
      });

      dropZone.addEventListener("dragleave", () => {
        dropZone.classList.remove("dragover");
      });

      dropZone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropZone.classList.remove("dragover");
        const files = e.dataTransfer.files;
        if (files.length > 0) {
          handleLicenseFile(files[0]);
        }
      });

      // File input change
      fileInput.addEventListener("change", (e) => {
        const files = e.target.files;
        if (files.length > 0) {
          handleLicenseFile(files[0]);
        }
      });
    }
  }

  function handleLicenseFile(file) {
    const message = document.getElementById("premium-message");
    if (!message) return;

    // Show loading state
    message.className = "premium-message success animate-fade-in";
    message.textContent = "Reading license file...";

    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target.result;
      const result = await verifyLicenseFile(text);

      if (result.isValid) {
        message.className = "premium-message success animate-fade-in";
        message.textContent = `Valid License! Activating Premium... ✨`;
        
        setTimeout(() => {
          setPremiumStatus(true, "LICENSE_FILE", result.details).then(() => {
            chrome.storage.sync.set({ 
              bubbleEnabled: true, 
              categoriesEnabled: true, 
              hotkeysEnabled: true, 
              groupsEnabled: true 
            }, () => {
              bubbleToggle.checked = true;
              if (categoriesToggle) categoriesToggle.checked = true;
              if (hotkeysToggle) hotkeysToggle.checked = true;
              if (groupsToggle) groupsToggle.checked = true;
              checkAndRenderPremiumStatus();
            });
          });
        }, 1000);
      } else {
        message.className = "premium-message error";
        message.textContent = result.error || "Verification failed.";
        message.style.animation = 'none';
        message.offsetHeight; /* trigger reflow */
        message.style.animation = null;
      }
    };

    reader.onerror = () => {
      message.className = "premium-message error";
      message.textContent = "Error reading the file.";
    };

    reader.readAsText(file);
  }

  function loadHotkeys() {
    chrome.storage.sync.get(["engines", "hotkeys"], (data) => {
      const engines = data.engines || DEFAULT_ENGINES;
      const hotkeys = data.hotkeys || {};
      getPremiumStatus().then((status) => {
        renderHotkeys(engines, hotkeys, status.active);
      });
    });
  }

  function renderHotkeys(engines, hotkeys, isPremiumActive) {
    const hotkeysList = document.getElementById("hotkeys-list");
    if (!hotkeysList) return;
    hotkeysList.innerHTML = "";

    const enabledEngines = engines.filter(e => e.enabled);

    if (enabledEngines.length === 0) {
      hotkeysList.innerHTML = `<div class="empty-state">No search engines enabled. Enable some in the Engines tab.</div>`;
      return;
    }

    const container = document.querySelector(".hotkeys-container");
    if (container) {
      if (isPremiumActive) {
        container.classList.remove("disabled");
      } else {
        container.classList.add("disabled");
      }
    }

    enabledEngines.forEach((engine) => {
      const item = document.createElement("div");
      item.className = "hotkey-item animate-fade-in";

      const infoDiv = document.createElement("div");
      infoDiv.className = "hotkey-engine-info";

      let faviconUrl = "https://www.google.com/s2/favicons?domain=google.com&sz=32";
      try {
        const parsedUrl = new URL(engine.url);
        faviconUrl = `https://www.google.com/s2/favicons?domain=${parsedUrl.hostname}&sz=32`;
      } catch (e) {}

      const logoImg = document.createElement("img");
      logoImg.className = "hotkey-engine-logo";
      logoImg.src = faviconUrl;
      logoImg.onerror = () => {
        logoImg.src = "https://www.google.com/s2/favicons?domain=google.com&sz=32";
      };

      const nameSpan = document.createElement("span");
      nameSpan.className = "hotkey-engine-name";
      nameSpan.textContent = engine.name;

      infoDiv.appendChild(logoImg);
      infoDiv.appendChild(nameSpan);

      const wrapper = document.createElement("div");
      wrapper.className = "hotkey-input-wrapper";

      const input = document.createElement("input");
      input.type = "text";
      input.className = "hotkey-input";
      input.setAttribute("data-id", engine.id);
      input.placeholder = "Press shortcut...";
      input.readOnly = true;

      const hotkey = hotkeys[engine.id];
      if (hotkey && hotkey.display) {
        input.value = hotkey.display;
      }

      if (!isPremiumActive) {
        input.setAttribute("disabled", "true");
      }

      const clearBtn = document.createElement("button");
      clearBtn.className = "btn-clear-hotkey";
      clearBtn.setAttribute("data-id", engine.id);
      clearBtn.innerHTML = "×";
      clearBtn.title = "Clear hotkey";
      if (!isPremiumActive || !hotkey) {
        clearBtn.style.display = "none";
      }

      // Recording logic
      input.addEventListener("focus", () => {
        if (!isPremiumActive) return;
        input.classList.add("recording");
        input.value = "Press keys...";
      });

      input.addEventListener("blur", () => {
        input.classList.remove("recording");
        // Restore current hotkey value
        chrome.storage.sync.get("hotkeys", (data) => {
          const current = data.hotkeys || {};
          const hk = current[engine.id];
          input.value = hk ? hk.display : "";
        });
      });

      input.addEventListener("keydown", (e) => {
        if (!isPremiumActive) return;
        e.preventDefault();
        e.stopPropagation();

        const key = e.key;

        // Escape cancels recording
        if (key === "Escape") {
          input.blur();
          return;
        }

        // Backspace or Delete clears hotkey
        if (key === "Backspace" || key === "Delete") {
          clearHotkey(engine.id);
          input.blur();
          return;
        }

        // Enforce that a modifier key must be present, and the key itself is not a modifier key
        const hasModifier = e.ctrlKey || e.altKey || e.shiftKey || e.metaKey;
        const isModifier = ["Control", "Alt", "Shift", "Meta"].includes(key);

        if (isModifier) {
          // Update display to show modifiers held so far
          const parts = [];
          if (e.ctrlKey) parts.push("Ctrl");
          if (e.altKey) parts.push("Alt");
          if (e.shiftKey) parts.push("Shift");
          if (e.metaKey) parts.push("Meta");
          input.value = parts.join(" + ") + " + ...";
          return;
        }

        if (!hasModifier) {
          // Show tip
          input.value = "Need modifier key...";
          return;
        }

        // We have modifier(s) and a non-modifier key!
        const parts = [];
        if (e.ctrlKey) parts.push("Ctrl");
        if (e.altKey) parts.push("Alt");
        if (e.shiftKey) parts.push("Shift");
        if (e.metaKey) parts.push("Meta");
        
        let keyDisplay = key;
        if (key === " ") keyDisplay = "Space";
        else if (key.length === 1) keyDisplay = key.toUpperCase();
        
        parts.push(keyDisplay);
        const display = parts.join(" + ");

        const newHotkey = {
          key: key,
          ctrlKey: e.ctrlKey,
          altKey: e.altKey,
          shiftKey: e.shiftKey,
          metaKey: e.metaKey,
          display: display
        };

        saveHotkey(engine.id, newHotkey);
        input.blur();
      });

      clearBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        clearHotkey(engine.id);
      });

      wrapper.appendChild(input);
      wrapper.appendChild(clearBtn);

      item.appendChild(infoDiv);
      item.appendChild(wrapper);
      hotkeysList.appendChild(item);
    });
  }

  function saveHotkey(engineId, hotkeyObj) {
    chrome.storage.sync.get("hotkeys", (data) => {
      const hotkeys = data.hotkeys || {};
      hotkeys[engineId] = hotkeyObj;
      chrome.storage.sync.set({ hotkeys }, () => {
        loadHotkeys();
      });
    });
  }

  function clearHotkey(engineId) {
    chrome.storage.sync.get("hotkeys", (data) => {
      const hotkeys = data.hotkeys || {};
      delete hotkeys[engineId];
      chrome.storage.sync.set({ hotkeys }, () => {
        loadHotkeys();
      });
    });
  }

  function updateBubbleSizeSubpanelVisibility(isPremiumActive, isBubbleEnabled) {
    if (bubbleSizeSubpanel) {
      if (isPremiumActive && isBubbleEnabled) {
        bubbleSizeSubpanel.style.display = "block";
      } else {
        bubbleSizeSubpanel.style.display = "none";
      }
    }
  }

  function loadPreferencesSettings() {
    chrome.storage.sync.get(["bubbleEnabled", "categoriesEnabled", "hotkeysEnabled", "groupsEnabled", "bubbleSize"], (data) => {
      getPremiumStatus().then((status) => {
        const size = data.bubbleSize || "medium";
        if (bubbleSizeSelector) {
          bubbleSizeSelector.querySelectorAll(".size-btn").forEach((btn) => {
            if (btn.getAttribute("data-size") === size) {
              btn.classList.add("active");
            } else {
              btn.classList.remove("active");
            }
          });
        }

        if (status.active) {
          const isBubbleEnabled = data.bubbleEnabled !== false;
          bubbleToggle.checked = isBubbleEnabled;
          updateBubbleSizeSubpanelVisibility(true, isBubbleEnabled);
          if (categoriesToggle) {
            categoriesToggle.checked = data.categoriesEnabled !== false;
          }
          if (hotkeysToggle) {
            hotkeysToggle.checked = data.hotkeysEnabled !== false;
          }
          if (groupsToggle) {
            groupsToggle.checked = data.groupsEnabled !== false;
          }
        } else {
          bubbleToggle.checked = false;
          updateBubbleSizeSubpanelVisibility(false, false);
          if (categoriesToggle) {
            categoriesToggle.checked = false;
          }
          if (hotkeysToggle) {
            hotkeysToggle.checked = false;
          }
          if (groupsToggle) {
            groupsToggle.checked = false;
          }
        }
      });
    });
  }

  // Handle Switch clicks for lock guidance
  bubbleSwitchContainer.addEventListener("click", (e) => {
    if (bubbleToggle.disabled) {
      e.preventDefault();
      triggerPremiumGuidance();
    }
  });

  if (categoriesSwitchContainer) {
    categoriesSwitchContainer.addEventListener("click", (e) => {
      if (categoriesToggle && categoriesToggle.disabled) {
        e.preventDefault();
        triggerPremiumGuidance();
      }
    });
  }

  if (hotkeysSwitchContainer) {
    hotkeysSwitchContainer.addEventListener("click", (e) => {
      if (hotkeysToggle && hotkeysToggle.disabled) {
        e.preventDefault();
        triggerPremiumGuidance();
      }
    });
  }

  if (groupsSwitchContainer) {
    groupsSwitchContainer.addEventListener("click", (e) => {
      if (groupsToggle && groupsToggle.disabled) {
        e.preventDefault();
        triggerPremiumGuidance();
      }
    });
  }

  bubbleToggle.addEventListener("change", () => {
    chrome.storage.sync.set({ bubbleEnabled: bubbleToggle.checked }, () => {
      getPremiumStatus().then((status) => {
        updateBubbleSizeSubpanelVisibility(status.active, bubbleToggle.checked);
      });
    });
  });

  // Bubble size selector click listeners
  if (bubbleSizeSelector) {
    bubbleSizeSelector.querySelectorAll(".size-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const selectedSize = btn.getAttribute("data-size");
        chrome.storage.sync.set({ bubbleSize: selectedSize }, () => {
          bubbleSizeSelector.querySelectorAll(".size-btn").forEach((b) => {
            b.classList.remove("active");
          });
          btn.classList.add("active");
        });
      });
    });
  }

  if (categoriesToggle) {
    categoriesToggle.addEventListener("change", () => {
      chrome.storage.sync.set({ categoriesEnabled: categoriesToggle.checked });
    });
  }

  if (hotkeysToggle) {
    hotkeysToggle.addEventListener("change", () => {
      chrome.storage.sync.set({ hotkeysEnabled: hotkeysToggle.checked });
    });
  }

  if (groupsToggle) {
    groupsToggle.addEventListener("change", () => {
      chrome.storage.sync.set({ groupsEnabled: groupsToggle.checked });
    });
  }

  // Handle Hotkey Card click for lock guidance
  const hotkeysCard = document.getElementById("hotkeys-card");
  if (hotkeysCard) {
    hotkeysCard.addEventListener("click", (e) => {
      getPremiumStatus().then((status) => {
        if (!status.active) {
          e.preventDefault();
          triggerPremiumGuidance();
        }
      });
    });
  }

  // Handle Unlock Groups Promo Button click
  if (btnUnlockGroupsAction) {
    btnUnlockGroupsAction.addEventListener("click", (e) => {
      e.preventDefault();
      // Navigate to Options Tab
      const settingsTabBtn = document.querySelector('.tab-btn[data-tab="settings"]');
      if (settingsTabBtn) {
        settingsTabBtn.click();
      }
      triggerPremiumGuidance();
    });
  }

  // Create Group Form Submission
  if (createGroupForm) {
    createGroupForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = groupNameInput.value.trim();
      const checkboxes = groupEnginesCheckboxes.querySelectorAll(".group-engine-checkbox-input:checked");
      
      if (checkboxes.length === 0) {
        alert("Please select at least one search engine for this group.");
        return;
      }
      
      const selectedEngineIds = Array.from(checkboxes).map(cb => cb.value);
      
      chrome.storage.sync.get("groups", (data) => {
        const groups = data.groups || [];
        const newGroup = {
          id: "group_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5),
          name: name,
          engines: selectedEngineIds,
          enabled: true
        };
        
        const updated = [...groups, newGroup];
        chrome.storage.sync.set({ groups: updated }, () => {
          loadGroups();
          createGroupForm.reset();
        });
      });
    });
  }

  // --- Search Groups Functions ---
  function loadGroups() {
    chrome.storage.sync.get(["groups", "engines"], (data) => {
      const groups = data.groups || [];
      const engines = data.engines || DEFAULT_ENGINES;
      getPremiumStatus().then((status) => {
        renderGroups(groups, engines, status.active);
      });
    });
  }

  function renderGroups(groups, engines, isPremiumActive) {
    if (!groupsList || !groupEnginesCheckboxes) return;
    
    groupsList.innerHTML = "";
    groupEnginesCheckboxes.innerHTML = "";
    
    if (!isPremiumActive) {
      return; // Handled by locked vs active view toggles in checkAndRenderPremiumStatus
    }
    
    // 1. Render Group List
    if (groups.length === 0) {
      groupsList.innerHTML = `
        <div class="empty-state animate-fade-in">
          <span class="empty-state-icon">⚡</span>
          <span>No search groups configured. Create one below!</span>
        </div>
      `;
    } else {
      groups.forEach((group) => {
        const item = document.createElement("div");
        item.className = "group-item animate-fade-in";
        
        const mainDiv = document.createElement("div");
        mainDiv.className = "group-main";
        
        const nameSpan = document.createElement("span");
        nameSpan.className = "group-name";
        nameSpan.textContent = group.name;
        mainDiv.appendChild(nameSpan);
        
        const enginesDiv = document.createElement("div");
        enginesDiv.className = "group-engines-list";
        
        group.engines.forEach((engineId) => {
          const engine = engines.find(e => e.id === engineId);
          if (engine) {
            const badge = document.createElement("span");
            badge.className = "group-engine-badge";
            
            let faviconUrl = "https://www.google.com/s2/favicons?domain=google.com&sz=32";
            try {
              const parsedUrl = new URL(engine.url);
              faviconUrl = `https://www.google.com/s2/favicons?domain=${parsedUrl.hostname}&sz=32`;
            } catch (e) {}
            
            const logoImg = document.createElement("img");
            logoImg.src = faviconUrl;
            logoImg.onerror = () => {
              logoImg.src = "https://www.google.com/s2/favicons?domain=google.com&sz=32";
            };
            
            const nameNode = document.createTextNode(engine.name);
            badge.appendChild(logoImg);
            badge.appendChild(nameNode);
            enginesDiv.appendChild(badge);
          }
        });
        
        mainDiv.appendChild(enginesDiv);
        item.appendChild(mainDiv);
        
        const actionsDiv = document.createElement("div");
        actionsDiv.className = "group-actions";
        
        // Toggle Switch
        const labelSwitch = document.createElement("label");
        labelSwitch.className = "switch";
        
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = group.enabled;
        checkbox.addEventListener("change", () => {
          toggleGroup(group.id, checkbox.checked);
        });
        
        const slider = document.createElement("span");
        slider.className = "slider";
        
        labelSwitch.appendChild(checkbox);
        labelSwitch.appendChild(slider);
        actionsDiv.appendChild(labelSwitch);
        
        // Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "btn-delete";
        deleteBtn.title = "Delete this group";
        deleteBtn.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        `;
        deleteBtn.addEventListener("click", () => {
          deleteGroup(group.id);
        });
        actionsDiv.appendChild(deleteBtn);
        
        item.appendChild(actionsDiv);
        groupsList.appendChild(item);
      });
    }
    
    // 2. Render Engines Checklist in creation form
    const enabledEngines = engines.filter(e => e.enabled);
    if (enabledEngines.length === 0) {
      groupEnginesCheckboxes.innerHTML = `<div class="empty-state" style="padding: 10px;">Enable search engines in the Engines tab first!</div>`;
    } else {
      enabledEngines.forEach((engine) => {
        const itemLabel = document.createElement("label");
        itemLabel.className = "group-engine-checkbox-item";
        
        const leftDiv = document.createElement("div");
        leftDiv.className = "group-engine-checkbox-left";
        
        let faviconUrl = "https://www.google.com/s2/favicons?domain=google.com&sz=32";
        try {
          const parsedUrl = new URL(engine.url);
          faviconUrl = `https://www.google.com/s2/favicons?domain=${parsedUrl.hostname}&sz=32`;
        } catch (e) {}
        
        const logoImg = document.createElement("img");
        logoImg.className = "group-engine-checkbox-logo";
        logoImg.src = faviconUrl;
        logoImg.onerror = () => {
          logoImg.src = "https://www.google.com/s2/favicons?domain=google.com&sz=32";
        };
        
        const nameSpan = document.createElement("span");
        nameSpan.className = "group-engine-checkbox-name";
        nameSpan.textContent = engine.name;
        
        leftDiv.appendChild(logoImg);
        leftDiv.appendChild(nameSpan);
        
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "group-engine-checkbox-input";
        checkbox.value = engine.id;
        
        itemLabel.appendChild(leftDiv);
        itemLabel.appendChild(checkbox);
        groupEnginesCheckboxes.appendChild(itemLabel);
      });
    }
  }

  function toggleGroup(id, isEnabled) {
    chrome.storage.sync.get("groups", (data) => {
      const groups = data.groups || [];
      const updated = groups.map((g) => {
        if (g.id === id) {
          return { ...g, enabled: isEnabled };
        }
        return g;
      });
      chrome.storage.sync.set({ groups: updated }, () => {
        loadGroups();
      });
    });
  }

  function deleteGroup(id) {
    if (confirm("Are you sure you want to delete this group?")) {
      chrome.storage.sync.get("groups", (data) => {
        const groups = data.groups || [];
        const updated = groups.filter((g) => g.id !== id);
        chrome.storage.sync.set({ groups: updated }, () => {
          loadGroups();
        });
      });
    }
  }

  // Listen for storage changes to keep UI synchronized
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "sync") {
      if (changes.bubbleSize) {
        const newSize = changes.bubbleSize.newValue || "medium";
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
        bubbleToggle.checked = isEnabled;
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
