/**
 * Right-Click Quick Searcher - Search History Module
 */

let currentHistory = [];

// --- Search History Dashboard ---
function loadHistory() {
  chrome.storage.local.get({ history: [] }, (data) => {
    currentHistory = data.history || [];
    filterAndRenderHistory();
  });
}

function filterAndRenderHistory() {
  const historyList = document.getElementById("history-list");
  const historySearchInput = document.getElementById("history-search-input");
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
document.addEventListener("DOMContentLoaded", () => {
  const historySearchInput = document.getElementById("history-search-input");
  const btnClearHistory = document.getElementById("btn-clear-history");
  const btnExportHistory = document.getElementById("btn-export-history");

  if (historySearchInput) {
    historySearchInput.addEventListener("input", filterAndRenderHistory);
  }
  if (btnClearHistory) {
    btnClearHistory.addEventListener("click", clearHistoryLog);
  }
  if (btnExportHistory) {
    btnExportHistory.addEventListener("click", exportHistoryLog);
  }
});
