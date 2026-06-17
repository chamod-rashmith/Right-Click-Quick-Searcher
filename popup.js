const DEFAULT_ENGINES = [
  { id: "mathworks", name: "MathWorks", url: "https://www.mathworks.com/search/site_search.html?q=%s", enabled: true, isDefault: true },
  { id: "wikipedia", name: "Wikipedia", url: "https://en.wikipedia.org/wiki/Special:Search?search=%s", enabled: true, isDefault: true },
  { id: "mdn", name: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/search?q=%s", enabled: true, isDefault: true },
  { id: "stackoverflow", name: "Stack Overflow", url: "https://stackoverflow.com/search?q=%s", enabled: true, isDefault: true },
  { id: "google", name: "Google", url: "https://www.google.com/search?q=%s", enabled: true, isDefault: true }
];

document.addEventListener("DOMContentLoaded", () => {
  const enginesList = document.getElementById("engines-list");
  const addForm = document.getElementById("add-engine-form");
  const engineNameInput = document.getElementById("engine-name");
  const engineUrlInput = document.getElementById("engine-url");

  // Load and render engines
  function loadEngines() {
    chrome.storage.sync.get("engines", (data) => {
      const engines = data.engines || DEFAULT_ENGINES;
      renderEngines(engines);
    });
  }

  // Render the list of engines in the UI
  function renderEngines(engines) {
    enginesList.innerHTML = "";

    if (engines.length === 0) {
      enginesList.innerHTML = `<div class="empty-state">No engines configured. Add one below!</div>`;
      return;
    }

    engines.forEach((engine) => {
      const item = document.createElement("div");
      item.className = "engine-item animate-fade-in";

      // Build HTML structure
      const mainDiv = document.createElement("div");
      mainDiv.className = "engine-main";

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
      chrome.storage.sync.set({ engines: updated });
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

    chrome.storage.sync.get("engines", (data) => {
      const engines = data.engines || DEFAULT_ENGINES;

      const newEngine = {
        id: "custom_" + Date.now(),
        name: name,
        url: url,
        enabled: true,
        isDefault: false
      };

      const updated = [...engines, newEngine];
      chrome.storage.sync.set({ engines: updated }, () => {
        renderEngines(updated);
        // Reset form
        addForm.reset();
      });
    });
  });

  // Open Ko-fi link in a new tab
  const kofiLink = document.getElementById("kofi-link");
  if (kofiLink) {
    kofiLink.addEventListener("click", (e) => {
      e.preventDefault();
      chrome.tabs.create({ url: "https://ko-fi.com/chamodrashmith" });
    });
  }

  // Initial load
  loadEngines();
});
