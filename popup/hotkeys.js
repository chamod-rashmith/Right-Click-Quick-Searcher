/**
 * Right-Click Quick Searcher - Hotkeys Module
 */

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
