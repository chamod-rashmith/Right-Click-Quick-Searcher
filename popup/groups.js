/**
 * Right-Click Quick Searcher - Search Groups Module
 */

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
  const groupsList = document.getElementById("groups-list");
  const groupEnginesCheckboxes = document.getElementById("group-engines-checkboxes");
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

// Setup create group form listener
document.addEventListener("DOMContentLoaded", () => {
  const createGroupForm = document.getElementById("create-group-form");
  const groupNameInput = document.getElementById("group-name");
  const groupEnginesCheckboxes = document.getElementById("group-engines-checkboxes");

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
});
