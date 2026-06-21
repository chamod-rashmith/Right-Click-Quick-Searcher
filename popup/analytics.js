/**
 * Right-Click Quick Searcher - Local Search Analytics Logic
 */

let activeRange = "7";

// Setup event listeners for range selector buttons
document.addEventListener("DOMContentLoaded", () => {
  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeRange = btn.getAttribute("data-range");
      loadAnalytics(activeRange);
    });
  });
});

/**
 * Main function to load and render analytics based on selected time range
 * @param {string} range - "7" (Days), "30" (Days), or "all"
 */
function loadAnalytics(range = "7") {
  // Fetch history from local storage
  chrome.storage.local.get({ history: [] }, (localData) => {
    const history = localData.history || [];
    
    // Fetch engines list to cross-reference categories
    chrome.storage.sync.get("engines", (syncData) => {
      const engines = syncData.engines || DEFAULT_ENGINES;
      
      processAndRender(history, engines, range);
    });
  });
}

/**
 * Filter history records, compute stats, and render all panels
 */
function processAndRender(history, engines, range) {
  const now = Date.now();
  let msLimit = 0;
  
  if (range === "7") {
    msLimit = 7 * 24 * 60 * 60 * 1000;
  } else if (range === "30") {
    msLimit = 30 * 24 * 60 * 60 * 1000;
  }
  
  // Filter history for current period
  const currentPeriodStart = msLimit ? (now - msLimit) : 0;
  const filteredHistory = history.filter(item => item.timestamp >= currentPeriodStart);
  
  // Filter history for previous period (for trend comparison stats)
  let prevPeriodHistory = [];
  if (msLimit > 0) {
    const prevPeriodStart = now - (msLimit * 2);
    prevPeriodHistory = history.filter(item => item.timestamp >= prevPeriodStart && item.timestamp < currentPeriodStart);
  }
  
  // Compute Stats
  const totalSearches = filteredHistory.length;
  
  // Render Summary Cards
  updateSummaryCards(filteredHistory, prevPeriodHistory, range);
  
  // Render graphs
  renderTrendChart(filteredHistory, range);
  renderEngineShare(filteredHistory, engines);
  renderCategoryShare(filteredHistory, engines);
  renderTopQueries(filteredHistory);
}

/**
 * Update summary cards at the top of the analytics dashboard
 */
function updateSummaryCards(filteredHistory, prevPeriodHistory, range) {
  const totalEl = document.getElementById("stat-total-searches");
  const changeEl = document.getElementById("stat-total-change");
  const topEngineEl = document.getElementById("stat-top-engine");
  const topEngineCountEl = document.getElementById("stat-top-engine-count");
  const avgEl = document.getElementById("stat-daily-avg");
  const activeDaysEl = document.getElementById("stat-active-days");
  
  const total = filteredHistory.length;
  totalEl.textContent = total;
  
  // 1. Calculate Growth / Trend Comparison
  if (range === "all" || prevPeriodHistory.length === 0) {
    changeEl.textContent = "-- vs prev period";
    changeEl.style.color = "var(--text-tip)";
  } else {
    const prevTotal = prevPeriodHistory.length;
    const percentDiff = ((total - prevTotal) / prevTotal) * 100;
    
    if (percentDiff > 0) {
      changeEl.innerHTML = `↑ ${percentDiff.toFixed(0)}% vs prev`;
      changeEl.style.color = "var(--success)";
    } else if (percentDiff < 0) {
      changeEl.innerHTML = `↓ ${Math.abs(percentDiff).toFixed(0)}% vs prev`;
      changeEl.style.color = "var(--danger)";
    } else {
      changeEl.textContent = "0% vs prev";
      changeEl.style.color = "var(--text-tip)";
    }
  }
  
  // 2. Compute Top Engine
  const engineCounts = {};
  filteredHistory.forEach(item => {
    engineCounts[item.engineName] = (engineCounts[item.engineName] || 0) + 1;
  });
  
  let topEngine = "--";
  let topCount = 0;
  for (const name in engineCounts) {
    if (engineCounts[name] > topCount) {
      topEngine = name;
      topCount = engineCounts[name];
    }
  }
  
  topEngineEl.textContent = topEngine;
  topEngineCountEl.textContent = total > 0 ? `${topCount} searches` : "0 searches";
  
  // 3. Compute Daily Average & Active Days
  const uniqueDays = new Set();
  filteredHistory.forEach(item => {
    const dateStr = new Date(item.timestamp).toDateString();
    uniqueDays.add(dateStr);
  });
  
  const activeDaysCount = uniqueDays.size;
  let dailyAvg = 0;
  
  if (range === "7") {
    dailyAvg = total / 7;
  } else if (range === "30") {
    dailyAvg = total / 30;
  } else {
    dailyAvg = activeDaysCount > 0 ? total / activeDaysCount : 0;
  }
  
  avgEl.textContent = dailyAvg.toFixed(1);
  activeDaysEl.textContent = `over ${activeDaysCount} active day${activeDaysCount === 1 ? '' : 's'}`;
}

/**
 * Generate a responsive SVG trend chart
 */
function renderTrendChart(filteredHistory, range) {
  const container = document.getElementById("trend-chart-container");
  if (!container) return;
  container.innerHTML = "";
  
  if (filteredHistory.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding: 30px 10px;">
        <span class="empty-state-icon">📈</span>
        <span>No search trend data for this period.</span>
      </div>
    `;
    return;
  }
  
  // 1. Group searches by date
  const dataPoints = {};
  const dayCount = range === "all" ? 14 : parseInt(range); // Default back to 14 days if 'all'
  
  // Get date range limits
  const now = new Date();
  const dateList = [];
  
  if (range === "all") {
    // For 'all', aggregate by last 14 unique active dates or last 14 calendar days
    // Let's gather the oldest search in history or limit to last 14 days to keep graph readable
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      dateList.push(d);
    }
  } else {
    // Generate dates sequentially (e.g., 7 days or 30 days)
    for (let i = dayCount - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      dateList.push(d);
    }
  }
  
  // Format keys
  const getDayKey = (date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  
  dateList.forEach(d => {
    dataPoints[getDayKey(d)] = {
      date: d,
      count: 0,
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    };
  });
  
  filteredHistory.forEach(item => {
    const itemDate = new Date(item.timestamp);
    const key = getDayKey(itemDate);
    if (dataPoints[key]) {
      dataPoints[key].count++;
    } else if (range === "all") {
      // If it falls outside the generated 14 days but range is 'all', 
      // we only chart the last 14 days for a clean layout.
    }
  });
  
  const chartData = Object.values(dataPoints).sort((a, b) => a.date - b.date);
  
  // 2. SVG Chart Sizing
  const svgWidth = 360;
  const svgHeight = 115;
  const padLeft = 24;
  const padRight = 10;
  const padTop = 10;
  const padBottom = 20;
  
  const graphWidth = svgWidth - padLeft - padRight;
  const graphHeight = svgHeight - padTop - padBottom;
  
  // Find Max Count for Y scale
  const counts = chartData.map(d => d.count);
  const maxCount = Math.max(...counts, 4); // Min ceiling of 4 so grid looks good
  
  // Generate Y scale helper
  const getY = (count) => padTop + graphHeight - (count / maxCount) * graphHeight;
  // Generate X scale helper
  const getX = (index) => padLeft + (index / (chartData.length - 1)) * graphWidth;
  
  // Build SVG Content
  let gridLines = "";
  let axisLabelsX = "";
  let points = [];
  
  // Y-axis gridlines (3 lines)
  for (let i = 0; i <= 3; i++) {
    const val = Math.round((maxCount / 3) * i);
    const y = getY(val);
    gridLines += `<line class="chart-grid-line" x1="${padLeft}" y1="${y}" x2="${svgWidth - padRight}" y2="${y}" />`;
    // Y axis labels
    gridLines += `<text class="chart-axis-text" x="${padLeft - 6}" y="${y + 3}" text-anchor="end">${val}</text>`;
  }
  
  // Render X-axis labels selectively to avoid overlap
  const labelInterval = chartData.length > 10 ? Math.floor(chartData.length / 4) : 2;
  chartData.forEach((d, i) => {
    const x = getX(i);
    const y = getY(d.count);
    points.push({ x, y, count: d.count, label: d.label });
    
    if (i % labelInterval === 0 || i === chartData.length - 1) {
      axisLabelsX += `<text class="chart-axis-text" x="${x}" y="${svgHeight - 4}" text-anchor="middle">${d.label}</text>`;
    }
  });
  
  // Build Line and Area paths
  let pathD = `M ${points[0].x} ${points[0].y}`;
  let areaD = `M ${points[0].x} ${padTop + graphHeight} L ${points[0].x} ${points[0].y}`;
  
  for (let i = 1; i < points.length; i++) {
    pathD += ` L ${points[i].x} ${points[i].y}`;
    areaD += ` L ${points[i].x} ${points[i].y}`;
  }
  areaD += ` L ${points[points.length - 1].x} ${padTop + graphHeight} Z`;
  
  // Build Dot overlays
  let dots = "";
  points.forEach((p, i) => {
    dots += `<circle class="chart-dot" cx="${p.x}" cy="${p.y}" r="3.5" data-index="${i}" />`;
  });
  
  // Final SVG assembly
  const svgHtml = `
    <svg class="chart-svg" viewBox="0 0 ${svgWidth} ${svgHeight}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.25" />
          <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.0" />
        </linearGradient>
      </defs>
      
      <!-- Grid -->
      ${gridLines}
      
      <!-- Gradient Fill -->
      <path class="chart-area-path" d="${areaD}" />
      
      <!-- Trend Line -->
      <path class="chart-line-path" d="${pathD}" />
      
      <!-- Vertical Guideline (interactive) -->
      <line class="chart-vertical-guide" id="chart-guide-line" x1="0" y1="${padTop}" x2="0" y2="${padTop + graphHeight}" />
      
      <!-- Dots -->
      ${dots}
      
      <!-- X-axis Labels -->
      ${axisLabelsX}
    </svg>
    
    <!-- Hover Tooltip -->
    <div class="chart-tooltip" id="chart-tooltip">
      <span class="chart-tooltip-date" id="tooltip-date">Date</span>
      <span class="chart-tooltip-value" id="tooltip-value">0 searches</span>
    </div>
  `;
  
  container.innerHTML = svgHtml;
  
  // Setup Tooltip Interaction
  const tooltip = container.querySelector("#chart-tooltip");
  const guideLine = container.querySelector("#chart-guide-line");
  const dotsList = container.querySelectorAll(".chart-dot");
  
  container.addEventListener("mousemove", (e) => {
    const rect = container.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    
    // Find closest dot
    let closestPt = null;
    let minDist = Infinity;
    
    points.forEach(p => {
      const dist = Math.abs(p.x - mouseX);
      if (dist < minDist) {
        minDist = dist;
        closestPt = p;
      }
    });
    
    if (closestPt && minDist < 35) {
      // Position Guide Line
      guideLine.setAttribute("x1", closestPt.x);
      guideLine.setAttribute("x2", closestPt.x);
      guideLine.style.opacity = "0.75";
      
      // Update & Show Tooltip
      tooltip.querySelector("#tooltip-date").textContent = closestPt.label;
      tooltip.querySelector("#tooltip-value").textContent = `${closestPt.count} search${closestPt.count === 1 ? '' : 'es'}`;
      
      // Calculate tooltip position
      tooltip.style.opacity = "1";
      tooltip.style.left = `${closestPt.x - 45}px`;
      tooltip.style.top = `${closestPt.y - 42}px`;
    } else {
      tooltip.style.opacity = "0";
      guideLine.style.opacity = "0";
    }
  });
  
  container.addEventListener("mouseleave", () => {
    tooltip.style.opacity = "0";
    guideLine.style.opacity = "0";
  });
}

/**
 * Render usage bar indicators for configured search engines
 */
function renderEngineShare(filteredHistory, engines) {
  const container = document.getElementById("engine-share-container");
  if (!container) return;
  container.innerHTML = "";
  
  const total = filteredHistory.length;
  if (total === 0) {
    container.innerHTML = `<div class="empty-state">No engine data.</div>`;
    return;
  }
  
  // Aggregate frequencies
  const counts = {};
  filteredHistory.forEach(item => {
    counts[item.engineName] = (counts[item.engineName] || 0) + 1;
  });
  
  // Sort descending
  const sortedEngines = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  
  sortedEngines.forEach(([name, count]) => {
    const pct = ((count / total) * 100).toFixed(0);
    
    // Look up favicon url
    const engineConfig = engines.find(e => e.name === name);
    let domain = "google.com";
    if (engineConfig) {
      try {
        domain = new URL(engineConfig.url).hostname;
      } catch (e) {}
    }
    const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
    
    const item = document.createElement("div");
    item.className = "share-bar-item";
    item.innerHTML = `
      <div class="share-bar-info">
        <span class="share-bar-name">
          <img class="share-bar-icon" src="${faviconUrl}" onerror="this.src='https://www.google.com/s2/favicons?domain=google.com&sz=32'" alt="" />
          <span>${name}</span>
        </span>
        <span class="share-bar-value">${count} (${pct}%)</span>
      </div>
      <div class="share-bar-track">
        <div class="share-bar-fill" style="width: 0%"></div>
      </div>
    `;
    
    container.appendChild(item);
    
    // Trigger progress animation
    setTimeout(() => {
      const fill = item.querySelector(".share-bar-fill");
      if (fill) fill.style.width = `${pct}%`;
    }, 100);
  });
}

/**
 * Render usage bar indicators grouped by search engine Category (Premium feature support)
 */
function renderCategoryShare(filteredHistory, engines) {
  const container = document.getElementById("category-share-container");
  if (!container) return;
  container.innerHTML = "";
  
  const total = filteredHistory.length;
  if (total === 0) {
    container.innerHTML = `<div class="empty-state">No category data.</div>`;
    return;
  }
  
  // Create engine to category mapping
  const engineCategories = {};
  engines.forEach(e => {
    engineCategories[e.name] = (e.category || "General").trim();
  });
  
  // Aggregate frequencies
  const counts = {};
  filteredHistory.forEach(item => {
    const category = engineCategories[item.engineName] || "General";
    counts[category] = (counts[category] || 0) + 1;
  });
  
  // Sort descending
  const sortedCategories = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  
  sortedCategories.forEach(([name, count]) => {
    const pct = ((count / total) * 100).toFixed(0);
    
    const item = document.createElement("div");
    item.className = "share-bar-item";
    item.innerHTML = `
      <div class="share-bar-info">
        <span class="share-bar-name">📁 <span>${name}</span></span>
        <span class="share-bar-value">${count} (${pct}%)</span>
      </div>
      <div class="share-bar-track">
        <div class="share-bar-fill category-share-fill" style="width: 0%"></div>
      </div>
    `;
    
    container.appendChild(item);
    
    // Trigger progress animation
    setTimeout(() => {
      const fill = item.querySelector(".share-bar-fill");
      if (fill) fill.style.width = `${pct}%`;
    }, 100);
  });
}

/**
 * Render most popular highlight search terms
 */
function renderTopQueries(filteredHistory) {
  const container = document.getElementById("top-queries-container");
  if (!container) return;
  container.innerHTML = "";
  
  if (filteredHistory.length === 0) {
    container.innerHTML = `<div class="empty-state">No query data yet.</div>`;
    return;
  }
  
  // Aggregate case-insensitive query stats, but preserve original casing of first match
  const counts = {};
  const caseMap = {}; // lower -> original
  
  filteredHistory.forEach(item => {
    const queryStr = (item.query || "").trim();
    if (!queryStr) return;
    
    const lower = queryStr.toLowerCase();
    counts[lower] = (counts[lower] || 0) + 1;
    if (!caseMap[lower]) {
      caseMap[lower] = queryStr;
    }
  });
  
  const sortedQueries = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10);
  
  if (sortedQueries.length === 0) {
    container.innerHTML = `<div class="empty-state">No queries recorded.</div>`;
    return;
  }
  
  sortedQueries.forEach(([lower, count], index) => {
    const displayVal = caseMap[lower];
    
    const row = document.createElement("div");
    row.className = "query-row animate-fade-in";
    row.innerHTML = `
      <div class="query-left">
        <span class="query-rank">${index + 1}</span>
        <span class="query-text" title="${displayVal}">${displayVal}</span>
      </div>
      <span class="query-count-badge">${count}x</span>
    `;
    
    container.appendChild(row);
  });
}
