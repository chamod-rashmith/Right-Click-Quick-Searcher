/**
 * Right-Click Quick Searcher - Preferences & Premium UI Module
 */

// Helper to guide users to the premium card
function triggerPremiumGuidance() {
  const activationCard = document.getElementById("premium-activation-card");
  if (activationCard) {
    activationCard.scrollIntoView({ behavior: "smooth" });
  }
  
  const premiumCardBody = document.getElementById("premium-card-body");
  const cardBody = premiumCardBody ? premiumCardBody.parentElement : null;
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

function updateBubbleSizeSubpanelVisibility(isPremiumActive, isBubbleEnabled) {
  const bubbleSizeSubpanel = document.getElementById("bubble-size-subpanel");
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
      const bubbleToggle = document.getElementById("bubble-enabled-toggle");
      const categoriesToggle = document.getElementById("categories-enabled-toggle");
      const hotkeysToggle = document.getElementById("hotkeys-enabled-toggle");
      const groupsToggle = document.getElementById("groups-enabled-toggle");
      const bubbleSizeSelector = document.getElementById("bubble-size-selector");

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
        if (bubbleToggle) bubbleToggle.checked = isBubbleEnabled;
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
        if (bubbleToggle) bubbleToggle.checked = false;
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

// --- Premium Activation & Bubble Logic ---

function checkAndRenderPremiumStatus() {
  getPremiumStatus().then((status) => {
    const appBadge = document.getElementById("app-badge");
    const bubbleToggle = document.getElementById("bubble-enabled-toggle");
    const bubbleSwitchContainer = document.getElementById("bubble-switch-container");
    const categoriesToggle = document.getElementById("categories-enabled-toggle");
    const categoriesSwitchContainer = document.getElementById("categories-switch-container");
    const hotkeysToggle = document.getElementById("hotkeys-enabled-toggle");
    const hotkeysSwitchContainer = document.getElementById("hotkeys-switch-container");
    const groupsToggle = document.getElementById("groups-enabled-toggle");
    const groupsSwitchContainer = document.getElementById("groups-switch-container");
    const engineCategoryInput = document.getElementById("engine-category");
    const categoryInputGroup = document.getElementById("category-input-group");
    const groupsActiveState = document.getElementById("groups-active-state");

    // All features unlocked for free in v1.1
    if (appBadge) {
      appBadge.textContent = "v1.1 ✨";
      appBadge.classList.add("premium-active");
    }
    
    // Configure Bubble Toggle
    if (bubbleToggle) {
      bubbleToggle.removeAttribute("disabled");
    }
    if (bubbleSwitchContainer) {
      bubbleSwitchContainer.removeAttribute("title");
      bubbleSwitchContainer.style.cursor = "pointer";
    }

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
    if (groupsActiveState) groupsActiveState.style.display = "flex";
    
    // Render Premium / Supporter Card
    renderPremiumActiveCard(status);

    // Reload engines, hotkeys, and groups
    chrome.storage.sync.get(["engines", "hotkeys", "groups"], (data) => {
      const engines = data.engines || DEFAULT_ENGINES;
      const hotkeys = data.hotkeys || {};
      const groups = data.groups || [];
      renderEngines(engines, true);
      renderHotkeys(engines, hotkeys, true);
      renderGroups(groups, engines, true);
      loadPreferencesSettings();
    });
  });
}

function renderPremiumActiveCard(status) {
  const premiumCard = document.getElementById("premium-card-body");
  if (!premiumCard) return;
  premiumCard.parentElement.classList.add("active-state");
  const isSupporter = status.issuedTo && status.issuedTo !== "Community";
  const issuedText = isSupporter ? `<p class="premium-description" style="margin-top: 4px; font-weight: 600; color: #b45309;">Supporter: ${status.issuedTo}</p>` : '';
  
  premiumCard.innerHTML = `
    <div class="premium-header animate-fade-in">
      <span class="premium-title">🎉 All Features Unlocked (100% Free)</span>
      <p class="premium-description">Search Groups, Floating Bubble, Selection Shortcuts, and Categorization are unlocked for all users in v1.1!</p>
      ${issuedText}
    </div>
    <div class="premium-active-row animate-fade-in">
      <span class="premium-active-label">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color: #10B981;">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
          <polyline points="22 4 12 14.01 9 11.01"></polyline>
        </svg>
        Full Access Granted
      </span>
      <button class="btn-action-small" id="btn-toggle-supporter-drop" style="font-size: 11px; padding: 4px 8px;">
        ${isSupporter ? 'Update Supporter Key' : 'Have a Supporter Key?'}
      </button>
      ${isSupporter ? `
        <button class="btn-action-small danger" id="btn-remove-supporter-key" style="font-size: 11px; padding: 4px 8px; margin-left: 6px;" title="Remove supporter key">
          Remove Key
        </button>
      ` : ''}
    </div>
    <div id="supporter-drop-container" style="display: none; margin-top: 12px; padding-top: 10px; border-top: 1px dashed var(--border);">
      <p class="premium-description" style="font-size: 11px; margin-bottom: 8px;">Supported on Ko-fi? Drop your <code>license.key</code> file below to display your supporter badge:</p>
      <div class="license-drop-zone" id="license-drop-zone" style="padding: 12px;">
        <span class="license-drop-zone-icon" style="font-size: 18px;">🔑</span>
        <span class="license-drop-zone-text" style="font-size: 12px;">Drag & drop license.key file here</span>
        <input type="file" id="license-file-input" class="license-file-input" accept=".key,.json">
      </div>
      <div class="premium-message" id="premium-message" style="margin-top: 6px;"></div>
    </div>
  `;

  const toggleBtn = document.getElementById("btn-toggle-supporter-drop");
  const dropContainer = document.getElementById("supporter-drop-container");
  if (toggleBtn && dropContainer) {
    toggleBtn.addEventListener("click", () => {
      dropContainer.style.display = dropContainer.style.display === "none" ? "block" : "none";
    });
  }

  const removeBtn = document.getElementById("btn-remove-supporter-key");
  if (removeBtn) {
    removeBtn.addEventListener("click", () => {
      chrome.storage.sync.remove(["premiumCode", "premiumIssuedTo", "premiumIssuedAt"], () => {
        checkAndRenderPremiumStatus();
      });
    });
  }

  // Bind drag & drop listeners for supporter license
  const dropZone = document.getElementById("license-drop-zone");
  const fileInput = document.getElementById("license-file-input");
  if (dropZone && fileInput) {
    dropZone.addEventListener("click", () => {
      fileInput.click();
    });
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
      message.textContent = `Valid Supporter License! Saving supporter badge... ✨`;
      
      setTimeout(() => {
        setPremiumStatus(true, "LICENSE_FILE", result.details).then(() => {
          checkAndRenderPremiumStatus();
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

// Setup all toggle and premium-related event listeners
document.addEventListener("DOMContentLoaded", () => {
  const bubbleSwitchContainer = document.getElementById("bubble-switch-container");
  const bubbleToggle = document.getElementById("bubble-enabled-toggle");
  const bubbleSizeSelector = document.getElementById("bubble-size-selector");
  const categoriesSwitchContainer = document.getElementById("categories-switch-container");
  const categoriesToggle = document.getElementById("categories-enabled-toggle");
  const hotkeysSwitchContainer = document.getElementById("hotkeys-switch-container");
  const hotkeysToggle = document.getElementById("hotkeys-enabled-toggle");
  const groupsSwitchContainer = document.getElementById("groups-switch-container");
  const groupsToggle = document.getElementById("groups-enabled-toggle");
  const kofiLink = document.getElementById("kofi-link");


  if (bubbleToggle) {
    bubbleToggle.addEventListener("change", () => {
      chrome.storage.sync.set({ bubbleEnabled: bubbleToggle.checked }, () => {
        getPremiumStatus().then((status) => {
          updateBubbleSizeSubpanelVisibility(status.active, bubbleToggle.checked);
        });
      });
    });
  }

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


  // Open Ko-fi link in a new tab
  if (kofiLink) {
    kofiLink.addEventListener("click", (e) => {
      e.preventDefault();
      chrome.tabs.create({ url: "https://ko-fi.com/s/b5dc092d86" });
    });
  }
});
