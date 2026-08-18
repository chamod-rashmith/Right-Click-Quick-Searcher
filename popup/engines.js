/**
 * Right-Click Quick Searcher - Search Engines Module
 */

let dragSourceEl = null;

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
  const enginesList = document.getElementById("engines-list");
  if (!enginesList) return;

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

  engines.forEach((engine, index) => {
    const item = document.createElement("div");
    item.className = "engine-item animate-fade-in";
    item.setAttribute("draggable", "true");
    item.setAttribute("data-id", engine.id);

    item.addEventListener("dragstart", handleDragStart);
    item.addEventListener("dragend", handleDragEnd);

    // Build HTML structure
    const mainDiv = document.createElement("div");
    mainDiv.className = "engine-main";

    // Reorder Controls (Drag Handle + Up / Down Arrow Buttons)
    const reorderControls = document.createElement("div");
    reorderControls.className = "engine-reorder-controls";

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

    // Up / Down Button Group
    const arrowGroup = document.createElement("div");
    arrowGroup.className = "reorder-arrow-group";

    const moveUpBtn = document.createElement("button");
    moveUpBtn.type = "button";
    moveUpBtn.className = "btn-move-arrow btn-move-up";
    moveUpBtn.title = "Move up";
    moveUpBtn.setAttribute("aria-label", "Move engine up");
    moveUpBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="18 15 12 9 6 15"></polyline>
      </svg>
    `;
    if (index === 0) {
      moveUpBtn.disabled = true;
    } else {
      moveUpBtn.addEventListener("mousedown", (e) => e.stopPropagation());
      moveUpBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        moveEngine(engine.id, -1);
      });
    }

    const moveDownBtn = document.createElement("button");
    moveDownBtn.type = "button";
    moveDownBtn.className = "btn-move-arrow btn-move-down";
    moveDownBtn.title = "Move down";
    moveDownBtn.setAttribute("aria-label", "Move engine down");
    moveDownBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="6 9 12 15 18 9"></polyline>
      </svg>
    `;
    if (index === engines.length - 1) {
      moveDownBtn.disabled = true;
    } else {
      moveDownBtn.addEventListener("mousedown", (e) => e.stopPropagation());
      moveDownBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        moveEngine(engine.id, 1);
      });
    }

    arrowGroup.appendChild(moveUpBtn);
    arrowGroup.appendChild(moveDownBtn);

    reorderControls.appendChild(dragHandle);
    reorderControls.appendChild(arrowGroup);
    mainDiv.appendChild(reorderControls);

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

// --- Reordering: Button-Based Move & Drag-and-Drop ---
function moveEngine(id, direction) {
  chrome.storage.sync.get("engines", (data) => {
    const engines = data.engines || DEFAULT_ENGINES;
    const index = engines.findIndex((e) => e.id === id);
    if (index === -1) return;

    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= engines.length) return;

    const updated = [...engines];
    const temp = updated[index];
    updated[index] = updated[newIndex];
    updated[newIndex] = temp;

    chrome.storage.sync.set({ engines: updated }, () => {
      getPremiumStatus().then((status) => {
        renderEngines(updated, status.active);
      });
    });
  });
}

// --- HTML5 Drag & Drop Reordering ---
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
  const enginesList = document.getElementById("engines-list");
  if (!enginesList) return;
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

// Setup drag-and-drop and form listeners
document.addEventListener("DOMContentLoaded", () => {
  const enginesList = document.getElementById("engines-list");
  const addForm = document.getElementById("add-engine-form");
  const engineNameInput = document.getElementById("engine-name");
  const engineUrlInput = document.getElementById("engine-url");
  const engineCategoryInput = document.getElementById("engine-category");
  const categoryInputGroup = document.getElementById("category-input-group");

  // Drag-over handler for reordering
  if (enginesList) {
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
  if (addForm) {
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
  }
});
