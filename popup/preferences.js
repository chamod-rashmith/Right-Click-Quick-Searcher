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
    const groupsLockedState = document.getElementById("groups-locked-state");
    const groupsActiveState = document.getElementById("groups-active-state");

    if (status.active) {
      // UI is Premium Active
      if (appBadge) {
        appBadge.textContent = "Premium ✨";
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
      if (groupsLockedState) groupsLockedState.style.display = "none";
      if (groupsActiveState) groupsActiveState.style.display = "flex";
      
      // Render Premium Card in active state
      renderPremiumActiveCard(status);
    } else {
      // UI is Lite (non-premium)
      if (appBadge) {
        appBadge.textContent = "Lite V1.0";
        appBadge.classList.remove("premium-active");
      }
      
      // Disable Bubble Toggle
      if (bubbleToggle) {
        bubbleToggle.setAttribute("disabled", "true");
        bubbleToggle.checked = false;
      }
      if (bubbleSwitchContainer) {
        bubbleSwitchContainer.setAttribute("title", "Activate Premium to enable this feature");
        bubbleSwitchContainer.style.cursor = "not-allowed";
      }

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
  const premiumCard = document.getElementById("premium-card-body");
  if (!premiumCard) return;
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
  const premiumCard = document.getElementById("premium-card-body");
  if (!premiumCard) return;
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
          const bubbleToggle = document.getElementById("bubble-enabled-toggle");
          const categoriesToggle = document.getElementById("categories-enabled-toggle");
          const hotkeysToggle = document.getElementById("hotkeys-enabled-toggle");
          const groupsToggle = document.getElementById("groups-enabled-toggle");

          chrome.storage.sync.set({ 
            bubbleEnabled: true, 
            categoriesEnabled: true, 
            hotkeysEnabled: true, 
            groupsEnabled: true 
          }, () => {
            if (bubbleToggle) bubbleToggle.checked = true;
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
  const btnUnlockGroupsAction = document.getElementById("btn-unlock-groups-action");
  const hotkeysCard = document.getElementById("hotkeys-card");
  const kofiLink = document.getElementById("kofi-link");

  // Handle Switch clicks for lock guidance
  if (bubbleSwitchContainer && bubbleToggle) {
    bubbleSwitchContainer.addEventListener("click", (e) => {
      if (bubbleToggle.disabled) {
        e.preventDefault();
        triggerPremiumGuidance();
      }
    });
  }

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

  // Handle Hotkey Card click for lock guidance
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

  // Open Ko-fi link in a new tab
  if (kofiLink) {
    kofiLink.addEventListener("click", (e) => {
      e.preventDefault();
      chrome.tabs.create({ url: "https://ko-fi.com/s/b5dc092d86" });
    });
  }
});
