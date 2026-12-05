/**
 * Floating Hover Search Bubble UI
 * Renders, positions, resizes, and hides the Shadow DOM search bubble
 * above highlighted text. Loaded before content.js via manifest.json.
 */
function renderBubbleUI(engines, text, rect, size) {
  currentSelectionRect = rect;
  bubbleSize = size || "medium";

  let container = document.getElementById("quick-search-bubble-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "quick-search-bubble-container";
    container.style.position = "absolute";
    container.style.zIndex = "2147483647";
    container.style.pointerEvents = "none";
    document.body.appendChild(container);
  }
  
  // Attach Shadow DOM to prevent host page CSS styling leaks
  const shadow = container.shadowRoot || container.attachShadow({ mode: "open" });
  shadow.innerHTML = "";
  
  // Inject Scoped Stylesheet
  const styleBlock = document.createElement("style");
  styleBlock.textContent = `
    .bubble-wrapper {
      opacity: 0;
      transform: scale(0.85) translate(-50%, 8px);
      transform-origin: top center;
      transition: opacity 0.18s cubic-bezier(0.34, 1.56, 0.64, 1), transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1);
      position: absolute;
      left: 0;
      top: 0;
      pointer-events: none;
    }
    .bubble-wrapper.visible {
      opacity: 1;
      transform: scale(1) translate(-50%, 0);
      pointer-events: auto;
    }
    .bubble-wrapper.visible.below {
      transform-origin: bottom center;
    }
    .bubble {
      --bubble-height: 44px;
      --bubble-padding: 8px 12px;
      --bubble-gap: 8px;
      --btn-size: 30px;
      --icon-size: 18px;
      --emoji-size: 15px;

      display: flex;
      align-items: center;
      gap: var(--bubble-gap);
      background: rgba(15, 23, 42, 0.94);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 9999px;
      padding: var(--bubble-padding);
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.35), 0 8px 16px -6px rgba(0, 0, 0, 0.3);
      height: var(--bubble-height);
      box-sizing: border-box;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    .bubble.size-small {
      --bubble-height: 36px;
      --bubble-padding: 6px 10px;
      --bubble-gap: 6px;
      --btn-size: 24px;
      --icon-size: 14px;
      --emoji-size: 12px;
    }
    
    .bubble.size-medium {
      --bubble-height: 44px;
      --bubble-padding: 8px 12px;
      --bubble-gap: 8px;
      --btn-size: 30px;
      --icon-size: 18px;
      --emoji-size: 15px;
    }
    
    .bubble.size-large {
      --bubble-height: 52px;
      --bubble-padding: 10px 14px;
      --bubble-gap: 10px;
      --btn-size: 36px;
      --icon-size: 22px;
      --emoji-size: 18px;
    }

    .btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: var(--btn-size);
      height: var(--btn-size);
      border-radius: 50%;
      border: none;
      background: rgba(255, 255, 255, 0.08);
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      padding: 0;
      color: white;
    }
    .btn:hover {
      background: rgba(255, 255, 255, 0.24);
      transform: translateY(-2px);
      box-shadow: 0 4px 10px rgba(245, 158, 11, 0.35);
    }
    .btn:active {
      transform: scale(0.92) translateY(-1px);
    }
    .btn img {
      width: var(--icon-size);
      height: var(--icon-size);
      border-radius: 3px;
      object-fit: contain;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .btn .emoji {
      font-size: var(--emoji-size);
      line-height: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    .divider {
      width: 1px;
      height: var(--icon-size);
      background: rgba(255, 255, 255, 0.2);
      margin: 0 2px;
      align-self: center;
      flex-shrink: 0;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .btn-resize {
      color: rgba(255, 255, 255, 0.6);
    }
    .btn-resize:hover {
      color: white;
      background: rgba(255, 255, 255, 0.18);
    }
    .btn-resize svg {
      width: var(--icon-size);
      height: var(--icon-size);
      object-fit: contain;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    }

    /* Sleek Scoped Tooltips */
    .btn::after {
      content: attr(data-tooltip);
      position: absolute;
      bottom: 100%;
      left: 50%;
      transform: translateX(-50%) translateY(-6px) scale(0.95);
      background: rgba(15, 23, 42, 0.98);
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.15);
      padding: 5px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
      font-weight: 600;
      white-space: nowrap;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.12s, transform 0.12s;
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
      letter-spacing: 0.02em;
    }
    .btn:hover::after {
      opacity: 1;
      transform: translateX(-50%) translateY(-6px) scale(1);
    }
    
    /* Flip tooltip when bubble is rendering below selection */
    .below .btn::after {
      bottom: auto;
      top: 100%;
      transform: translateX(-50%) translateY(6px) scale(0.95);
    }
    .below .btn:hover::after {
      opacity: 1;
      transform: translateX(-50%) translateY(6px) scale(1);
    }
  `;
  shadow.appendChild(styleBlock);
  
  const wrapper = document.createElement("div");
  wrapper.className = "bubble-wrapper";
  
  const bubble = document.createElement("div");
  bubble.className = `bubble size-${bubbleSize}`;
  
  engines.forEach((engine) => {
    const btn = document.createElement("button");
    btn.className = "btn";
    btn.setAttribute("data-tooltip", `${engine.name}`);
    
    let domain = "google.com";
    try {
      domain = new URL(engine.url).hostname;
    } catch(e) {}
    
    // Attempt to load favicon image
    const img = document.createElement("img");
    img.src = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
    img.alt = engine.name;
    
    const emoji = getEngineEmoji(engine);
    
    // Failover: if image fails, remove and draw emoji
    img.onerror = () => {
      img.remove();
      const emojiSpan = document.createElement("span");
      emojiSpan.className = "emoji";
      emojiSpan.textContent = emoji;
      btn.appendChild(emojiSpan);
    };
    
    btn.appendChild(img);
    
    // Prevent selection clear on click hold
    btn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      if (!isContextValid()) {
        cleanupListeners();
        hideBubble();
        return;
      }
      
      const encodedText = encodeURIComponent(text);
      const targetUrl = engine.url.replace("%s", encodedText);
      
      try {
        chrome.runtime.sendMessage({ 
          action: "openSearchTab", 
          url: targetUrl,
          query: text,
          engineName: engine.name
        }, () => {
          if (chrome.runtime.lastError) {
            // Context might have been invalidated between click and callback
          }
          hideBubble();
        });
      } catch (err) {
        cleanupListeners();
        hideBubble();
      }
    });
    
    bubble.appendChild(btn);
  });
  
  // Append Divider
  const divider = document.createElement("div");
  divider.className = "divider";
  bubble.appendChild(divider);

  // Append Resize Cycle Button
  const resizeBtn = document.createElement("button");
  resizeBtn.className = "btn btn-resize";
  resizeBtn.setAttribute("data-tooltip", `Size: ${bubbleSize.charAt(0).toUpperCase() + bubbleSize.slice(1)}`);
  
  // SVG of Small "A" and Large "A"
  resizeBtn.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 17L7 9L10 17" />
      <path d="M5.2 14H8.8" />
      <path d="M13 17L17 7L21 17" />
      <path d="M14.6 13H19.4" />
    </svg>
  `;

  resizeBtn.addEventListener("mousedown", (e) => {
    e.preventDefault();
    e.stopPropagation();
  });

  resizeBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    let nextSize = "medium";
    if (bubbleSize === "small") nextSize = "medium";
    else if (bubbleSize === "medium") nextSize = "large";
    else if (bubbleSize === "large") nextSize = "small";
    
    bubbleSize = nextSize;
    if (isContextValid()) {
      chrome.storage.sync.set({ bubbleSize: nextSize });
    }
    
    updateBubbleSizeUI(bubble, resizeBtn, wrapper, container, engines.length);
  });

  bubble.appendChild(resizeBtn);
  wrapper.appendChild(bubble);
  shadow.appendChild(wrapper);
  
  // Initial positioning
  updateBubbleSizeUI(bubble, resizeBtn, wrapper, container, engines.length);
  
  // Trigger animations
  setTimeout(() => {
    wrapper.classList.add("visible");
  }, 20);
}

// Reposition and rescale bubble dynamically
function updateBubbleSizeUI(bubble, resizeBtn, wrapper, container, enginesLength) {
  bubble.className = `bubble size-${bubbleSize}`;
  if (resizeBtn) {
    resizeBtn.setAttribute("data-tooltip", `Size: ${bubbleSize.charAt(0).toUpperCase() + bubbleSize.slice(1)}`);
  }
  
  if (!currentSelectionRect) return;
  
  // Calculate horizontal boundary margins
  const screenPad = 15;
  const viewportWidth = window.innerWidth;
  
  // Estimate bubble width
  let approxWidth;
  if (bubbleSize === "small") {
    approxWidth = 20 + (enginesLength * 24) + (enginesLength * 6) + 1 + 6 + 24;
  } else if (bubbleSize === "large") {
    approxWidth = 28 + (enginesLength * 36) + (enginesLength * 10) + 1 + 10 + 36;
  } else {
    approxWidth = 24 + (enginesLength * 30) + (enginesLength * 8) + 1 + 8 + 30;
  }
  
  const halfWidth = approxWidth / 2;
  
  let viewX = currentSelectionRect.left + (currentSelectionRect.width / 2);
  if (viewX - halfWidth < screenPad) {
    viewX = halfWidth + screenPad;
  } else if (viewX + halfWidth > viewportWidth - screenPad) {
    viewX = viewportWidth - halfWidth - screenPad;
  }
  
  const absLeft = viewX + window.scrollX;
  
  // Vertical spacing calculations
  let bubbleHeight = 44;
  if (bubbleSize === "small") bubbleHeight = 36;
  if (bubbleSize === "large") bubbleHeight = 52;
  
  const spaceAbove = currentSelectionRect.top;
  const showBelow = spaceAbove < (bubbleHeight + 18);
  
  let absTop = currentSelectionRect.top + window.scrollY - (bubbleHeight + 10);
  if (showBelow) {
    absTop = currentSelectionRect.bottom + window.scrollY + 10;
    wrapper.classList.add("below");
  } else {
    wrapper.classList.remove("below");
  }
  
  container.style.left = absLeft + "px";
  container.style.top = absTop + "px";
}

// Live sync update from storage onChange
function updateOpenBubbleSize(newSize) {
  const container = document.getElementById("quick-search-bubble-container");
  if (!container) return;
  
  const shadow = container.shadowRoot;
  if (!shadow) return;
  
  const bubble = shadow.querySelector(".bubble");
  const resizeBtn = shadow.querySelector(".btn-resize");
  const wrapper = shadow.querySelector(".bubble-wrapper");
  
  if (bubble && wrapper) {
    const buttons = bubble.querySelectorAll(".btn:not(.btn-resize)");
    const enginesLength = buttons.length;
    
    bubbleSize = newSize;
    updateBubbleSizeUI(bubble, resizeBtn, wrapper, container, enginesLength);
  }
}

function hideBubble() {
  const container = document.getElementById("quick-search-bubble-container");
  if (!container) return;
  
  const shadow = container.shadowRoot;
  if (!shadow) return;
  
  const wrapper = shadow.querySelector(".bubble-wrapper");
  if (wrapper && wrapper.classList.contains("visible")) {
    wrapper.classList.remove("visible");
    // Tear down inner content after fadeout transition ends
    setTimeout(() => {
      if (wrapper && !wrapper.classList.contains("visible")) {
        shadow.innerHTML = "";
      }
    }, 200);
  }
}

